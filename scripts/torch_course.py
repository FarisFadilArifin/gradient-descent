"""Build the standalone lessons, run each cell, and record the CPU reference runs."""
import contextlib
import io
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
LESSONS = {}

SETUP = """import copy
import math
import torch
from torch import nn
from torch.nn import functional as F
from torch.utils.data import DataLoader, TensorDataset
import matplotlib.pyplot as plt

torch.set_num_threads(1)
torch.manual_seed(17)
print("PyTorch", torch.__version__)
"""

DIGITS = """
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split

images, labels = load_digits(return_X_y=True)
# Intensities have a known scale of 0 to 16.
X = torch.tensor(images, dtype=torch.float32) / 16
Y = torch.tensor(labels, dtype=torch.long)
ids = list(range(len(X)))
dev, test = train_test_split(ids, test_size=0.2, stratify=labels, random_state=17)
train, valid = train_test_split(dev, test_size=0.2, stratify=labels[dev], random_state=17)
"""

SPLIT = """
def subset(ids):
    return X[ids], Y[ids]

train_x, train_y = subset(train)
val_x, val_y = subset(valid)
test_x, test_y = subset(test)
print("Rows in each split", len(train_x), len(val_x), len(test_x))
assert not (set(train) & set(valid) or set(train) & set(test) or set(test) & set(valid))
assert torch.isfinite(train_x).all()
batch_size = min(64, len(train_x))
xb, yb = train_x[:batch_size], train_y[:batch_size]
print("Example batch", xb.shape, yb.shape)
"""

CLASSIFY = """def objective(output, target):
    # Cross-entropy expects raw scores and integer class IDs.
    return F.cross_entropy(output, target)

def display(output):
    return output.softmax(dim=-1)
"""
ACCURACY = """predicted = display(result).argmax(-1)
score = (predicted == test_y).float().mean().item()
majority = train_y.mode().values
baseline = (test_y == majority).float().mean().item()
print("Predicted", predicted[:8].tolist(), "Actual", test_y[:8].tolist())"""

REGRESS = """def objective(output, target):
    return F.mse_loss(output, target)

def display(output):
    return output
"""
DENSE = """class Model(nn.Module):
    def __init__(self):
        super().__init__()
        self.hidden = nn.Linear(64, 48)
        self.head = nn.Linear(48, 10)

    def forward(self, x):
        hidden = F.relu(self.hidden(x))
        return self.head(hidden)
"""
FORWARD = """
initial = Model()
starting_weights = copy.deepcopy(initial.state_dict())
print(initial)
print("Trainable parameters", sum(p.numel() for p in initial.parameters()))
output = initial(xb)
loss = objective(output, yb)
assert loss.ndim == 0 and torch.isfinite(loss)
print("Output shape", output.shape, "First loss", loss.item())
print("First example", display(output).detach()[0].flatten()[:10])
"""

UPDATE = """
# Inspect one parameter before and after an optimization step.
optimizer = make_optimizer(initial)
optimizer.zero_grad(set_to_none=True)
loss.backward()
name, parameter = next(initial.named_parameters())
# Trace an informative coordinate instead of an inactive input.
index = parameter.grad.abs().argmax().item()
before = parameter.detach().flatten()[index].item()
gradient = parameter.grad.flatten()[index].item()
norm = sum(p.grad.square().sum() for p in initial.parameters()).sqrt().item()
optimizer.step()
after = parameter.detach().flatten()[index].item()
print(name, index, "gradient", gradient)
print("Before", before, "After", after, "Gradient norm", norm)
assert math.isfinite(norm) and before != after
"""
FIT = """
# Restart so the inspected example does not get an extra update.
def fit(model, opt, epochs):
    torch.manual_seed(23)
    loader = DataLoader(TensorDataset(train_x, train_y),
                        batch_size=batch_size, shuffle=True,
                        generator=torch.Generator().manual_seed(42))
    history = []
    best_loss = float("inf")
    for epoch in range(epochs):
        model.train()
        total = 0.0
        for features, target in loader:
            opt.zero_grad(set_to_none=True)
            batch_loss = objective(model(features), target)
            batch_loss.backward()
            opt.step()
            total += batch_loss.item() * len(features)
        model.eval()
        with torch.no_grad():
            valid_loss = objective(model(val_x), val_y).item()
        history.append([total / len(train_x), valid_loss])
        if valid_loss < best_loss:
            best_loss = valid_loss
            best_weights = copy.deepcopy(model.state_dict())
            best_epoch = epoch + 1
    model.load_state_dict(best_weights)
    print("Selected epoch", best_epoch, "validation loss", best_loss)
    return history, best_epoch

model = Model()
model.load_state_dict(starting_weights)
history, best_epoch = fit(model, make_optimizer(model), epochs)
"""
PLOT = """
plt.figure(figsize=(7, 3))
plt.plot(range(1, epochs + 1), [a for a, b in history], label="Training")
plt.plot(range(1, epochs + 1), [b for a, b in history], label="Validation")
if comparison:
    plt.plot(range(1, epochs + 1), [b for a, b in comparison], label=alternative)
plt.axvline(best_epoch, linestyle=":", color="gray")
plt.xlabel("Epoch")
plt.ylabel("Objective")
plt.legend()
plt.tight_layout()
plt.show()
"""
TEST = """# Save and reload the selected weights in memory.
from io import BytesIO
checkpoint = BytesIO()
torch.save(model.state_dict(), checkpoint)
checkpoint.seek(0)
restored = Model()
restored.load_state_dict(torch.load(checkpoint, weights_only=True))
restored.eval()
torch.manual_seed(91)
with torch.no_grad():
    result = restored(test_x)
"""
END = """
print("Held-out", metric, round(score, 5))
print(reference_name, round(baseline, 5))
assert math.isfinite(score) and math.isfinite(baseline)
"""
def add(slug, title, source, data, model, path, notes, challenge,
        objective=CLASSIFY, evaluate=ACCURACY, metric="Accuracy", reference="Majority class",
        optimizer="torch.optim.Adam(model.parameters(), lr=0.01)", epochs=15,
        compare="", verify="", extra="", higher=True):
    assert len(notes) == 6 and len(path)==4
    steps = [
        SETUP + data + SPLIT,
        model,
        objective + FORWARD,
        'def make_optimizer(model):\n    return ' + optimizer + '\n' + UPDATE + verify,
        f'epochs = {epochs}\n' + FIT + 'comparison = []\nalternative = ""\n' + compare + PLOT,
        TEST + evaluate + '\nmetric = ' + repr(metric) + '\nreference_name = ' + repr(reference) + END + extra
    ]
    LESSONS[slug] = dict(title=title, source=source, path=path, notes=notes, challenge=challenge,
                         code=[s.strip() for s in steps], higher=higher)

