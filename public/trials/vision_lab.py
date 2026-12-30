"""Miniature image networks on real RGB photographs.

Data source: Mihai Oltean, Fruits-360 3-body problem (CC BY-SA 4.0).
See vision_data.md for the split, license, changes and label limitations.
"""

from pathlib import Path

import numpy as np
import torch
from torch import nn
from torch.nn import functional as F


def photos():
    """Return training images/labels, test images/labels and ordered names."""
    with np.load(Path(__file__).with_name("vision_data.npz"), allow_pickle=False) as data:

        def pixels(name):
            return torch.from_numpy(data[name]).permute(0, 3, 1, 2).contiguous().float() / 255

        return (
            pixels("x"),
            torch.from_numpy(data["y"]),
            pixels("t"),
            torch.from_numpy(data["l"]),
            ["apple", "cherry", "tomato"],
        )


X, Y, T, L, CLASSES = photos()

# Take the first held-out example for each label, without looking at predictions.
EXAMPLES = [(L == i).nonzero()[0, 0].item() for i in range(3)]


def place(images, seed):
    # The originals fill the frame. Varying scale and location prevents a
    # constant full-frame prediction from solving the localization exercise.
    generator = torch.Generator().manual_seed(seed)
    canvas = torch.ones_like(images)
    for photo, dst in zip(images, canvas):
        side = torch.randint(9, 16, (), generator=generator).item()
        y, x = torch.randint(17 - side, (2,), generator=generator).tolist()
        dst[:, y : y + side, x : x + side] = F.interpolate(
            photo[None], size=side, mode="bilinear", align_corners=False
        )[0]
    return canvas


def data(k):
    return (place(X, 71), place(T, 91)) if k == "yolo" else (X, T)


def samples(images=T):
    return [
        dict(
            label=CLASSES[L[i]],
            pixels=(images[i].permute(1, 2, 0) * 255).round().int().flatten().tolist(),
        )
        for i in EXAMPLES
    ]


def info(k):
    task = {
        "unet": "Binary cross-entropy per pixel against a color-derived mask",
        "sam": "Mean plus best mask cross-entropy, plus squared quality error",
        "yolo": "Five times box coordinate MSE plus squared confidence error",
    }.get(k, "Fruit class cross-entropy in nats")
    annotation = ""
    if k in ("unet", "sam", "yolo"):
        annotation = (
            " A pixel belongs to the fruit if its darkest RGB channel is below 224 out of 255. "
            "This approximates the boundary on a white background. No human annotation was used."
        )
    if k == "yolo":
        annotation += " Shrink and reposition each photo once on white, then fit the box enclosing the mask."
    return dict(
        dataset="Fruits-360 · 3-body problem",
        source="https://github.com/fruits-360/fruits-360-3-body-problem",
        train=len(X),
        heldOut=len(T),
        unit="photos",
        split=(
            "Mihai Oltean’s photographs, resized to 16 × 16 RGB under CC BY-SA 4.0. "
            "Sample 96 training and 32 test photos per class. Test varieties come from separate folders. "
            "Many views show the same fruit, so the number of independent specimens is smaller."
            + annotation
        ),
        training="Eight epochs of Adam with a learning rate of 0.004 and 32 photos per batch. Clip the gradient norm at 2.",
        objective=task,
        files=["vision_data.npz", "vision_data.md"],
        samples=samples(data(k)[1]),
    )


def foreground(x):
    return (x.amin(1, keepdim=True) < (224 / 255)).float()


def mean(x):
    return x.detach().float().mean().item()


def acc(logits, y=L):
    return mean(logits.argmax(-1) == y) * 100


def gradient(loss, x):
    return torch.autograd.grad(loss, x, retain_graph=True)[0]


def points(settings, evaluate):
    return [[s, *[float(v) for v in evaluate(s)]] for s in settings]


def patches(x):
    return F.unfold(x, 4, stride=4).transpose(1, 2)


