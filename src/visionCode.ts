export const visionPractice = {
  extension:
    'Repeat training with five seeds. Compare mean and spread of paired test Dice, inference time and parameter count. For a real dataset split by physical object or scene before extracting patches, and review false positives on new backgrounds.',
  steps: [
    `import torch
from torch import nn
import torch.nn.functional as F
torch.set_num_threads(2)

def make_scene(seed):
    # One bright round part on a textured belt with a rectangular distractor.
    rng = np.random.default_rng(seed)
    y, x = np.mgrid[:32, :32]
    cx, cy = rng.integers(8, 24, size=2)
    r = rng.integers(4, 9)
    target = ((x-cx)**2 + (y-cy)**2 <= r**2)
    dx, dy = rng.integers(4, 28, size=2)
    clutter = (abs(x-dx) <= 4) & (abs(y-dy) <= 5)
    background = 0.16 + 0.055 * np.cos(y * 1.6) + x * 0.002
    image = np.where(clutter, rng.uniform(.34, .57), background)
    image = np.where(target, rng.uniform(.59, .87), image)
    image = (image + rng.normal(0, .12, target.shape)).clip(0, 1)
    return np.rint(image * 255) / 255, target

def batch(split):
    pairs = [make_scene(int(seed)) for seed in df[df.split == split].seed]
    images, masks = map(np.stack, zip(*pairs))
    return [torch.tensor(t, dtype=torch.float32)[:, None] for t in (images, masks)]

train_x, train_y = batch("train")
valid_x, valid_y = batch("validation")
test_x, test_y = batch("test")
print(train_x.shape, train_y.shape)
fig, axes = plt.subplots(1, 2)
for ax, data, title in zip(axes, [train_x, train_y], ["Input", "Target"]):
    ax.imshow(data[0, 0], cmap="gray")
    ax.set_title(title)
plt.show()`,
    `class CBAM(nn.Module):
    def __init__(self, channels=8):
        super().__init__()
        # Reduction factor 4, so the same two-layer MLP maps 8 to 2 to 8.
        self.mlp = nn.Sequential(nn.Linear(channels, 2), nn.ReLU(), nn.Linear(2, channels))
        self.spatial = nn.Conv2d(2, 1, kernel_size=7, padding=3)
        self.norm = nn.BatchNorm2d(1)

    def forward(self, f):
        avg = f.mean((2, 3))
        peak = f.amax((2, 3))
        channel = torch.sigmoid(self.mlp(avg) + self.mlp(peak))
        refined = f * channel[:, :, None, None]
        descriptors = torch.cat([refined.mean(1, keepdim=True),
                                 refined.amax(1, keepdim=True)], dim=1)
        spatial = torch.sigmoid(self.norm(self.spatial(descriptors)))
        return refined * spatial, channel, spatial

class TinyUNet(nn.Module):
    def __init__(self, attention):
        super().__init__()
        self.encoder = nn.Conv2d(1, 4, 3, padding=1)
        self.bridge = nn.Conv2d(4, 8, 3, padding=1)
        self.decoder = nn.Conv2d(12, 8, 3, padding=1)
        self.head = nn.Conv2d(8, 1, 1)
        self.cbam = CBAM() if attention else None

    def forward(self, x, inspect=False):
        skip = F.relu(self.encoder(x))
        low = F.relu(self.bridge(F.max_pool2d(skip, 2)))
        channel = spatial = None
        if self.cbam is not None:
            low, channel, spatial = self.cbam(low)
        up = F.interpolate(low, scale_factor=2, mode="nearest")
        features = F.relu(self.decoder(torch.cat([up, skip], dim=1)))
        logits = self.head(features)
        return (logits, channel, spatial) if inspect else logits

probe = TinyUNet(True)
logits, c, s = probe(train_x[:2], inspect=True)
assert logits.shape == train_y[:2].shape
assert c.shape == (2, 8) and s.shape == (2, 1, 16, 16)
print("Logits, channel and spatial gates", logits.shape, c.shape, s.shape)`,
    `def soft_dice(prob, y):
    axes = (1, 2, 3)
    return (2 * (prob*y).sum(axes) + 1e-6) / (prob.sum(axes) + y.sum(axes) + 1e-6)

def objective(logits, y):
    return F.binary_cross_entropy_with_logits(logits, y) + 1 - soft_dice(logits.sigmoid(), y).mean()

def fit(use_cbam, seed=7, train_x=train_x, train_y=train_y, valid_x=valid_x, valid_y=valid_y):
    torch.manual_seed(seed)
    net = TinyUNet(use_cbam)
    opt = torch.optim.Adam(net.parameters(), lr=.008)
    rng = torch.Generator().manual_seed(seed)
    history = []
    for epoch in range(16):
        net.train()
        for idx in torch.randperm(len(train_x), generator=rng).split(16):
            opt.zero_grad()
            loss = objective(net(train_x[idx]), train_y[idx])
            loss.backward()
            opt.step()
        net.eval()
        with torch.no_grad():
            history.append(objective(net(valid_x), valid_y).item())
    return net, history

baseline, plain_curve = fit(False)
model, curve = fit(True)
plt.plot(plain_curve, label="Plain")
plt.plot(curve, label="CBAM")
plt.ylabel("Validation loss")
plt.xlabel("Epoch index")
plt.legend()
plt.show()

@torch.no_grad()
def metrics(net, x, y, threshold=.5):
    pred = (net(x).sigmoid() >= threshold).float()
    overlap = (pred*y).sum((1, 2, 3))
    union = ((pred + y) > 0).sum((1, 2, 3))
    iou = torch.where(union > 0, overlap / union.clamp_min(1), torch.ones_like(overlap))
    return soft_dice(pred, y).mean().item(), iou.mean().item()

for name, net in [("Plain", baseline), ("CBAM", model)]:
    print(name, "mean test Dice and IoU at 0.5", metrics(net, test_x, test_y))
with torch.no_grad():
    out, channels, gates = model(test_x[:1], inspect=True)
    fig, axes = plt.subplots(1, 4, figsize=(11,3))
    for ax, t, title in zip(axes, [test_x, gates, out.sigmoid(), test_y],
                            ["Input", "Spatial gate", "Probability", "Target"]):
        ax.imshow(t[0,0], vmin=0, vmax=1)
        ax.set_title(title)
    plt.show()
    print("Channel weights", channels[0].tolist())
# For new images use the same preprocessing and run model.eval() with torch.no_grad().
# To save the trained parameters, run torch.save(model.state_dict(), "tiny_cbam.pt")`,
  ],
}
export const sceneTable = [
  'split,seed',
  ...Array.from(
    { length: 256 },
    (_, i) => (i < 192 ? 'train' : i < 224 ? 'validation' : 'test') + ',' + (100 + i),
  ),
].join('\n')
export const realDataset = `from pathlib import Path
from PIL import Image

def read_pairs(root, split, size=128):
    # One-channel, binary PNG masks. Split by recording session before cropping.
    assert size > 0 and size % 2 == 0
    folder = Path(root) / split
    images = {p.stem: p for p in (folder/"images").glob("*.png")}
    masks = {p.stem: p for p in (folder/"masks").glob("*.png")}
    if not images or images.keys() != masks.keys():
        raise ValueError("Every image needs a same-name mask in " + str(folder))
    xs, ys = [], []
    for key in sorted(images):
        with Image.open(images[key]) as source, Image.open(masks[key]) as mask:
            if source.size != mask.size:
                raise ValueError("Spatial mismatch for " + key)
            labels = np.asarray(mask)
            if labels.ndim != 2 or not (set(np.unique(labels)) <= {0, 1}
                                        or set(np.unique(labels)) <= {0, 255}):
                raise ValueError("Expected 0/1 or 0/255 binary mask for " + key)
            # For non-square scenes prefer aspect-preserving padding or paired crops.
            x = source.convert("L").resize((size, size), Image.Resampling.BILINEAR)
            y = mask.resize((size, size), Image.Resampling.NEAREST)
            xs.append(np.asarray(x, dtype=np.float32) / 255)
            ys.append((np.asarray(y) > 0).astype(np.float32))
    return torch.from_numpy(np.stack(xs))[:, None], torch.from_numpy(np.stack(ys))[:, None]

# Exercise the adapter with a temporary pair before supplying your dataset.
from tempfile import TemporaryDirectory
with TemporaryDirectory() as root:
    for name, tensor in [("images", train_x), ("masks", train_y)]:
        folder = Path(root) / "train" / name
        folder.mkdir(parents=True)
        Image.fromarray((255*tensor[0,0].numpy()).round().astype("uint8")).save(folder/"part.png")
    x, y = read_pairs(root, "train", size=32)
    torch.testing.assert_close(x, train_x[:1])
    torch.testing.assert_close(y, train_y[:1])

def train_on_folder(root, size=128):
    tr_x, tr_y = read_pairs(root, "train", size)
    va_x, va_y = read_pairs(root, "validation", size)
    model, losses = fit(True, train_x=tr_x, train_y=tr_y, valid_x=va_x, valid_y=va_y)
    return model, losses

# real_model, losses = train_on_folder("parts")
# Freeze all choices before evaluating the test folder.
# print(metrics(real_model, *read_pairs("parts", "test")))
# torch.save(real_model.state_dict(), "parts-cbam.pt")`
