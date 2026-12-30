"""Chronological passenger forecasting and a sample-level causal speech experiment.

Data sources:
* AirPassengers, Box, Jenkins & Reinsel (1994), Time Series Analysis: Forecasting
  and Control, 3rd ed. Monthly counts below match the course's AirPassengers
  workshop. See https://stat.ethz.ch/R-manual/R-devel/library/datasets/html/AirPassengers.html
* Free Spoken Digit Dataset, Zohar Jackson and contributors. 40 original WAV
  recordings provided in time_data.zip, CC BY-SA 4.0. Attribution in the ZIP.
  https://github.com/Jakobovski/free-spoken-digit-dataset
"""

import io
import json
import wave
import zipfile
from functools import lru_cache
from pathlib import Path

import torch
from torch import nn
from torch.nn import functional as F

HERE = Path(__file__).resolve().parent
# Calendar rows, Jan 1949 through Dec 1960, in thousands of passengers.
PASSENGERS = [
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
    417,391,419,461,472,535,622,606,508,461,390,432,
]
LOOKBACK = 8
CUTOFF = 120  # Jan 1959, first test target
MONTHS = [f"{1949 + i // 12}-{i % 12 + 1:02}" for i in range(CUTOFF, len(PASSENGERS))]


def windows(series):
    # Forecast at t uses only t-8 ... t-1 and the known count at t-12.
    # Each test step uses actual past months as they become available.
    counts = torch.tensor(series, dtype=torch.float32)
    growth = (counts[12:] / counts[:-12]).log()
    train = growth[:CUTOFF-12]
    z = (growth - train.mean()) / train.std(unbiased=False)
    x = z.unfold(0, LOOKBACK, 1)[:-1].unsqueeze(2).contiguous()
    y = growth[LOOKBACK:].contiguous()
    split = CUTOFF - 12 - LOOKBACK
    return x[:split], y[:split], x[split:], y[split:]


X, Y, T, H = windows(PASSENGERS)
ACTUAL = torch.tensor(PASSENGERS[CUTOFF:], dtype=torch.float32)
BASELINE = torch.tensor(PASSENGERS[CUTOFF-12:-12], dtype=torch.float32)
torch.testing.assert_close(BASELINE * H.exp(), ACTUAL)


def scalar(x):
    return x.detach().item()


@lru_cache(maxsize=1)
def speech():
    """Each frame is from one utterance. No training clip supplies test frames."""
    train, test = [], []
    with zipfile.ZipFile(HERE / "time_data.zip") as archive:
        for digit in range(10):
            for take in (0, 5, 6, 7):
                data = archive.read(f"{digit}_jackson_{take}.wav")
                with wave.open(io.BytesIO(data)) as wav:
                    assert (wav.getframerate(), wav.getsampwidth(), wav.getnchannels()) == (8000, 2, 1)
                    pcm = bytearray(wav.readframes(wav.getnframes()))
                values = torch.frombuffer(pcm, dtype=torch.int16).float() / 32768
                # One context sample shared at the boundary, no shared targets.
                (test if take == 0 else train).append(values.unfold(0, 129, 128))
    return torch.cat(train), torch.cat(test)


def info(k):
    if k == "wavenet":
        train, test = speech()
        # Peak-normalize the most energetic held-out frame for display only.
        frame = test[test.square().sum(1).argmax(), 32:]
        return dict(
            train=len(train), heldOut=len(test),
            dataset="Free Spoken Digit Dataset · Zohar Jackson and contributors · CC BY-SA 4.0",
            source="https://github.com/Jakobovski/free-spoken-digit-dataset",
            split="English speech from one speaker at 8 kHz. Train on 30 recordings (takes 5–7 of each digit), hold out 10 different recordings (take 0). Counts refer to 128-target frames. Score the final 97 samples in each frame so all 32 context samples are available.",
            objective="Next-sample mean absolute error in full-scale audio units. Compare with copying the last sample.",
            training="Five gated temporal convolutions predict a correction to the previous sample. Train on mean squared error for 5 epochs using Adam, rate 0.003 and batches of 32. Divide amplitudes by the training standard deviation for fitting.",
            unit="frames", files=["time_data.zip"],
            waveform=(frame/frame.abs().max()).tolist(),
            baselineMAE=scalar((test[:, 32:] - test[:, 31:-1]).abs().mean()),
        )
    return dict(
        train=len(X), heldOut=len(T),
        dataset="AirPassengers · international airline passengers, 1949–1960",
        source="https://stat.ethz.ch/R-manual/R-devel/library/datasets/html/AirPassengers.html",
        split="Use eight monthly year-over-year log changes to predict the next one. Train on targets from September 1950 through December 1958. Forecast each month in 1959–60 after observing the previous month. The baseline repeats the same month a year earlier.",
        objective="One-month-ahead mean absolute error in thousands of passengers.",
        training="Standardize inputs using growth through December 1958. Fit the unscaled log change with 50 full-batch Adam updates at rate 0.01 on squared error. Multiply last year’s count by the exponential of the prediction.",
        unit="months", files=[],
        months=MONTHS, actual=ACTUAL.tolist(), baseline=BASELINE.tolist(),
        baselineMAE=scalar((BASELINE - ACTUAL).abs().mean()),
    )


