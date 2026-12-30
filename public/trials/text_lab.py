"""Word-level research probes for the Gradient Descent course.

No network access. Keep text_data.json beside this file. The public-domain
Lewis Carroll novel is supplied as training-vocabulary IDs, not raw e-book text.
See https://www.gutenberg.org/ebooks/11 for source and rights information.

To rebuild text_data.json from the plain UTF-8 edition (pg11.txt):
  python text_lab.py path/to/pg11.txt
To train the six experiments, run the adjacent train.py as documented there.
"""
import collections
import json
import math
from pathlib import Path
import re

import torch
from torch import nn
from torch.nn import functional as F

HERE = Path(__file__).resolve().parent
DATA = HERE / "text_data.json"
WINDOW = 8
V = 512  # ID 0 is an unknown input, IDs 1..511 are predictable words.
MASK = V
EPOCHS = 6
BATCH = 128
HEAD_WIDTH = 8
DIM = 24
CAUSAL = ("gpt", "llama", "moe")


def prepare(path):
    """Strip the extra-textual matter and freeze word IDs *before* testing."""
    body = path.read_text(encoding="utf-8-sig").split("*** END OF")[0]
    chapters = re.split(r"(?m)^CHAPTER [IVX]+\.\n[^\n]+\n", body)[1:]
    assert len(chapters) == 12, "Expected twelve chapters, excluding the table of contents"
    words = [re.findall(r"[a-z]+(?:'[a-z]+)?", c.lower().replace("’", "'")) for c in chapters]
    assert words[-1][-2:] == ["the", "end"]
    words[-1] = words[-1][:-2]
    chunks = [[w[i:i + WINDOW] for i in range(0, len(w) - WINDOW + 1, WINDOW)] for w in words]
    freq = collections.Counter(w for chapter in chunks[:10] for c in chapter for w in c)
    vocab = ["<unk>"] + [word for word, _ in freq.most_common(V - 1)]
    ids = {w: i for i, w in enumerate(vocab)}
    encoded = [[[ids.get(w, 0) for w in c] for c in chapter] for chapter in chunks]
    result = {
        "title": "Alice’s Adventures in Wonderland",
        "author": "Lewis Carroll",
        "source": "https://www.gutenberg.org/ebooks/11",
        "rights": "Public domain in the USA",
        "preprocessing": (
            "Lowercase English words with internal apostrophes. Chapter titles, punctuation "
            "and extra-textual matter removed. Each chapter is split into disjoint eight-word "
            "passages with an incomplete tail dropped. The 511 most frequent training words "
            "get their own IDs, with ties resolved by first occurrence. ID 0 stands for every "
            "other word."
        ),
        "vocab": vocab,
        "chapters": encoded,
    }
    DATA.write_text(json.dumps(result, separators=(",", ":")) + "\n", encoding="utf8")


if __name__ == "__main__":
    import sys
    prepare(Path(sys.argv[1]))

corpus = json.loads(DATA.read_text(encoding="utf8"))
vocab = corpus["vocab"]
train = torch.tensor([p for chapter in corpus["chapters"][:10] for p in chapter])
test = torch.tensor([p for chapter in corpus["chapters"][10:] for p in chapter])
# The single all-unknown passage looks identical under reversal and cannot
# receive an unambiguous direction label.
order_train = train[(train != train.flip(1)).any(1)]
assert not set(map(tuple, train.tolist())).intersection(map(tuple, test.tolist()))
assert not set(map(tuple, train.tolist())).intersection(map(tuple, test.flip(1).tolist()))
# Deterministic example selected without inspecting any model predictions.
example = next(p for p in test if p.min() > 0 and p.unique().numel() == WINDOW)
frequency = torch.bincount(train.flatten(), minlength=V)[1:].float()
assert frequency.min() > 0
rare = frequency.argsort(stable=True)[:5]


def info(k):
    words = [vocab[w] for w in example.tolist()]
    if k == "transformer":
        prompt, target = " ".join(words), "Original order"
    elif k == "bert":
        prompt, target = " ".join(words[:6] + ["[MASK]", words[7]]), words[6]
    elif k == "word2vec":
        prompt, target = words[5], words[6]
    else:
        prompt, target = " ".join(words[:7]), words[7]
    objective = {
        "word2vec": "Skip-gram loss on adjacent known words with five expected negative contexts.",
        "transformer": "Cross-entropy for distinguishing an eight-word passage from its reversal.",
        "bert": "Cross-entropy at masked words. Each known word has a 25% chance of being masked.",
    }.get(k, "Next-word cross-entropy at known targets, measured in nats.")
    return dict(
        train=len(order_train) if k == "transformer" else len(train),
        heldOut=len(test),
        dataset=corpus["title"] + " · Lewis Carroll (1865)",
        source=corpus["source"],
        unit="eight-word passages",
        objective=objective,
        split=(
            "Chapters 1–10 for training, 11–12 held out. Passages do not overlap or cross "
            "chapter boundaries. The 511 most frequent training words have their own IDs. "
            "Other words (20.4% of held-out positions) share an unknown ID and are never word targets."
            + (" One all-unknown training passage has no direction and is excluded." if k == "transformer" else "")
        ),
        training=(
            "AdamW, six epochs, batches of up to 128 passages. "
            "The example is the first held-out passage with eight distinct known words."
        ),
        files=["text_data.json"],
        textSample=dict(prompt=prompt, target=target),
    )