REAL = "Measured · scikit-learn handwritten digits"
M_PATH = ["64 pixels", "48 units", "ReLU", "10 scores"]
add("neural-networks", "Read a handwritten postcode digit", REAL, DIGITS, DENSE, M_PATH, [
"Each scan is an 8 × 8 image. Flatten its 64 intensities into one row. Reserve a test set first, then split the remaining rows for validation. Stratification keeps the class mix similar. These splits are by image, so they do not prove performance on unseen writers.",
"Start from random weights. The hidden layer learns 48 combinations of pixels. Each unit has 64 weights and one bias. ReLU keeps positive responses. A second affine layer converts 48 features into ten class scores. Count (64 + 1) × 48 + (48 + 1) × 10 parameters.",
"Run the first batch through forward. Each row returns ten unrestricted logits. Cross-entropy uses the negative log probability assigned to the true digit, averaged over the batch. Apply softmax only for inspection. Passing probabilities into cross-entropy would normalize twice.",
"Clear old gradients, differentiate the scalar loss, then update weights with Adam. A gradient says how the loss changes locally. Adam also uses moving averages, so the weight change is not simply the gradient times the learning rate.",
"Shuffle only the training partition. Accumulate loss weighted by batch size so the last partial batch counts correctly. Validation uses the frozen network. Save a copy of the lowest-loss weights before the next epoch overwrites them.",
"Restore the chosen weights and compare top-one accuracy to always guessing the most common training class. Inspect the wrong digits. A postcode reader also needs a way to route uncertain scans to a person."
], "Replace 48 hidden units with 12. Predict the new parameter count first. Compare validation loss across three seeds and report which digit pairs are confused.",extra="""
wrong = (predicted != test_y).nonzero().flatten()
if len(wrong):
    i = wrong[0].item()
    plt.imshow(test_x[i].reshape(8, 8), cmap="gray")
    plt.title(f"Predicted {predicted[i].item()}, actual {test_y[i].item()}")
    plt.show()
""")
add("activations","Choose a nonlinearity for digit recognition",REAL,DIGITS,
    DENSE.replace("self.head =", "self.activation = nn.ReLU()\n        self.head =").replace("F.relu", "self.activation"),
    M_PATH,[
"Fix the digit split, feature scale and minibatch size. The experiment changes a single modeling choice. Separate random data splits could hide the effect of an activation.",
"Build two affine layers with a configurable activation. Without the bend, composing affine maps gives another affine map. ReLU creates a different linear region for each pattern of active units.",
"Inspect the hidden coordinates as well as output probabilities. A zero hidden response can be normal. A unit that never fires across the dataset receives no learning signal through its ReLU branch.",
"Differentiate through the positive and negative halves. ReLU passes a gradient of one on positive inputs and zero on negative inputs. Tanh has derivative 1 − tanh²(x), which shrinks for large absolute inputs.",
"Train a second copy with tanh using identical initial weights and batch order. Compare validation loss, keeping the ReLU run as the predefined primary model. Faster early improvement and better final loss are distinct questions.",
"Use the test split for the ReLU model. If you want to choose between architectures, decide from validation before viewing test results. Repeat the comparison across seeds to check whether the ranking is stable."
], "Replace tanh with LeakyReLU(0.1). Measure the fraction of hidden units that never fire on training inputs before and after fitting.",
verify="""
with torch.no_grad():
    positive = initial.hidden(xb) > 0
    print("Active fraction", positive.float().mean().item())
""",compare="""
other = Model()
other.load_state_dict(starting_weights)
other.activation = nn.Tanh()
alternative = "Tanh validation"
comparison, _ = fit(other, make_optimizer(other), epochs)
""")
add("backpropagation","Check a classifier gradient by hand",REAL,DIGITS,DENSE,M_PATH,[
"Use labeled digits so we can check one gradient against the exact cross-entropy derivative. The label vector contains class IDs. The manual calculation will convert it to one-hot rows.",
"Separate hidden activations H from the output weight matrix W. PyTorch stores W with one row per class, so the batch of logits is H times W transposed plus a bias.",
"The derivative of mean cross-entropy with respect to the logits is (probabilities − one-hot targets) divided by batch size. Each true class has a negative derivative unless its probability is already one.",
"Compute the head gradient manually using the saved initial weights. Multiply the transposed logit derivative by H. Compare every entry to autograd. The gradient remains attached after the optimizer step until it is cleared.",
"Repeat using plain stochastic gradient descent. For this optimizer without momentum, a parameter must move by exactly minus the learning rate times its gradient, up to rounding. Check this before training for many epochs.",
"Measure classification accuracy after restoring the lowest validation loss. Correct gradients establish that this implementation differentiates the intended expression. A held-out metric answers a separate question about generalization."
], "Derive the bias gradient by summing over the batch. Then compute the first layer gradient using the ReLU mask. Compare both with torch.testing.assert_close.",
optimizer="torch.optim.SGD(model.parameters(), lr=0.2)",epochs=22,verify="""
with torch.no_grad():
    old = starting_weights
    H = F.relu(F.linear(xb, old["hidden.weight"], old["hidden.bias"]))
    dz = (output.softmax(-1) - F.one_hot(yb, 10)) / len(yb)
    manual = dz.T @ H
    torch.testing.assert_close(manual, initial.head.weight.grad)
    assert abs(after - (before - 0.2 * gradient)) < 1e-6
    print("Largest difference", (manual - initial.head.weight.grad).abs().max().item())
""")
add("optimizers","Compare Adam and momentum SGD",REAL,DIGITS,DENSE,M_PATH,[
"Choose a fixed compute budget measured in epochs on the same training set. Hold initialization and minibatch order constant so the two update rules see comparable gradients.",
"Use the same two-layer recognizer for both runs. Create fresh optimizers for fresh parameter objects. An optimizer tied to the first model will never update the second model.",
"Cross-entropy supplies a common training signal. A single loss value cannot distinguish two optimizers before either has moved the weights.",
"Adam tracks a moving gradient and its squared magnitude for every coordinate. Its first step can have similar size across very different gradients. Inspect the optimizer state after this first update.",
"Momentum SGD accumulates a velocity and takes a scaled step. Compare its validation curve with Adam. The rates here are illustrative. A fairer benchmark gives each optimizer the same tuning budget.",
"The recorded test result belongs to Adam. Compare both methods on validation over multiple seeds. Include elapsed time and memory as well as the minimum loss when deciding what to deploy."
], "Run a small learning-rate sweep for each optimizer. Freeze one configuration using validation, then evaluate it once on a fresh holdout.",
verify="""
state = optimizer.state[parameter]
print("First moment", state["exp_avg"].flatten()[index].item())
print("Second moment", state["exp_avg_sq"].flatten()[index].item())
""",compare="""
other = Model()
other.load_state_dict(starting_weights)
alternative = "Momentum SGD validation"
sgd = torch.optim.SGD(other.parameters(), lr=0.08, momentum=0.9)
comparison, _ = fit(other, sgd, epochs)
""")
add("convolution","Detect strokes with a hand-built convolution",REAL,DIGITS+"\nX = X.reshape(-1, 1, 8, 8)\n",
"""class Model(nn.Module):
    def __init__(self):
        super().__init__()
        self.filters = nn.Parameter(torch.randn(8, 9) * 0.2)
        self.bias = nn.Parameter(torch.zeros(8))
        self.head = nn.Linear(8 * 4 * 4, 10)

    def forward(self, x):
        patches = F.unfold(x, kernel_size=3, padding=1)
        maps = self.filters @ patches + self.bias[:, None]
        maps = F.relu(maps.reshape(-1, 8, 8, 8))
        pooled = F.max_pool2d(maps, 2)
        return self.head(pooled.flatten(1))
""",["1 × 8 × 8","9 × 64","8 × 4 × 4","10 scores"],[
"Keep channel and spatial axes. A batch of grayscale digits has shape B × 1 × 8 × 8. A single padded border lets a three-by-three kernel produce eight positions along each axis.",
"Unfold extracts 64 overlapping neighborhoods of nine numbers each. Multiplying an 8 × 9 filter matrix by every neighborhood implements eight shared filters. Each filter also has one learned bias.",
"After ReLU, a two-by-two max pool keeps the strongest response per region. Eight maps of size four by four become 128 features. The head returns one logit per digit.",
"Overlapping patches contribute to the same kernel gradient. Autograd sums these contributions. Compare the explicit multiplication to PyTorch’s optimized convolution on the same weights and input.",
"Learn both the filters and the head together. If loss stagnates, inspect whether all filter outputs are negative before ReLU. Verify the tensor order and compare one feature map against the reference operation.",
"The final score evaluates centered handwriting. Try translating a digit by one column and inspecting the prediction. Pooling can reduce sensitivity to location without guaranteeing translation invariance."
], "Replace max pooling with mean pooling and measure how the confusion matrix changes. Visualize what the eight kernels learned.",
verify="""
with torch.no_grad():
    raw = initial.filters @ F.unfold(xb, 3, padding=1) + initial.bias[:, None]
    ref = F.conv2d(xb, initial.filters.view(8, 1, 3, 3), initial.bias, padding=1)
    torch.testing.assert_close(raw, ref.flatten(2))
""",extra="""
fig, axes = plt.subplots(2, 4, figsize=(7, 4))
for ax, kernel in zip(axes.flat, restored.filters.detach()):
    ax.imshow(kernel.view(3, 3), cmap="coolwarm")
    ax.axis("off")
plt.show()
""")
TEXT = """
# Small, authored catalog. Each phrase has an intended shelf.
groups = [
    ["ocean animals", "coral reefs", "ocean reefs", "marine animals",
     "marine reefs", "coral animals", "marine ocean", "coral ocean"],
    ["bread baking", "yeast dough", "bread dough", "home baking",
     "home bread", "yeast baking", "home dough", "yeast bread"],
    ["space travel", "moon rockets", "moon travel", "space rockets",
     "lunar travel", "lunar rockets", "lunar moon", "moon space"],
    ["guitar chords", "jazz melody", "jazz chords", "guitar melody",
     "learn chords", "learn guitar", "learn melody", "jazz guitar"],
]
queries = [q for row in groups for q in row]
train = [i for i in range(len(queries)) if i % 8 < 6]
valid = [i for i in range(len(queries)) if i % 8 == 6]
test = [i for i in range(len(queries)) if i % 8 == 7]
tokens = sorted({w for i in train for w in queries[i].split()})
lookup = {w:i for i,w in enumerate(tokens)}
X = torch.tensor([[lookup[w] for w in q.split()] for q in queries])
Y = torch.arange(4).repeat_interleave(8)
"""
add("word-vectors", "Route a bookstore search to a shelf", "Authored · 32 two-word searches",TEXT,
"""class Model(nn.Module):
    def __init__(self):
        super().__init__()
        self.words = nn.Embedding(len(tokens), 8)
        self.shelves = nn.Parameter(torch.randn(4, 8) * 0.1)

    def forward(self, ids):
        query = self.words(ids).mean(dim=1)
        return query @ self.shelves.T
""",["2 word IDs","2 × 8","Mean · 8","4 shelves"],[
"Start with four shelves and eight phrases per shelf. Reserve two different combinations per group for validation and test. Learn the vocabulary only from training queries. This tiny exercise tests recombination of familiar words.",
"Word IDs index an embedding table. Average the two word vectors and score all four shelf vectors by a dot product. Changing the word order cannot affect this encoder. The 8-dimensional coordinates start random.",
"Each query produces four logits. Cross-entropy pushes the intended shelf above the three competitors. The score derivative for the target is its softmax probability minus one.",
"Only the word rows selected in this batch receive direct embedding gradients. The shelf vectors all compete in the denominator. The code prints the norm for each word row so you can inspect that distinction.",
"Use full-batch Adam on this small catalog. A rapidly falling training loss could simply mean the model memorized phrases. Check whether the held-out combinations improve too.",
"Rank shelves for four unseen combinations. One error changes accuracy by 25 percentage points. For a deployed search engine, introduce an unknown-token strategy and evaluate real queries split by user and time."
],"Add ambiguous queries containing words from two shelves. Compare mean pooling with a weighted average. Inspect the top two scores when the correct shelf is unclear.",
optimizer="torch.optim.Adam(model.parameters(), lr=0.06)",epochs=24,
verify='\nprint("Word gradients", initial.words.weight.grad.norm(dim=1))\n',
extra='\nfor i, pred in zip(test, predicted.tolist()):\n    print(queries[i], "→", groups[pred][0])\n')