class Forecast(nn.Module):
    def __init__(self, kind):
        super().__init__()
        self.kind = kind
        if kind == "mamba":
            # A compact selective diagonal recurrence. Each input sets its
            # own decay and destination, plus an independent output gate.
            self.select = nn.Linear(1, 48)
        else:
            self.core = getattr(nn, kind.upper())(1, 16, batch_first=True)
        self.head = nn.Linear(16, 1)

    def forward(self, x):
        if self.kind == "mamba":
            decay, target, gate = self.coefficients(x)
            h = self.scan(decay, target) * gate[:, -1]
        else:
            h = self.core(x)[0][:, -1]
        return self.head(h).squeeze(-1)

    def coefficients(self, x):
        rate, value, gate = self.select(x).chunk(3, -1)
        return (-F.softplus(rate)).exp(), value.tanh(), gate.sigmoid()

    @staticmethod
    def scan(decay, target):
        h = torch.zeros_like(target[:, 0])
        for a, b in zip(decay.unbind(1), target.unbind(1)):
            h = a * h + (1 - a) * b
        return h


class Audio(nn.Module):
    """A small WaveNet-style stack with a 32-sample receptive field."""
    def __init__(self):
        super().__init__()
        self.embed = nn.Linear(1, 16)
        self.layers = nn.ModuleList(
            nn.Conv1d(16, 32, 2, dilation=2**i) for i in range(5)
        )
        self.head = nn.Linear(16, 1)

    def forward(self, x):
        z = self.embed(x.unsqueeze(-1)).transpose(1, 2)
        for layer in self.layers:
            a, b = layer(F.pad(z, (layer.dilation[0], 0))).chunk(2, 1)
            z = z + a.tanh() * b.sigmoid()
        return x + self.head(z.transpose(1, 2)).squeeze(-1)

    @torch.no_grad()
    def stream(self, samples):
        # Run actual incremental inference, using one circular buffer per
        # layer. Verify equivalence even in the initial zero-padded region.
        caches = [samples.new_zeros(layer.dilation[0], 16) for layer in self.layers]
        outputs = []
        for t, sample in enumerate(samples):
            z = self.embed(sample.view(1))
            for layer, cache in zip(self.layers, caches):
                slot = t % len(cache)
                delayed = F.linear(cache[slot], layer.weight[:, :, 0])
                cache[slot].copy_(z)
                a, b = (delayed + F.linear(z, layer.weight[:, :, 1], layer.bias)).chunk(2)
                z = z + a.tanh() * b.sigmoid()
            outputs.append(sample + self.head(z).squeeze())
        torch.testing.assert_close(torch.stack(outputs), self(samples[None])[0], atol=1e-5, rtol=1e-5)
        sizes = [c.numel() * c.element_size() / 1024 for c in caches]
        return [[i, sum(sizes[:i]), i * sizes[i-1]] for i in range(1, len(caches)+1)]


def gru_trace(m, rows, alpha):
    # Interpolate only the gate's position relative to the matrix.
    # Both paths retain the PyTorch bias convention.
    c = m.core
    h = rows.new_zeros(len(rows), 16)
    states = []
    for x in rows.unbind(1):
        ir, iz, inn = F.linear(x, c.weight_ih_l0, c.bias_ih_l0).chunk(3, 1)
        hr, hz, hn = F.linear(h, c.weight_hh_l0, c.bias_hh_l0).chunk(3, 1)
        r, z = (ir + hr).sigmoid(), (iz + hz).sigmoid()
        before = F.linear(r*h, c.weight_hh_l0[32:]) + r*c.bias_hh_l0[32:]
        n = (inn + (1-alpha)*r*hn + alpha*before).tanh()
        h = z*h + (1-z)*n
        states.append(h)
    return torch.stack(states, 1)


def passenger_mae(predicted_growth, actual, baseline):
    return scalar((baseline * predicted_growth.exp() - actual).abs().mean())


