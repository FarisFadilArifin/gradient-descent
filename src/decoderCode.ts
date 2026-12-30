export const decoderExample = {
  code: `clue = "fire"  # replace with "snowstorm"
masked = True  # switch to False to test for leaks
temperature = 1.0

from math import exp, inf, sqrt

embedding = {
    "We":        [0, 0, 0, 0],
    "saw":       [0.1, 0.1, 0, 0],
    "a":         [0, 0, 0, 0],
    "fire":      [1, 0, 2, 0],
    "snowstorm": [0, 1, 0, 2],
    "and":       [0, 0, 0, 0],
    "felt":      [0.7, 0.7, 0.75, 0.75],
}

def softmax(scores):
    peak = max(scores)
    mass = [exp(s - peak) for s in scores]
    total = sum(mass)
    return [m / total for m in mass]

def head(x, i, start):
    # Each head uses the same two coordinates for Q, K and V.
    pairs = [row[start:start+2] for row in x]
    q = pairs[i]
    scores = []
    for j, k in enumerate(pairs):
        dot = q[0] * k[0] + q[1] * k[1]
        score = dot / sqrt(2) / temperature
        scores.append(-inf if masked and j > i else score)
    weights = softmax(scores)
    assert abs(sum(weights) - 1) < 1e-9
    return [sum(w * v[d] for w, v in zip(weights, pairs))
            for d in range(2)]

def decode(word, i):
    words = ["We", "saw", "a", word, "and", "felt"]
    x = [embedding[w] for w in words]
    assert len(x) == 6 and all(len(row) == 4 for row in x)
    assert temperature > 0 and 0 <= i < len(x)

    # Python adds lists end to end. Add numbers pairwise below.
    joined = head(x, i, 0) + head(x, i, 2)
    assert len(joined) == len(x[i]) == 4
    r = [a + b for a, b in zip(x[i], joined)]
    y = [v + 0.5 * max(0, v - 1) for v in r]
    logits = [y[2] + 0.3 * y[0], y[3] + 0.3 * y[1], 1.0]
    return joined, logits, softmax(logits)

context, logits, probs = decode(clue, 5)  # felt
print("Joined", [round(x, 3) for x in context])
print("Logits", [round(x, 3) for x in logits])
for name, p in zip(["warm", "cold", "tired"], probs):
    print(name, f"{p:.1%}")

# Does a future word change the scores at "a"?
left = decode("fire", 2)[1]
right = decode("snowstorm", 2)[1]
gap = max(abs(a - b) for a, b in zip(left, right))
print(f'Largest logit change at "a" = {gap:.3f}')`,
  output: `Joined [0.407, 0.195, 0.817, 0.183]
Logits [2.199, 1.201, 1.0]
warm 59.9%
cold 22.1%
tired 18.1%
Largest logit change at "a" = 0.000`,
  interpretation:
    'With the mask on, swapping the clue reverses the warm and cold scores at “felt”. At “a” the two sentences still look identical, so every score there must agree.',
  exercise:
    'Set masked = False and run again. Why does the final prediction still look right even though the last line now reports a change?',
  solution:
    '“Felt” is last, so it can already see every token. But “a” now reads the answer ahead. Its zero query gives all six tokens equal weight. Swapping the clue moves the warm logit by (2 + 0.3 × 1) / 6 ≈ 0.383. Even the winning label at “a” stays “tired”. Compare the full score vectors to catch this bug.',
}

export const decoderTraining = `"""Train a one-block causal decoder on CPU. Requires Python and PyTorch 2.x."""
import math
import torch
from torch import nn
from torch.nn import functional as F

torch.manual_seed(7)
torch.set_num_threads(1)
sentences = ["We saw a fire and felt warm",
             "We saw a snowstorm and felt cold"]
vocab = sorted(set(" ".join(sentences).split()))
ids = torch.tensor([[vocab.index(w) for w in s.split()] for s in sentences])
x, target = ids[:, :-1], ids[:, 1:]  # 2 sentences x 6 next-token tasks
width, heads = 16, 2

class Decoder(nn.Module):
    def __init__(self):
        super().__init__()
        self.token = nn.Embedding(len(vocab), width)
        self.position = nn.Embedding(x.size(1), width)
        self.norm1 = nn.LayerNorm(width)
        self.qkv = nn.Linear(width, 3 * width)
        self.mix = nn.Linear(width, width)
        self.norm2 = nn.LayerNorm(width)
        self.ff = nn.Sequential(nn.Linear(width, 4 * width), nn.GELU(),
                                nn.Linear(4 * width, width))
        self.readout = nn.Sequential(nn.LayerNorm(width), nn.Linear(width, len(vocab)))

    def forward(self, tokens, drop_head=None):
        batch, time = tokens.shape
        h = self.token(tokens) + self.position(torch.arange(time))
        # Split the last axis into Q/K/V, head and feature axes.
        packed = self.qkv(self.norm1(h)).reshape(batch, time, 3, heads, width // heads)
        q, k, v = packed.permute(2, 0, 3, 1, 4)  # each [batch, heads, time, features]
        z = F.scaled_dot_product_attention(q, k, v, is_causal=True)
        if drop_head is not None:
            # Intervention at "felt": remove one head's message in both prompts.
            z = z.clone()
            z[:, drop_head, -1, :] = 0
        # Bring both heads of each token back together before flattening.
        joined = z.transpose(1, 2).reshape(batch, time, width)
        h = h + self.mix(joined)
        h = h + self.ff(self.norm2(h))
        return self.readout(h)

model = Decoder()
opt = torch.optim.AdamW(model.parameters(), lr=0.01)
for step in range(101):
    logits = model(x)
    # Give cross-entropy raw scores for each of the 12 targets.
    loss = F.cross_entropy(logits.flatten(0, 1), target.flatten())
    if step in (0, 10, 50, 100):
        print(f"After {step:3d} updates, mean loss = {loss.item():.4f}")
    if step == 100:
        break
    opt.zero_grad()
    loss.backward()
    opt.step()

model.eval()
with torch.no_grad():
    scores = model(x)
    # Both prompts share "We saw a". Try is_causal=False above.
    torch.testing.assert_close(scores[0, :3], scores[1, :3])
    for row, last in zip(x, scores[:, -1]):
        print(" ".join(vocab[i] for i in row), "->", vocab[last.argmax()])
    p = scores[0, 2].softmax(-1)
    for clue in ["fire", "snowstorm"]:
        print(f"After 'We saw a', P({clue}) = {p[vocab.index(clue)]:.1%}")
    print(f"Best possible mean loss on these two sentences = {math.log(2) / 6:.4f}")

    # Hold weights fixed. Report the correct ending minus its rival in each prompt.
    correct = target[:, -1]        # warm, cold
    rival = correct.flip(0)        # cold, warm
    rows = torch.arange(len(x))
    for drop in (None, 0, 1):
        last = model(x, drop_head=drop)[:, -1]
        margins = last[rows, correct] - last[rows, rival]
        hits = (last.argmax(-1) == correct).sum().item()  # across the full vocabulary
        label = "intact" if drop is None else f"head {drop} off"
        print(f"{label}: fire {margins[0]:+.4f}, snowstorm {margins[1]:+.4f}, correct {hits}/2")
`
