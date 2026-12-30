"""Regenerate Gradient Descent's fixed-weight ablations with Python and NumPy only.

Both classifiers start with identical tensors and see the same mini-batches.
Only the addition of the shortcut differs. A set bit bypasses that block.
This is an educational MLP study, not a replication of a convolutional model.
"""
import os
os.environ["OPENBLAS_NUM_THREADS"] = "1"
import json
from pathlib import Path
import numpy as np

WIDTH, DEPTH, NCLASS = 32, 5, 4
SEEDS = (7, 19, 43)
EPOCHS = 40


def spiral(rng, count):
    y = np.arange(count) % NCLASS
    r = rng.uniform(.1, 1, count)
    theta = y * (2 * np.pi / NCLASS) + 3.5 * r + rng.normal(0, .17, count)
    return np.stack((r * np.sin(theta), r * np.cos(theta)), axis=1), y


def train(seed, skip):
    rng = np.random.default_rng(seed)
    train_x, train_y = spiral(rng, 1600)
    test_x, test_y = spiral(rng, 800)
    dims = [2] + [WIDTH] * (DEPTH + 1) + [NCLASS]
    params = []
    for n, m in zip(dims, dims[1:]):
        params.extend([rng.normal(0, n**-.5, (n, m)), np.zeros(m)])

    def forward(x, mask=0):
        tape = []
        for j in range(DEPTH + 1):
            if j and mask & (1 << (j - 1)):
                continue
            h = np.tanh(x @ params[2*j] + params[2*j+1])
            tape.append((x, h))
            x = h + x if skip and j else h
        return x @ params[-2] + params[-1], tape, x

    m1, m2 = [[np.zeros_like(p) for p in params] for _ in range(2)]
    t = 0
    for _ in range(EPOCHS):
        for batch in rng.permutation(len(train_x)).reshape(-1, 64):
            z, tape, x = forward(train_x[batch])
            p = np.exp(z - z.max(axis=1, keepdims=True))
            g = (p / p.sum(axis=1, keepdims=True) - np.eye(NCLASS)[train_y[batch]]) / len(batch)
            grads = [x.T @ g, g.sum(axis=0)]
            g = g @ params[-2].T
            for j in reversed(range(len(tape))):
                x, h = tape[j]
                d = g * (1 - h*h)
                grads[:0] = [x.T @ d, d.sum(axis=0)]
                g = d @ params[2*j].T + (g if skip and j else 0)
            t += 1
            for i, grad in enumerate(grads):
                m1[i] = .9*m1[i] + .1*grad
                m2[i] = .999*m2[i] + .001*grad**2
                params[i] -= .003 * (m1[i]/(1-.9**t)) / (np.sqrt(m2[i]/(1-.999**t)) + 1e-8)

    # No updates or changes to the test data for any of these 32 evaluations.
    base = forward(test_x)[0].argmax(axis=1)
    results = []
    for mask in range(2**DEPTH):
        pred = forward(test_x, mask)[0].argmax(axis=1)
        results.append([int(sum(pred == test_y)), int(sum(pred != base))])
    return results


if __name__ == "__main__":
    runs = [{"seed": s, "plain": train(s, False), "residual": train(s, True)} for s in SEEDS]
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", type=Path, default=Path("ablationRuns.json"))
    target = parser.parse_args().out
    target.write_text(json.dumps(runs, indent=2) + "\n", encoding="utf-8")
    for run in runs:
        for kind in ("plain", "residual"):
            print(run["seed"], kind, [run[kind][i][0] / 8 for i in (0, 1, 2, 4, 8, 16, 31)])