AIR = """
# Monthly international airline passengers in thousands, Jan 1949 to Dec 1960.
# Box and Jenkins, AirPassengers, R datasets package.
# https://stat.ethz.ch/R-manual/R-devel/library/datasets/html/AirPassengers.html
series = torch.tensor([
    112,118,132,129,121,135,148,148,136,119,104,118,
    115,126,141,135,125,149,170,170,158,133,114,140,
    145,150,178,163,172,178,199,199,184,162,146,166,
    171,180,193,181,183,218,230,242,209,191,172,194,
    196,196,236,235,229,243,264,272,237,211,180,201,
    204,188,235,227,234,264,302,293,259,229,203,229,
    242,233,267,269,270,315,364,347,312,274,237,278,
    284,277,317,313,318,374,413,405,355,306,271,306,
    315,301,356,348,355,422,465,467,404,347,305,336,
    340,318,362,348,363,435,491,505,404,359,310,337,
    360,342,406,396,420,472,548,559,463,407,362,405,
    417,391,419,461,472,535,622,606,508,461,390,432
], dtype=torch.float32)
# Forecast growth relative to the same month one year earlier.
growth = series[12:].log() - series[:-12].log()
windows = growth.unfold(0, 13, 1)
X, Y = windows[:, :12, None], windows[:, 12, None]
# First target is Jan 1951. Hold out 1959 and 1960.
train, valid, test = list(range(96)), list(range(96,108)), list(range(108,120))
"""
AIR_TEST = """last_year = series[-24:-12]
actual = series[-12:]
forecast = last_year * result[:, 0].exp()
score = (forecast - actual).abs().mean().item()
baseline = (last_year - actual).abs().mean().item()
print("Forecast and actual in thousands", torch.stack([forecast, actual], 1))
plt.plot(actual, label="Actual")
plt.plot(forecast, label="One month ahead")
plt.plot(last_year, label="Seasonal baseline")
plt.legend()
plt.show()"""
RNN = """class Model(nn.Module):
    def __init__(self):
        super().__init__()
        self.cell = nn.Linear(1 + 12, 12)
        self.readout = nn.Linear(12, 1)

    def forward(self, x):
        h = x.new_zeros(len(x), 12)
        for xt in x.unbind(dim=1):
            h = torch.tanh(self.cell(torch.cat([xt, h], dim=1)))
        return self.readout(h)
"""
LSTM = """class Model(nn.Module):
    def __init__(self):
        super().__init__()
        self.gates = nn.Linear(1 + 12, 4 * 12)
        self.readout = nn.Linear(12, 1)

    def forward(self, x):
        h = x.new_zeros(len(x), 12)
        c = torch.zeros_like(h)
        for xt in x.unbind(dim=1):
            joint = torch.cat([xt, h], dim=1)
            raw = self.gates(joint)
            i, f, g, o = raw.chunk(4, dim=1)
            c = f.sigmoid() * c + i.sigmoid() * g.tanh()
            h = o.sigmoid() * c.tanh()
        return self.readout(h)
"""
for gated in [False, True]:
    add("lstm" if gated else "recurrent",
    "Forecast passenger demand with memory gates" if gated else "Forecast next month’s passenger demand",
    "Measured · AirPassengers, 1949–1960",AIR,LSTM if gated else RNN,
    ["12 months","4 gates" if gated else "Tanh cell","12 states","1 forecast"],[
    "Make one-step forecasts using the last twelve observed year-over-year log changes. Hold out 1959 for validation and 1960 for testing. A February forecast may use observed January demand. A full year forecast made in December could not.",
    "Implement the gates directly. Concatenate the current scalar and 12 previous hidden units. Split 48 outputs into input, forget, candidate and output vectors. The memory cell has a separate additive path." if gated else "Construct the recurrence without nn.RNN. At each month concatenate one new reading and twelve previous hidden coordinates. Reuse the same matrix and apply tanh. A linear readout maps the last state to one log growth estimate.",
    "Predict a single log ratio per window. Squared error in log space penalizes relative misses. To return to passenger counts, exponentiate predicted growth and multiply by the same month’s actual count one year earlier.",
    "The direct cell-state path carries products of forget gates. Repeated small forget values can erase older information. Inspect the gradient norm of the shared gate weights." if gated else "Each use of the same cell contributes to its weight gradient. Autograd unfolds the twelve steps through time. If norms explode, try clip_grad_norm_ after backward and before the step.",
    "Shuffle whole windows while keeping the twelve months inside each window in order. Initialize the state anew for each window. Select the epoch with lowest validation loss. Overlapping windows are correlated, so the sample count overstates independent evidence.",
    "Compare mean absolute error in thousands of passengers against repeating last year’s count. Inspect the summer peak and the winter trough. These twelve forecasts are a historical exercise with very limited evidence about future routes."
    ],"Compare the two recurrent notebooks with the same window length, dates and seeds. Report how many parameters the gates add and whether the seasonal baseline wins.",
    objective=REGRESS,evaluate=AIR_TEST,metric="MAE · thousands",reference="Same month last year",higher=False,epochs=30)