def lstm_test(m):
    c = m.core

    def gates(v, p):
        a = F.linear(v, c.weight_ih_l0, c.bias_ih_l0)
        b = F.linear(p, c.weight_hh_l0, c.bias_hh_l0)
        return (a+b).chunk(4, 1)

    rows = []
    for t in range(1, LOOKBACK):
        h, cell = c(T[:, :t])[1]
        cell = cell[0].detach().requires_grad_()
        # Reconstruct h from cell using the output gate from this prefix.
        hprev = c(T[:, :t-1])[1][0][0] if t > 1 else torch.zeros_like(cell)
        o = gates(T[:, t-1], hprev)[3].sigmoid().detach()
        hp = o * cell.tanh()
        torch.testing.assert_close(hp, h[0])
        i, f, a, _ = gates(T[:, t], hp)
        new = f.sigmoid()*cell + i.sigmoid()*a.tanh()
        torch.testing.assert_close(new, c(T[:, :t+1])[1][1][0])
        diagonal = torch.stack([
            torch.autograd.grad(new[:, j].sum(), cell, retain_graph=True)[0][:, j]
            for j in range(16)
        ], 1)
        rows.append([t, scalar(f.sigmoid().mean()), scalar(diagonal.mean())])
    return rows


def probe(m):
    if m.kind == "lstm":
        return lstm_test(m)
    rows = []
    if m.kind == "rnn":
        for n in range(1, LOOKBACK+1):
            start = torch.zeros(1, len(T), 16, requires_grad=True)
            z = m.core(T[:, :n], start)[1][0]
            grad = torch.autograd.grad(m.head(z).sum(), start)[0]
            norms = grad[0].norm(dim=1)
            rows.append([n, scalar(norms.mean()), scalar(norms.max())])
    elif m.kind == "gru":
        states = m.core(T)[0]
        torch.testing.assert_close(states, gru_trace(m, T, 0))
        for alpha in (0, .25, .5, .75, 1):
            a = gru_trace(m, T, alpha)
            prediction = m.head(a[:, -1]).squeeze(-1)
            rows.append([alpha, passenger_mae(prediction, ACTUAL, BASELINE),
                         scalar((a-states).abs().mean())])
    elif m.kind == "mamba":
        decay, target, _ = m.coefficients(T)
        base = m.scan(decay, target)
        for t in range(LOOKBACK+1):
            swapped = m.scan(decay.roll(-t, 1), target.roll(-t, 1))
            rows.append([t, scalar(base.abs().mean()), scalar((swapped-base).abs().mean())])
    else:
        raise ValueError(m.kind)
    return rows


def audio_fit(saved):
    train, test = speech()
    scale = train[:, :-1].std(unbiased=False)
    train, test = train/scale, test/scale
    model = Audio()

    def errors(frames):
        predictions = model(frames[:, :-1])[:, 31:]
        return predictions - frames[:, 32:]

    @torch.no_grad()
    def mae(frames):
        # Bound memory when measuring many utterances.
        total = sum(errors(b).abs().sum() for b in frames.split(64))
        return scalar(total * scale / (len(frames)*97))

    before = mae(train)
    if saved is None:
        optimizer = torch.optim.Adam(model.parameters(), lr=.003)
        for _ in range(5):
            for batch in torch.randperm(len(train)).split(32):
                optimizer.zero_grad()
                loss = errors(train[batch]).square().mean()
                loss.backward()
                optimizer.step()
    else:
        model.load_state_dict(saved)
    model.eval()
    return model, dict(before=before, after=mae(train), test=mae(test),
                       rows=model.stream(test[0, :-1]))


def run(k, seed, saved=None):
    torch.manual_seed(seed)
    if k == "wavenet":
        model, record = audio_fit(saved)
    else:
        model = Forecast(k)
        train_counts = torch.tensor(PASSENGERS[12+LOOKBACK:CUTOFF], dtype=torch.float32)
        seasonal = torch.tensor(PASSENGERS[LOOKBACK:CUTOFF-12], dtype=torch.float32)

        @torch.no_grad()
        def mae():
            return passenger_mae(model(X), train_counts, seasonal)

        before = mae()
        if saved is None:
            optimizer = torch.optim.Adam(model.parameters(), lr=.01)
            for _ in range(50):
                optimizer.zero_grad()
                loss = F.mse_loss(model(X), Y)
                loss.backward()
                optimizer.step()
        else:
            model.load_state_dict(saved)
        model.eval()
        with torch.no_grad():
            growth = model(T)
            forecast = BASELINE * growth.exp()
            test = passenger_mae(growth, ACTUAL, BASELINE)
        record = dict(before=before, after=mae(), test=test, rows=probe(model),
                      forecast=forecast.tolist())
    record.update(seed=seed, params=sum(p.numel() for p in model.parameters()))
    return record, model.state_dict()


def export_gru(saved):
    live = dict(inputs=T.tolist(), actual=ACTUAL.tolist(), baseline=BASELINE.tolist(),
                months=MONTHS, states=[{k: v.tolist() for k, v in state.items()}
                                       for state in saved.values()])
    (HERE / "gru-live.json").write_text(json.dumps(live, allow_nan=False, separators=(",", ":")))

