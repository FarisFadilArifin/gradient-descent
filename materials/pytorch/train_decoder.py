"""Train a one-block causal decoder on CPU. Requires Python and PyTorch 2.x."""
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