AUDIO = """
# Simulated machines. Each has its own hum frequency and noise floor.
time = torch.arange(128) / 1024
machines = torch.arange(24).repeat_interleave(24)
Y = torch.randint(0, 2, (len(machines),))
hum = torch.sin(2 * math.pi * (45 + machines[:, None]) * time)
phase = torch.rand(len(machines), 1) * 2 * math.pi
fault = torch.sin(2 * math.pi * 240 * time + phase)
noise = torch.randn_like(hum) * (0.12 + machines[:, None] / 300)
X = (hum + 0.32 * Y[:, None] * fault + noise)[:, None, :]
train = (machines < 16).nonzero().flatten().tolist()
valid = ((machines >= 16) & (machines < 20)).nonzero().flatten().tolist()
test = (machines >= 20).nonzero().flatten().tolist()
"""
add("audio-convolution","Listen for a motor fault","Simulated · 24 machines at 1,024 Hz",AUDIO,
"""class Model(nn.Module):
    def __init__(self):
        super().__init__()
        self.filters = nn.Conv1d(1, 12, kernel_size=9)
        self.mix = nn.Conv1d(12, 8, kernel_size=5)
        self.head = nn.Linear(8, 2)

    def forward(self, x):
        features = self.filters(x).relu()
        evidence = self.mix(features).relu()
        return self.head(evidence.mean(dim=-1))
""",["128 samples","12 filters","8 channels","2 scores"],[
"Generate a motor hum with background noise. Faulty clips contain a weak 240 Hz tone with varying phase. Hold out entire machines to test whether the network generalizes across different hum frequencies.",
"Convolve along time instead of space. A nine-tap filter produces 120 valid positions. A second layer mixes twelve incoming channels over five positions. The receptive field now spans thirteen input samples.",
"Average the eight learned time traces into eight numbers per clip. The head sees how much evidence appeared, losing the exact moment it occurred. A timestamping task would need an output at each frame.",
"Backpropagation accumulates the contribution of a shared filter over all the time positions where it was applied. Inspect the first filter update and compare it with the noise level in the input.",
"Use validation machines to select an epoch. A near-perfect result may simply mean the generated tone is easy to distinguish. Vary frequency, phase, duration and background noise separately.",
"Evaluate only on unseen simulated machines. Before a field trial, collect normal and faulty recordings on real equipment and report false alarms per operating hour across recording sessions."
],"Make faults brief by multiplying the tone by a short window. Compare mean pooling with max pooling. Keep the machine-level split.",epochs=18)
RECON = """reconstruction = display(result)
score = F.mse_loss(reconstruction, test_y).item()
mean_image = train_y.mean(0).expand_as(test_y)
baseline = F.mse_loss(mean_image, test_y).item()
fig, axes = plt.subplots(2, 6, figsize=(9, 3))
for row, images in enumerate([test_y, reconstruction]):
    for ax, image in zip(axes[row], images):
        ax.imshow(image.reshape(8, 8), cmap="gray", vmin=0, vmax=1)
        ax.axis("off")
plt.show()"""
add("autoencoders","Restore noisy handwriting",REAL+" + simulated noise",DIGITS+"""
Y = X.clone()
X = (X + 0.28 * torch.randn_like(X)).clamp(0, 1)
""","""class Model(nn.Module):
    def __init__(self):
        super().__init__()
        self.encode = nn.Sequential(nn.Linear(64, 40), nn.ReLU(), nn.Linear(40, 12))
        self.decode = nn.Sequential(nn.Linear(12, 40), nn.ReLU(),
                                    nn.Linear(40, 64), nn.Sigmoid())

    def forward(self, x):
        return self.decode(self.encode(x))
""",["64 noisy","40 units","12 codes","64 clean"],[
"Keep a clean target for every scan and add fixed Gaussian noise to a separate input. The digit label plays no role in reconstruction. A noisy copy must stay in the same split as its original.",
"The encoder compresses 64 intensities to twelve coordinates. The decoder restores 64 bounded outputs. A bottleneck forces the network to share structure across examples.",
"Predict a full image rather than a class. Each output coordinate corresponds to the same pixel in the clean target. Mean squared error weights each pixel equally, including background.",
"Each reconstructed pixel sends a gradient through the decoder into the shared code. The encoder must learn features that help reconstruct multiple pixels at once.",
"Select the lowest validation reconstruction error. Here each noisy image stays fixed. To train a more robust restorer, resample corruption during training while keeping validation corruption fixed.",
"Compare held-out pixel error with the training mean image and the unchanged noisy input. Inspect the plotted reconstructions. A lower average can still hide lost thin strokes."
],"Try bottlenecks of 2, 12 and 32. Report errors on validation and inspect ambiguous digits. Explain which details disappear first.",objective=REGRESS,evaluate=RECON,metric="Pixel MSE",reference="Training mean image",higher=False,epochs=24,extra='\nprint("Unchanged noisy input", F.mse_loss(test_x, test_y).item())\n')

