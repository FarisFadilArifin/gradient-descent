"""Train Gradient Descent CPU experiments or verify the shipped PyTorch weights.

Python 3.12, PyTorch CPU 2.16.0, scikit-learn 1.10.0 and NetworkX 3.7.
python train.py gru               # fit all three seeds, writes beside this file
python train.py gru --replay      # verify metrics using saved state dictionaries
python train.py all --replay      # requires every module and its data files
No network access required. Keep the files from each download together.
"""
import argparse
import importlib
import json
import math
from pathlib import Path

import sklearn
import torch

HERE = Path(__file__).resolve().parent
SEEDS = (7, 17, 37)
GROUPS = {
    "vision": "lenet alexnet vgg inception resnet densenet mobilenet efficientnet convnext cbam vit swin yolo unet sam".split(),
    "time": "rnn lstm gru wavenet mamba".split(),
    "text": "word2vec transformer bert gpt llama moe".split(),
    "photo": "vae gan diffusion simclr clip".split(),
    "graph": ["gcn", "gat"],
    "tabular": ["descent"],
}
FAMILY = {k:group for group, ids in GROUPS.items() for k in ids}
torch.set_num_threads(1)
torch.use_deterministic_algorithms(True)


def compare(actual, expected, path):
    if isinstance(expected, list):
        for i, (a, b) in enumerate(zip(actual, expected, strict=True)):
            compare(a, b, f"{path}[{i}]")
    elif isinstance(expected, dict):
        if actual.keys() != expected.keys():
            raise ValueError(f"{path}: fields changed")
        for k in expected:
            compare(actual[k], expected[k], f"{path}.{k}")
    elif isinstance(expected, float):
        if not math.isclose(actual, expected, rel_tol=1e-5, abs_tol=1e-6):
            raise ValueError(f"{path}: got {actual}, expected {expected}")
    elif actual != expected:
        raise ValueError(f"{path} differs")


def experiment(name, replay):
    module = FAMILY[name] + "_lab"
    lab = importlib.import_module(module)
    weights = HERE / (name + ".pt")
    result = HERE / (name + ".json")
    saved = torch.load(weights, map_location="cpu", weights_only=True) if replay else {}
    runs = []
    meta = lab.info(name)
    files = [module + ".py", *meta.pop("files", [])]
    for file in files:
        if not (HERE / file).is_file():
            raise FileNotFoundError(file)
    for seed in SEEDS:
        torch.manual_seed(seed)
        record, state = lab.run(name, seed, saved[seed] if replay else None)
        if record["seed"] != seed:
            raise ValueError("Incorrect seed")
        saved[seed] = state
        runs.append(record)
    report = dict(id=name, torch=torch.__version__, sklearn=sklearn.__version__,
                  files=files, runs=runs, **meta)
    data = json.dumps(report, allow_nan=False, indent=2, ensure_ascii=False)
    if replay:
        original = json.loads(result.read_text(encoding="utf-8"))
        for field in ("id", "train", "heldOut", "dataset", "runs"):
            compare(report[field], original[field], name + "." + field)
    else:
        torch.save(saved, weights)
        result.write_text(data+"\n", encoding="utf-8")
    if name == "gru":
        lab.export_gru(saved)
    print(name, "verified" if replay else "trained", meta["dataset"],
          [(round(r["before"], 4), round(r["after"], 4), round(r["test"], 4)) for r in runs],
          flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("names", nargs="+", choices=[*FAMILY, *GROUPS, "all"])
    parser.add_argument("--replay", action="store_true")
    args = parser.parse_args()
    selection = [k for item in args.names for k in GROUPS.get(item, [item])]
    for name in FAMILY if "all" in args.names else dict.fromkeys(selection):
        experiment(name, args.replay)

