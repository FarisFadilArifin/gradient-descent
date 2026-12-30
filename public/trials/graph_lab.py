"""Transductive node classification on Wayne Zachary's karate club (1977).
Unweighted edges, one-hot node IDs, eight labels seen during training.
"""
import networkx as nx
import torch
from torch import nn
from torch.nn import functional as F

net = nx.karate_club_graph()
adj = torch.tensor(nx.to_numpy_array(net, weight=None), dtype=torch.float32)
adj.fill_diagonal_(1)
degree = adj.sum(1)
norm = adj / (degree[:, None] * degree[None, :]).sqrt()
membership = torch.tensor([int(net.nodes[i]["club"] == "Officer") for i in net])
train = [0, 1, 3, 5, 24, 27, 32, 33]
test = [i for i in net if i not in train]
features = torch.eye(len(net))


def info(k):
    xy = nx.spring_layout(net, seed=41, weight=None)
    return dict(dataset="Zachary’s karate club", source="https://networkx.org/documentation/stable/reference/generated/networkx.generators.social.karate_club_graph.html",
                train=len(train), heldOut=len(test), unit="member labels", files=[],
                split="One shared graph of 34 members and 78 ties. All ties and node IDs are visible during training. Only the eight marked members reveal their group. The other 26 labels are used for evaluation.",
                training="80 full-graph Adam updates at 0.02. The two attention scorers train together in the GAT lesson." if k=="gat" else "80 full-graph Adam updates at 0.02. Each convolution uses unweighted ties plus a self-loop with symmetric degree normalization.",
                objective="Mean cross-entropy across both classifiers in nats" if k=="gat" else "Cross-entropy in nats",
                graph=dict(edges=list(net.edges), points=[xy[i].tolist() for i in net],
                           labels=membership.tolist(), train=train))


class Convolution(nn.Module):
    def __init__(self):
        super().__init__()
        self.project = nn.Linear(34, 12)
        self.head = nn.Linear(12, 2)

    def forward(self):
        h = (norm @ self.project(features)).relu()
        return [self.head(norm @ h)]

    def probe(self):
        # Measure over held-out nodes after propagation on the complete graph.
        start = self.project(features).relu()
        def spread(h):
            selected = h[test]
            return (selected - selected.mean(0)).norm(dim=1).mean().item()
        h = u = start
        p = adj / degree[:, None]
        rows = []
        for step in range(33):
            if step in (0, 1, 2, 4, 8, 16, 32):
                rows.append([step, spread(h), spread(u)])
            h = p @ h
            u = .8 * (p @ u) + .2 * start
        return rows


class Attention(nn.Module):
    def __init__(self):
        super().__init__()
        self.proj = nn.Linear(34, 12)
        self.query = nn.Linear(12, 1)
        self.key = nn.Linear(12, 1)
        self.pair = nn.Sequential(nn.Linear(24, 16), nn.LeakyReLU(.2), nn.Linear(16, 1))
        self.heads = nn.ModuleList([nn.Linear(12, 2), nn.Linear(12, 2)])

    def scores(self, h, q):
        left, right = torch.broadcast_tensors(q[:, None], h[None, :])
        additive = self.query(q) + self.key(h).T
        joint = self.pair(torch.cat([left, right], -1)).squeeze(-1)
        return [s.masked_fill(adj == 0, -torch.inf) for s in
                (F.leaky_relu(additive, .2), joint)]

    def forward(self):
        h = self.proj(features)
        return [head((scores.softmax(1) @ h).relu()) for head, scores in
                zip(self.heads, self.scores(h, h))]

    def probe(self):
        h = self.proj(features)
        reference = [s.argmax(1) for s in self.scores(h, h)]
        rows = []
        for fraction in (0, .1, .25, .4, .5, .65, .8, 1):
            scores = self.scores(h, h.lerp(h.roll(1, 0), fraction))
            changes = [(s.argmax(1)[test] != a[test]).float().mean().item()*100
                       for s, a in zip(scores, reference)]
            rows.append([fraction, *changes])
        return rows


def run(k, seed, saved=None):
    torch.manual_seed(seed)
    model = Convolution() if k == "gcn" else Attention()
    def loss(ids):
        return torch.stack([F.cross_entropy(out[ids], membership[ids]) for out in model()]).mean()
    before = loss(train).item()
    if saved is None:
        opt = torch.optim.Adam(model.parameters(), lr=.02)
        for _ in range(80):
            opt.zero_grad()
            loss(train).backward()
            opt.step()
    else:
        model.load_state_dict(saved)
    with torch.no_grad():
        record = dict(seed=seed, params=sum(p.numel() for p in model.parameters()),
                      before=before, after=loss(train).item(), test=loss(test).item(),
                      rows=model.probe(), groups=[s.argmax(1).tolist() for s in model()])
    return record, model.state_dict()