add("variational","Generate handwriting from a latent distribution",REAL,DIGITS+"\nY = X.clone()\n",
"""class Model(nn.Module):
    def __init__(self):
        super().__init__()
        self.encoder = nn.Sequential(nn.Linear(64, 64), nn.ReLU(), nn.Linear(64, 16))
        self.decoder = nn.Sequential(nn.Linear(8, 64), nn.ReLU(), nn.Linear(64, 64))

    def forward(self, x):
        mu, logvar = self.encoder(x).chunk(2, dim=1)
        z = mu
        if self.training:
            z = mu + (0.5 * logvar).exp() * torch.randn_like(mu)
        return torch.cat([self.decoder(z), mu, logvar], dim=1)
""",["64 pixels","μ and log σ²","8 latent","64 logits"],[
"Scale images to the unit interval. The model learns without digit labels. Unlike an ordinary autoencoder, we want to sample plausible codes even when there is no input image.",
"Predict eight means and eight log variances. Multiplying the latter by one half before exponentiating gives positive standard deviations. Reparameterization lets gradients travel through both quantities.",
"Separate decoder logits, means and log variances. Sum a binary cross-entropy reconstruction term over pixels and a Gaussian KL penalty over latent coordinates. Average the total over examples. Grayscale values are used as soft targets.",
"The reconstruction term encourages meaningful detail. The KL term encourages posterior distributions close to the unit normal. If all codes become identical, inspect the two contributions separately.",
"Sample codes during training. For repeatable validation decode the mean and keep the same KL term. This is a deterministic selection proxy, not a Monte Carlo estimate of the evidence bound.",
"Measure held-out mean-code reconstruction. Then sample independent codes from a unit Gaussian and decode them. Reconstruction MSE alone cannot establish the quality or diversity of generated samples."
],"Change the KL multiplier to 0.1 and 4. Plot reconstruction and KL separately. Compare samples from the prior with reconstructions.",
objective="""def objective(output, target):
    logits, mu, lv = output.split([64, 8, 8], dim=1)
    recon = F.binary_cross_entropy_with_logits(logits, target, reduction="none")
    kl = 0.5 * (mu.square() + lv.exp() - 1 - lv)
    return (recon.sum(1) + kl.sum(1)).mean()

def display(output):
    return output[:, :64].sigmoid()
""",evaluate=RECON,metric="Pixel MSE",reference="Training mean image",higher=False,epochs=30,
extra="""
with torch.no_grad():
    generated = restored.decoder(torch.randn(8, 8)).sigmoid()
fig, axes = plt.subplots(1, 8, figsize=(10, 2))
for ax, sample in zip(axes, generated):
    ax.imshow(sample.reshape(8, 8), cmap="gray")
    ax.axis("off")
plt.show()
""")