def noise(exponent):
    weights = frequency.pow(exponent)
    return weights / weights.sum()


def rotate(x, offset):
    positions = torch.arange(x.shape[1], dtype=x.dtype)[:, None] + offset
    phase = positions * torch.tensor([1.0, 0.1, 0.01, 0.001])
    u, v = x.chunk(2, dim=-1)
    return torch.cat([u * phase.cos() - v * phase.sin(),
                      u * phase.sin() + v * phase.cos()], -1)


class TextModel(nn.Module):
    """Compact versions isolating a single mechanism, not pretrained releases."""
    def __init__(self, kind):
        super().__init__()
        self.kind = kind
        if kind == "word2vec":
            self.center = nn.Embedding(V, DIM)
            self.context = nn.Embedding(V - 1, DIM)
            nn.init.normal_(self.center.weight, std=0.15)
            nn.init.normal_(self.context.weight, std=0.15)
            return
        self.embed = nn.Embedding(V + int(kind == "bert"), DIM)
        if kind != "llama":
            self.position = nn.Parameter(torch.randn(1, WINDOW, DIM) * 0.3)
        self.qkv = nn.Linear(DIM, 3 * HEAD_WIDTH)
        self.attention_out = nn.Linear(HEAD_WIDTH, DIM)
        self.normalize = nn.LayerNorm(DIM)
        if kind == "transformer":
            # An order-sensitive readout. Each score sees two adjacent
            # contextual embeddings, with the same weights at every offset.
            self.head = nn.Sequential(nn.Linear(2 * DIM, 48), nn.GELU(), nn.Linear(48, 2))
        else:
            self.head = nn.Linear(DIM, V - 1)

        def feedforward():
            return nn.Sequential(nn.Linear(DIM, 2 * DIM), nn.GELU(), nn.Linear(2 * DIM, DIM))

        if kind == "moe":
            self.router = nn.Linear(DIM, 4)
            self.experts = nn.ModuleList(feedforward() for _ in range(4))
        else:
            self.ff = feedforward()

    def hidden(self, ids, offset=0, stale=False):
        z = self.embed(ids)
        if self.kind != "llama":
            z = z + self.position[:, :ids.shape[1]]
        q, key, value = self.qkv(z).chunk(3, dim=-1)
        if self.kind == "llama":
            q = rotate(q, offset)
            key = rotate(key, 0 if stale else offset)
        self.raw = q @ key.transpose(1, 2)
        scores = self.raw / math.sqrt(HEAD_WIDTH)
        if self.kind in CAUSAL:
            mask = torch.ones(ids.shape[1], ids.shape[1], dtype=torch.bool).triu(1)
            scores = scores.masked_fill(mask, -torch.inf)
        z = self.normalize(z + self.attention_out(scores.softmax(-1) @ value))
        if self.kind == "moe":
            probs = self.router(z).softmax(-1)
            self.routes = probs.argmax(-1)
            # All four candidates are computed on CPU to keep this example short.
            # Only the top-one expert contributes to each token's output.
            weights = F.one_hot(self.routes, 4) * probs
            choices = torch.stack([expert(z) for expert in self.experts], 2)
            return z + (weights.unsqueeze(-1) * choices).sum(2)
        return z + self.ff(z)

    def logits(self, ids, **kwargs):
        if self.kind == "word2vec":
            return self.center(ids) @ self.context.weight.T
        encoded = self.hidden(ids, **kwargs)
        if self.kind == "transformer":
            adjacent = torch.cat([encoded[:, :-1], encoded[:, 1:]], dim=-1)
            return self.head(adjacent).mean(1)
        return self.head(encoded)


def pairs(x):
    first, second = x[:, :-1], x[:, 1:]
    valid = (first > 0) & (second > 0)
    return first[valid], second[valid] - 1


def loss(model, x):
    if model.kind == "word2vec":
        centers, contexts = pairs(x)
        # Evaluate the expectation exactly. Compress repeated center words
        # so the negative term only needs a vocabulary-sized score table.
        ids, index, counts = centers.unique(return_inverse=True, return_counts=True)
        scores = model.logits(ids)
        pos = F.softplus(-scores[index, contexts]).mean()
        neg = (F.softplus(scores) @ noise(.75)) @ counts.float() / centers.numel()
        return pos + 5 * neg
    if model.kind == "transformer":
        logits = model.logits(torch.cat([x, x.flip(1)]))
        labels = torch.arange(2).repeat_interleave(len(x))
        return F.cross_entropy(logits, labels)
    if model.kind == "bert":
        mask = (torch.rand(x.shape) < .25) & (x > 0)
        if not mask.any():
            mask[0, int(x[0].argmax())] = True
        h = model.hidden(x.masked_fill(mask, MASK))
        return F.cross_entropy(model.head(h[mask]), x[mask] - 1)
    return F.cross_entropy(model.logits(x[:, :-1]).flatten(0, 1),
                           x[:, 1:].flatten() - 1, ignore_index=-1)


