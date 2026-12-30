"""S. Aeberhard & M. Forina (1992). Wine. UCI, CC BY 4.0.
https://doi.org/10.24432/C5PC7J. Standardized from the training split.
"""
import torch
from torch import nn
from torch.nn import functional as F
from sklearn.datasets import load_wine
from sklearn.model_selection import train_test_split


raw, classes = load_wine(return_X_y=True)
train, test = train_test_split(range(len(classes)), stratify=classes,
                               test_size=36, random_state=42)
x = torch.tensor(raw, dtype=torch.float32)
y = torch.tensor(classes, dtype=torch.long)
x = (x - x[train].mean(0)) / x[train].std(0)


def info(k):
    return dict(train=len(train), heldOut=len(test), dataset="UCI Wine", unit="samples",
                source="https://archive.ics.uci.edu/dataset/109/wine",
                split="Three cultivars, 13 chemical measurements per sample. A fixed stratified split keeps class proportions similar. Centering and scaling use training rows only.",
                objective="Cross-entropy in nats at rate 0.16 without momentum",
                training="30 full-batch SGD steps from identical weights at each setting. S. Aeberhard and M. Forina, UCI Wine (1992), CC BY 4.0. Features standardized.",
                files=[])


def run(k, seed, saved=None):
    torch.manual_seed(seed)
    model = nn.Sequential(nn.Linear(13, 16), nn.Tanh(), nn.Linear(16, 3))
    def snapshot():
        return {name: v.clone() for name, v in model.state_dict().items()}

    def loss(ids):
        return F.cross_entropy(model(x[ids]), y[ids])

    initial = snapshot()
    before = loss(train).item()
    weights, table = {}, []
    for rate in (.04, .16, .19, .25, .32, .6, 1., 2.):
        row = [rate]
        for beta in (0., .65):
            key = f"{rate}-{beta}"
            if saved is not None:
                model.load_state_dict(saved[key])
            else:
                model.load_state_dict(initial)
                opt = torch.optim.SGD(model.parameters(), lr=rate, momentum=beta)
                for _ in range(30):
                    opt.zero_grad()
                    loss(train).backward()
                    opt.step()
            weights[key] = snapshot()
            row.append(loss(test).item())
            if beta == 0 and rate == .16:
                after = loss(train).item()
                held = row[-1]
        table.append(row)
    return dict(seed=seed, params=sum(p.numel() for p in model.parameters()),
                before=before, after=after, test=held, rows=table), weights