add("diffusion","Train a time-conditioned noise predictor",REAL+" + simulated noise",DIGITS+"""
steps = 40
beta = torch.linspace(0.01, 0.25, steps)
alpha = 1 - beta
abar = alpha.cumprod(0)
clean = 2 * X - 1

def corrupt(x):
    t = torch.randint(steps, (len(x),))
    a = abar[t, None]
    noise = torch.randn_like(x)
    xt = a.sqrt() * x + (1 - a).sqrt() * noise
    return torch.cat([xt, t[:, None] / (steps - 1)], 1), noise

# Fixed validation and test draws. Training is resampled in forward.
X, Y = corrupt(clean)
X[train, :64] = clean[train]
Y[train] = 0
""","""class Model(nn.Module):
    def __init__(self):
        super().__init__()
        self.net = nn.Sequential(nn.Linear(65, 128), nn.SiLU(),
                                 nn.Linear(128, 128), nn.SiLU(), nn.Linear(128, 64))

    def forward(self, x):
        if self.training:
            noisy, noise = corrupt(x[:, :64])
            # Keep the fresh target paired with this prediction.
            return torch.cat([self.net(noisy), noise], dim=1)
        return self.net(x)
""",["64 pixels","Noise + t","128 units","64 errors"],[
"Center intensities around zero and define forty noise levels. Cumulative alpha gives the retained signal power. Training rows store clean images, while validation and test rows hold a fixed noisy image and timestep.",
"Choose a fresh timestep and fresh Gaussian noise for each training image. Append a normalized timestep to the 64 noisy coordinates. The network must know whether it sees a light perturbation or almost pure noise.",
"The training forward pass packs 64 noise predictions beside 64 sampled targets. The objective unpacks them. In evaluation mode it reads the fixed target from the dataset. The clean image is never a predictor input during denoising.",
"The gradient comes from squared noise prediction error. No gradients are needed for the random targets. Small prediction errors at high noise can create large clean reconstruction errors.",
"Monitor loss on fixed validation draws so changes across epochs reflect the network. Inspect error by timestep. A single average can hide a failure to denoise nearly clean inputs.",
"Compare against predicting zero noise. Then run the reverse schedule from Gaussian noise through all forty steps. The network is small and samples may be blurry. Denoising MSE is a different measure from perceptual quality."
],"Compare uniform timestep sampling with more weight on nearly clean examples. Report noise error in four time bins and inspect generated samples.",
objective="""def objective(output, target):
    if output.size(1) == 128:
        output, target = output.chunk(2, 1)
    return F.mse_loss(output, target)

def display(output):
    return output[:, :64]
""",evaluate="""score = F.mse_loss(result, test_y).item()
baseline = test_y.square().mean().item()
# DDPM reverse mean and posterior variance.
with torch.no_grad():
    x = torch.randn(8, 64)
    for t in reversed(range(steps)):
        time = torch.full((len(x), 1), t / (steps - 1))
        eps = restored(torch.cat([x, time], 1))
        x = (x - beta[t] * eps / (1 - abar[t]).sqrt()) / alpha[t].sqrt()
        if t > 0:
            variance = beta[t] * (1 - abar[t-1]) / (1 - abar[t])
            x = x + variance.sqrt() * torch.randn_like(x)
fig, axes = plt.subplots(1, 8, figsize=(10, 2))
for ax, image in zip(axes, x):
    ax.imshow(image.view(8, 8), cmap="gray", vmin=-1, vmax=1)
    ax.axis("off")
plt.show()""",epochs=36,metric="Noise MSE",reference="Zero noise",higher=False,optimizer="torch.optim.Adam(model.parameters(), lr=0.002)")
add("graph-networks","Predict load across a transit network","Simulated · six connected stations",
"""
# One row is a snapshot of all six stations on a ring.
adj = torch.zeros(6, 6)
for station in range(6):
    adj[station, [(station-1) % 6, (station+1) % 6]] = 1
neighbors = adj / adj.sum(1, keepdim=True)
X = torch.rand(600, 6, 1)
incoming = neighbors @ X
Y = 0.35 * X + 0.65 * incoming + 0.03 * torch.randn_like(X)
train, valid, test = list(range(400)), list(range(400,500)), list(range(500,600))
""","""class Model(nn.Module):
    def __init__(self):
        super().__init__()
        self.register_buffer("adjacency", neighbors)
        self.update = nn.Sequential(nn.Linear(2, 12), nn.ReLU(), nn.Linear(12, 1))

    def forward(self, x):
        messages = self.adjacency @ x
        combined = torch.cat([x, messages], dim=-1)
        return self.update(combined)
""",["6 stations","Mean of 2","2 features","6 forecasts"],[
"Build a six-station graph. A row of the adjacency matrix tells a station whose signals to read. Divide by its degree to take a mean. The synthetic next load combines local demand with incoming traffic.",
"Multiply the graph by each batch of node features. Concatenate messages with each station’s current load. One small network is shared across all stations. register_buffer saves the adjacency alongside weights without optimizing it.",
"Output one scalar per station. Average squared errors across all snapshots and nodes. The same station can appear in several snapshots because we are predicting new loads on a known network.",
"All six stations contribute to the same two-layer update function. Gradients flow through the matrix product. Verify that the adjacency has no trainable parameters.",
"Fit on independent snapshots. For a real route map, use chronological splits and construct edges only from transport information known at forecast time. A second message layer would introduce two-hop context.",
"Compare against predicting each station keeps its current load. The simulator explicitly rewards reading neighbors. A real comparison should include a local model with the same historical inputs."
],"Remove the neighbor feature by setting messages to zeros. Measure the change in validation loss. Add a disconnected station and define a safe degree normalization.",
objective=REGRESS,evaluate="""score = F.mse_loss(result, test_y).item()
baseline = F.mse_loss(test_x, test_y).item()
print("Predicted and actual", torch.cat([result[0], test_y[0]], dim=1))""",metric="Load MSE",reference="Keep current load",higher=False,epochs=25,verify='\nassert not initial.adjacency.requires_grad\n')