def heatbox(x):
    # Single object per image. Targets are center x,y and extent in [0,1].
    active = foreground(x)[:, 0].bool()
    dims = []
    for mask in (active.any(1), active.any(2)):
        lo = mask.float().argmax(1)
        hi = 16 - mask.flip(1).float().argmax(1)
        dims.append(((lo + hi) / 32, (hi - lo) / 16))
    return torch.stack([dims[0][0], dims[1][0], dims[0][1], dims[1][1]], 1)


def iou(a, b):
    p, u = a.chunk(2, -1)
    q, v = b.chunk(2, -1)
    inter = ((p + u / 2).minimum(q + v / 2) - (p - u / 2).maximum(q - v / 2)).relu().prod(-1)
    return inter / (u.prod(-1) + v.prod(-1) - inter + 1e-8)


class Vision(nn.Module):
    def __init__(self, kind):
        super().__init__()
        self.kind = k = kind
        conv = nn.Conv2d
        self.stem = conv(3, 8, 3, padding=1)
        self.head = nn.Linear(8 * 8 * 8, 3)
        if k == "lenet":
            self.gain = nn.Parameter(torch.ones(1, 8, 1, 1))
            self.offset = nn.Parameter(torch.zeros(1, 8, 1, 1))
        if k == "alexnet":
            self.head = nn.Linear(8 * 4 * 4, 3)
        if k == "vgg":
            self.stack = nn.Sequential(
                nn.ReLU(), conv(8, 8, 3, padding=1), nn.ReLU(), conv(8, 8, 3, padding=1)
            )
        if k == "inception":
            self.branch = nn.Sequential(conv(8, 4, 1), nn.ReLU(), conv(4, 4, 3, padding=1))
            self.pool = conv(8, 4, 1)
        if k == "resnet":
            self.blocks = nn.ModuleList(
                nn.Sequential(
                    nn.ReLU(), conv(8, 8, 3, padding=1), nn.ReLU(), conv(8, 8, 3, padding=1)
                )
                for _ in range(4)
            )
        if k == "densenet":
            self.layers = nn.ModuleList(conv(8 + i * 4, 4, 3, padding=1) for i in range(6))
            self.reduce = conv(32, 8, 1)
        if k == "mobilenet":
            self.stem = nn.Sequential(
                conv(3, 6, 3, padding=1, groups=3, bias=False), conv(6, 8, 1)
            )
        if k == "efficientnet":

            def inverted(c):
                return nn.Sequential(
                    conv(c, 4 * c, 1, bias=False),
                    nn.SiLU(),
                    conv(4 * c, 4 * c, 3, padding=1, groups=4 * c, bias=False),
                    nn.SiLU(),
                    conv(4 * c, c, 1, bias=False),
                )

            self.blocks = nn.ModuleList(inverted(c) for c in (4, 8, 12, 16))
            self.stem = conv(3, 4, 3, padding=1)
            self.up = nn.ModuleList(conv(c, c + 4, 1) for c in (4, 8, 12))
            self.head = nn.Linear(16 * 8 * 8, 3)
        if k == "convnext":
            self.dw = conv(8, 8, 7, padding=3, groups=8)
            self.ln = nn.LayerNorm(8)
            self.mix = nn.Sequential(nn.Linear(8, 16), nn.GELU(), nn.Linear(16, 8))
        if k == "cbam":
            self.shared = nn.Sequential(nn.Linear(8, 4), nn.ReLU(), nn.Linear(4, 8))
            self.spatial = conv(2, 1, 7, padding=3)
        if k in ("vit", "swin"):
            del self.stem
            self.embed = nn.Linear(4 * 4 * 3, 8)
            self.head = nn.Linear(16 * 8, 3)
            self.pos = nn.Parameter(0.1 * torch.randn(1, 16, 8))
            self.layers = nn.ModuleList(
                nn.MultiheadAttention(8, 1, batch_first=True) for _ in range(4)
            )
        if k == "yolo":
            self.head = nn.Linear(8 * 8 * 8, 10)
        if k in ("sam", "unet"):
            self.low = conv(8, 8, 3, padding=1)
            self.head = conv(16 + (k == "sam"), 4 if k == "sam" else 1, 1)

    def forward(self, x, scale=1.0, stop=4, shift=True):
        k = self.kind
        if k in ("vit", "swin"):
            z = self.embed(patches(x)) + self.pos
            for i, layer in enumerate(self.layers[:stop]):
                mask = None
                if k == "swin":
                    ids = torch.arange(16)
                    delta = i % 2 if shift else 0
                    group = ((ids // 4 + delta) // 2) * 3 + (ids % 4 + delta) // 2
                    mask = group[:, None] != group
                out, self.attention = layer(z, z, z, attn_mask=mask)
                z = z + out
            return self.head(z.flatten(1))
        z = self.stem(x)
        if k == "lenet":
            self.pooled = F.avg_pool2d(z.tanh(), 2)
            return self.head((self.pooled * self.gain + self.offset).tanh().flatten(1))
        if k == "alexnet":
            return self.head(z.relu()[:, :, ::4, ::4].flatten(1))
        if k == "vgg":
            z = self.stack(z)
        if k == "inception":
            z = torch.cat(
                [self.branch(z), self.pool(F.avg_pool2d(F.pad(z, (0, 1, 0, 1)), 2, 1))], 1
            )
        if k == "resnet":
            for block in self.blocks:
                z = scale * z + block(z)
        if k == "densenet":
            self.sizes = []
            for layer in self.layers:
                self.sizes.append(z[0].numel() * z.element_size())
                z = torch.cat([z, layer(z).relu()], 1)
            z = self.reduce(z)
        if k == "efficientnet":
            for i, block in enumerate(self.blocks):
                if i:
                    z = self.up[i - 1](z)
                z = z + block(z)
        if k == "convnext":
            self.pre = self.dw(z).permute(0, 2, 3, 1)
            z = z + self.mix(self.ln(self.pre)).permute(0, 3, 1, 2)
        if k == "cbam":
            self.pre = z
            weights = self.shared(z.mean((2, 3))) + self.shared(z.amax((2, 3)))
            z = z * weights.sigmoid()[:, :, None, None]
            z = z * self.spatial(torch.cat([z.mean(1, True), z.amax(1, True)], 1)).sigmoid()
        if k in ("sam", "unet"):
            fine = z.relu()
            coarse = F.interpolate(self.low(F.avg_pool2d(fine, 2)).relu(), scale_factor=2)
            if k == "sam":
                prompt = (1 - x).square().sum(1).flatten(1).argmax(1)
                hint = F.one_hot(prompt, 256).view(-1, 1, 16, 16).float()
                return self.head(torch.cat([coarse, fine, hint], 1))
            return self.head(torch.cat([coarse, fine], 1))
        z = self.head(F.avg_pool2d(z.relu(), 2).flatten(1))
        return z.view(-1, 2, 5).sigmoid() if k == "yolo" else z


def proposals(out, x):
    masks, scores = out[:, :2], out[:, 2:].mean((2, 3)).sigmoid()
    target = foreground(x).expand_as(masks)
    loss = F.binary_cross_entropy_with_logits(masks, target, reduction="none").mean((2, 3))
    binary = masks > 0
    quality = (binary * target).sum((2, 3)) / ((binary + target) > 0).sum((2, 3)).clamp_min(1)
    return loss, scores, quality


def vision_loss(m, x, y):
    out = m(x)
    if m.kind == "unet":
        return F.binary_cross_entropy_with_logits(out, foreground(x))
    if m.kind == "sam":
        loss, scores, quality = proposals(out, x)
        return loss.mean() + loss.min(1).values.mean() + F.mse_loss(scores, quality)
    if m.kind == "yolo":
        boxes = heatbox(x)[:, None, :].expand_as(out[:, :, :4])
        return 5 * F.mse_loss(out[:, :, :4], boxes) + F.mse_loss(
            out[:, :, 4], iou(out[:, :, :4], boxes).detach()
        )
    return F.cross_entropy(out, y)


def vision_test(m, T):
    k = m.kind
    x = T.clone().requires_grad_()
    out = m(x)
    if k == "lenet":

        def compare(g):
            z = m.pooled * m.gain * g
            return [
                mean(gradient((z + b).tanh().sum(), m.pooled).abs())
                for b in (m.offset, m.offset + 3)
            ]

        return points([0.25, 0.5, 1, 2, 4, 8], compare)
    if k == "alexnet":

        def compare(s):
            base = m.stem(T).relu()
            z = m.stem(T.roll(s, 3)).relu()
            return [
                mean((z[:, :, ::4, ::4] - base[:, :, ::4, ::4]).abs()),
                mean((F.avg_pool2d(z, 4) - F.avg_pool2d(base, 4)).abs()),
            ]

        return points(range(5), compare)
    if k == "vgg":
        f = m.stack(m.stem(x))
        a = gradient(f[:, :, 8, 8].sum(), x).abs()
        return points(
            range(-3, 4), lambda d: [mean(a[:, :, 8, 8 + d]), mean(a[:, :, 8 + d, 8])]
        )
    if k == "inception":
        z = m.stem(x)
        a = gradient(m.branch(z)[:, :, 4, 4].sum(), z).abs()
        b = gradient(m.pool(F.avg_pool2d(z, 2, 1))[:, :, 4, 4].sum(), z).abs()
        return points(range(2, 7), lambda p: [mean(a[:, :, :, p]), mean(b[:, :, :, p])])
    if k == "resnet":

        def compare(scale):
            z = m(x, scale)
            g = gradient(z.gather(1, L[:, None]).sum(), x)
            return acc(z), mean(g.flatten(1).norm(dim=1))

        return points([0, 0.25, 0.5, 0.75, 0.9, 1, 1.1], compare)
    if k == "densenet":
        return points(range(1, 7), lambda n: [sum(m.sizes[:n]) / 1024, m.sizes[n - 1] / 1024])
    if k == "mobilenet":
        # Collapse the pair separately for each input color. The allowed
        # spatial rank is the depth multiplier per input channel.
        pointwise = m.stem[1].weight.flatten(1).view(8, 3, 2).permute(1, 0, 2)
        spatial = m.stem[0].weight.view(3, 2, 9)
        w = pointwise @ spatial

        def compare(g):
            scaled = w.clone()
            scaled[:, 4:] *= g
            s = torch.linalg.svdvals(scaled) ** 2
            return [float((s[:, n:].sum() / s.sum() * 100).detach()) for n in (1, 2)]

        return points([0.1, 0.25, 0.5, 1, 2, 4], compare)
    if k == "efficientnet":
        base = sum(p.numel() for p in m.blocks[0].parameters())
        return [
            [c, sum(p.numel() for p in b.parameters()), base * (c / 4) ** 2]
            for c, b in zip((4, 8, 12, 16), m.blocks)
        ]
    if k == "convnext":

        def compare(value):
            z = m.pre.detach().clone()
            z[:, 15, 15, 0] += value

            def norm(t):
                return F.batch_norm(t.permute(0, 3, 1, 2), None, None, training=True)[
                    :, 0, 0, 0
                ]

            return mean((m.ln(z)[:, 0, 0, 0] - m.ln(m.pre)[:, 0, 0, 0]).abs()), mean(
                (norm(z) - norm(m.pre)).abs()
            )

        return points([0, 1, 2, 4, 8], compare)
    if k == "cbam":
        z = m.pre
        unique = (z.flatten(2) == z.flatten(2).amax(2, True)).sum(2) == 1
        peak = z.flatten(2).argmax(2, True)
        logit = m.shared(z.mean((2, 3))) + m.shared(z.amax((2, 3)))

        def compare(g):
            a = gradient((logit * g).sigmoid().sum(), z).abs().flatten(2)
            top = a.gather(2, peak).squeeze(-1)
            return mean(top[unique]), mean(((a.sum(2) - top) / 255)[unique])

        return points([0.25, 0.5, 1, 2, 4, 8], compare)
    if k == "vit":
        w = m.attention[:, 0, :].detach()
        top = w.max(1).values

        def compare(n):
            # Repeat every non-winning key n times, optionally compensate with log(n).
            return mean(top / (top + n * (1 - top))), mean(n * top / (n * top + n * (1 - top)))

        return points([1, 2, 4, 8, 16], compare)
    if k == "swin":

        def reach(n, shift):
            z = m.embed(patches(T)) + m.pos
            start = z
            for i, layer in enumerate(m.layers[:n]):
                ids = torch.arange(16)
                d = i % 2 if shift else 0
                group = ((ids // 4 + d) // 2) * 3 + (ids % 4 + d) // 2
                z = z + layer(z, z, z, attn_mask=group[:, None] != group)[0]
            return mean(gradient(z[:, 0].sum(), start)[:, -1].norm(dim=1))

        return points(range(1, 5), lambda n: [reach(n, False), reach(n, True)])
    if k == "yolo":
        ordered = out.gather(
            1, out[:, :, 4].argsort(descending=True)[:, :, None].expand_as(out)
        )
        overlap = iou(ordered[:, 0, :4], ordered[:, 1, :4])
        score = ordered[:, 1, 4]
        return points(
            [0.3, 0.5, 0.7, 0.8, 0.9, 0.95],
            lambda t: [
                mean(score * (overlap <= t)),
                mean(score * torch.exp(-(overlap**2) / 0.5)),
            ],
        )
    if k == "unet":
        target = foreground(T)

        def compare(b):
            p = (out + b).sigmoid()
            dice = 1 - (2 * (p * target).sum((1, 2, 3)) + 1e-6) / (
                (p + target).sum((1, 2, 3)) + 1e-6
            )
            bce = F.binary_cross_entropy_with_logits(out + b, target, reduction="none").mean(
                (1, 2, 3)
            )
            return [
                mean(gradient(loss.sum(), out)[target.bool()].abs()) for loss in (bce, dice)
            ]

        return points([-4, -2, 0, 2, 4], compare)
    if k == "sam":
        _, scores, q = proposals(out, T)
        return points(
            [0, 0.05, 0.1, 0.25, 0.5, 1],
            lambda b: [
                mean(q[:, 0]),
                mean(q.gather(1, (scores + torch.tensor([0, b])).argmax(1, True))),
            ],
        )


def run(k, seed, saved=None):
    torch.manual_seed(seed)
    train, test = data(k)
    model = Vision(k)
    count = sum(p.numel() for p in model.parameters())
    with torch.no_grad():
        before = vision_loss(model, train, Y).item()
    if saved is None:
        optimizer = torch.optim.Adam(model.parameters(), lr=0.004)
        for _ in range(8):
            for ids in torch.randperm(len(train)).split(32):
                optimizer.zero_grad()
                vision_loss(model, train[ids], Y[ids]).backward()
                nn.utils.clip_grad_norm_(model.parameters(), 2.0)
                optimizer.step()
    else:
        model.load_state_dict(saved)
    model.eval()
    with torch.no_grad():
        after = vision_loss(model, train, Y).item()
        held = vision_loss(model, test, L).item()
        out = model(test)
        extra = {}
        if k == "unet":
            target = foreground(test).bool()
            mask = out > 0
            extra["iou"] = mean((mask & target).sum((1, 2, 3)) / (mask | target).sum((1, 2, 3)))
        elif k == "sam":
            _, scores, quality = proposals(out, test)
            extra["iou"] = mean(quality.gather(1, scores.argmax(1, True)))
        elif k == "yolo":
            box = out[torch.arange(len(test)), out[:, :, 4].argmax(1), :4]
            extra["iou"] = mean(iou(box, heatbox(test)))
        else:
            extra["accuracy"] = acc(out)
            extra["predictions"] = [CLASSES[out[i].argmax()] for i in EXAMPLES]
    return dict(
        seed=seed,
        params=count,
        before=before,
        after=after,
        test=held,
        rows=vision_test(model, test),
        **extra,
    ), model.state_dict()
