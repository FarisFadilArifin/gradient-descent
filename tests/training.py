"""Execute exported notebooks in independent namespaces and compare recorded outputs."""
import json
import math
from pathlib import Path
import sys
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from train_course import run
from torch_course import LESSONS
reference = json.loads((ROOT / "src/torchRuns.json").read_text(encoding="utf-8"))
assert list(reference) == list(LESSONS)
for slug, lesson in reference.items():
    filename = ROOT / "materials/pytorch" / (slug + "-pytorch.ipynb")
    document = json.loads(filename.read_text(encoding="utf-8"))
    cells = [c["source"] for c in document["cells"] if c["cell_type"]=="code"]
    assert cells[:6] == LESSONS[slug]["code"] == lesson["code"], slug
    actual = run(dict(lesson,code=cells,slug=slug))
    expected = lesson["trace"]
    assert actual["parameters"] == expected["parameters"]
    assert actual["inputShape"] == expected["inputShape"]
    assert actual["outputShape"] == expected["outputShape"]
    assert actual["intermediate"] == expected["intermediate"]
    for key in ["score","baseline","norm","firstLoss","gradient","before","after"]:
        assert math.isclose(actual[key],expected[key],rel_tol=1e-4,abs_tol=1e-6), (slug,key)
    assert actual["best_epoch"] == expected["best_epoch"]
print(f"Reproduced {len(reference)} training notebooks")