add("contrastive","Retrieve similar handwriting without training labels",REAL+" + two noisy views",DIGITS+"""
# Each pair shares a source image. The class label is used only for evaluation.
X = torch.stack([(X + 0.12 * torch.randn_like(X)).clamp(0, 1) for _ in range(2)], dim=1)
""","""class Model(nn.Module):
    def __init__(self):
        super().__init__()
        self.net = nn.Sequential(nn.Linear(64, 64), nn.ReLU(), nn.Linear(64, 16))

    def embed(self, images):
        return F.normalize(self.net(images), dim=-1)

    def forward(self, x):
        a, b = self.embed(x[:, 0]), self.embed(x[:, 1])
        return a @ b.T / 0.15
""",["2 views","Shared MLP","16 features","Pair scores"],[
"Make two independently corrupted copies of each digit. A positive pair comes from the same scan. Keep the copies together when splitting. Separate scans of the same digit may become false negatives.",
"Pass both views through the same encoder. Divide each embedding by its length. The dot product between unit features is cosine similarity. Matrix multiplication compares every first view with every second view in the batch.",
"The correct match for row i is column i. The temperature 0.15 sharpens score differences. Use both row and column directions. Neither direction sees the true digit class.",
"Backpropagation pulls a matching pair together relative to its competitors. All embeddings share encoder parameters. Opposing gradients may arise when two distinct scans depict the same digit.",
"Each batch defines a new pool of negatives. Training and validation use different pool sizes, so their loss magnitudes are not directly comparable. Track validation across epochs with a fixed pool.",
"Freeze the encoder and find the nearest training image for each test query. Transfer its digit label. Compare with cosine retrieval on raw intensities. Instance matching can improve while semantic retrieval gets worse."
],"Vary the temperature and noise independently. Freeze the encoder, retrieve the five nearest training images and inspect false negatives for visually similar digits.",
objective="""def objective(output, target):
    identity = torch.arange(len(output))
    return (F.cross_entropy(output, identity) +
            F.cross_entropy(output.T, identity)) / 2

def display(output):
    return output.softmax(1)
""",evaluate="""def nearest(train_features, queries):
    index = (queries @ train_features.T).argmax(1)
    return (train_y[index] == test_y).float().mean().item()

with torch.no_grad():
    score = nearest(restored.embed(train_x[:, 0]), restored.embed(test_x[:, 0]))
    baseline = nearest(F.normalize(train_x[:, 0]), F.normalize(test_x[:, 0]))""",
metric="Retrieval accuracy",reference="Raw pixel cosine",epochs=18)