def points(xs, evaluate):
    return [[x, *[float(y) for y in evaluate(x)]] for x in xs]


def probe(model):
    k = model.kind
    if k == "transformer":
        model.hidden(test)
        def slope(gain, divisor):
            top = (model.raw * (gain / divisor)).softmax(-1).amax(-1)
            return (top * (1 - top) / divisor).mean()
        return points([.25, .5, 1, 2, 4, 8],
                      lambda s: (slope(s, 1), slope(s, math.sqrt(HEAD_WIDTH))))
    if k == "bert":
        eligible = test > 0
        missed = torch.zeros_like(eligible)
        rows = []
        for i in range(1, 17):
            mask = eligible & (torch.rand(test.shape) < .25)
            h = model.hidden(test.masked_fill(mask, MASK))
            missed[mask] |= model.head(h[mask]).argmax(-1) + 1 != test[mask]
            rate = 100 * missed[eligible].float().mean().item()
            if i == 1:
                frozen = rate
            if i in (1, 2, 4, 8, 16):
                rows.append([i, frozen, rate])
        return rows
    if k == "word2vec":
        centers, _ = pairs(test)
        hits = torch.bincount(centers, minlength=V).float()
        scores = model.logits(torch.arange(V))
        negative = 5 * (hits @ F.softplus(scores)) / hits.sum()
        def compare(a):
            terms = noise(a) * negative
            return terms[rare].sum(), terms.sum()
        return points([0, .25, .5, .75, 1, 1.5], compare)
    if k == "moe":
        model.hidden(test[:, :-1])
        flat = model.routes.flatten()
        count = F.one_hot(flat[:flat.numel() // 128 * 128], 4).reshape(-1, 128, 4).sum(1)
        return points(range(16, 81, 8),
                      lambda n: ((count - n).relu().sum(1).float().mean(),
                                 (count - n - 8).relu().sum(1).float().mean()))
    x = test[:, :-1]
    logits = model.logits(x)
    if k == "gpt":
        targets = test[:, 1:].flatten() - 1
        eligible = targets >= 0
        ce = F.cross_entropy(logits.flatten(0, 1)[eligible], targets[eligible], reduction="none")
        def compare(n):
            a, b = ce[:10], ce[10:10+n]
            return (a.mean() + b.mean()) / 2, ce[:10+n].mean()
        return points([10, 20, 40, 80, 160, 320], compare)
    if k == "llama":
        return points([0, 1, 2, 4, 8, 16, 32], lambda n: [
            (model.logits(x, offset=n, stale=stale) - logits).abs().mean()
            for stale in (False, True)])
    raise ValueError(k)


def answer(model):
    x = example[None].clone()
    if model.kind == "transformer":
        return ("Original order", "Reversed order")[int(model.logits(x).argmax())]
    if model.kind == "word2vec":
        # Best learned context score. Negative sampling does not normalize
        # these scores into next-word probabilities.
        scores = model.logits(x[:, 5])
    elif model.kind == "bert":
        x[:, 6] = MASK
        scores = model.logits(x)[:, 6]
    else:
        scores = model.logits(x[:, :7])[:, -1]
    return vocab[1 + int(scores.argmax())]


def run(k, seed, saved=None):
    torch.manual_seed(seed)
    model = TextModel(k)
    examples = order_train if k == "transformer" else train

    @torch.no_grad()
    def evaluate(x):
        with torch.random.fork_rng():
            # Use identical masks before and after training and at replay.
            torch.manual_seed(1000)
            return loss(model, x).item()

    before = evaluate(examples)
    if saved is None:
        optimizer = torch.optim.AdamW(model.parameters(), lr=.025 if k == "word2vec" else .006)
        for _ in range(EPOCHS):
            for j in torch.randperm(len(examples)).split(BATCH):
                optimizer.zero_grad()
                loss(model, examples[j]).backward()
                nn.utils.clip_grad_norm_(model.parameters(), 2.0)
                optimizer.step()
    else:
        model.load_state_dict(saved)
    model.eval()
    with torch.no_grad():
        after = evaluate(examples)
        held_out = evaluate(test)
        torch.manual_seed(500)
        rows = probe(model)
        predicted = answer(model)
    record = dict(seed=seed, params=sum(p.numel() for p in model.parameters()),
                  before=before, after=after, test=held_out, rows=rows, answer=predicted)
    if k == "transformer":
        with torch.no_grad():
            out = model.logits(torch.cat([test, test.flip(1)]))
            truth = torch.arange(2).repeat_interleave(len(test))
            record["accuracy"] = (out.argmax(1) == truth).float().mean().item()
    return record, model.state_dict()