add("policy-gradient","Teach a robot to choose a route","Simulated · one-step contextual bandit",
"""
# A context describes congestion on two routes.
X = torch.rand(900, 2)
# The simulator knows both costs. The policy observes only the sampled reward.
Y = 1 - X
train, valid, test = list(range(600)), list(range(600,750)), list(range(750,900))
""","""class Model(nn.Module):
    def __init__(self):
        super().__init__()
        self.policy = nn.Sequential(nn.Linear(2, 16), nn.Tanh(), nn.Linear(16, 2))

    def forward(self, x):
        return self.policy(x)
""",["2 loads","16 states","2 logits","1 action"],[
"Simulate a robot choosing one of two routes from current congestion. Each episode ends after one move. A clear route pays one and a fully congested route pays zero. This is the one-step version of policy gradients.",
"The network sees only two congestion inputs. A hidden layer maps them to two action logits. Softmax gives a probability distribution, so even a poor route can be tried early in training.",
"Sample a route and collect only its reward. Subtract a constant baseline of 0.5. Weight the negative log probability by this detached advantage. An above-average outcome should raise that action’s probability.",
"The sample itself is discrete. Gradients pass through the log probability, while the return is held fixed. A single noisy step can be misleading. A batch averages evidence from many independent simulated trips.",
"Training uses a sampled policy loss. Validation computes negative expected reward from both simulated outcomes. These curves have different meanings. Select the lowest validation value, which corresponds to the highest return.",
"Report expected reward for the learned stochastic policy on new routes. Compare with choosing uniformly. The best possible reward here is known from the simulator. Longer tasks require future rewards and state transitions."
],"Add a detour cost to the left route. Compare training with and without the constant baseline over five seeds. Track return variability and action entropy.",
objective="""def objective(output, rewards):
    policy = torch.distributions.Categorical(logits=output)
    if not torch.is_grad_enabled():
        return -(policy.probs * rewards).sum(1).mean()
    action = policy.sample()
    reward = rewards.gather(1, action[:, None]).squeeze(1)
    advantage = (reward - 0.5).detach()
    return -(policy.log_prob(action) * advantage).mean()

def display(output):
    return output.softmax(1)
""", evaluate="""score = (display(result) * test_y).sum(1).mean().item()
baseline = test_y.mean().item()
print("Oracle reward", test_y.max(1).values.mean().item())
print("Action probabilities", display(result[:4]))""",metric="Mean reward",reference="Uniform policy",epochs=20)
