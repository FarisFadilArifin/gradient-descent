"""Execute the lesson cells in isolation and export their recorded training traces."""
import json
import math
import io
import contextlib
import sys
import torch
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
from torch_course import LESSONS, ROOT


def intermediate(slug, model, batch):
    """Replay a deterministic part of the forward pass for the architecture inspector."""
    with torch.no_grad():
        x = batch[:1]
        if slug in ("lstm", "recurrent"):
            h = x.new_zeros(1, 12)
            c = torch.zeros_like(h)
            states = []
            for xt in x.unbind(1):
                joint = torch.cat([xt, h], 1)
                if slug == "lstm":
                    i, f, g, o = model.gates(joint).chunk(4, 1)
                    c = f.sigmoid() * c + i.sigmoid() * g.tanh()
                    h = o.sigmoid() * c.tanh()
                else:
                    h = model.cell(joint).tanh()
                states.append(h[0].tolist())
            torch.testing.assert_close(model.readout(h),model(x))
            return states
        if slug == "convolution":
            return torch.nn.functional.conv2d(x,model.filters.view(8,1,3,3),model.bias,padding=1)[0].relu().flatten(1).tolist()
        if slug == "audio-convolution":
            return model.filters(x)[0].relu().tolist()
        if slug == "graph-networks":
            return (model.adjacency @ x).flatten().tolist()
        if slug == "word-vectors":
            return model.words(x)[0].tolist()
        if slug in ("neural-networks","activations","optimizers","backpropagation"):
            return model.hidden(x).flatten().tolist()
    return []

def run(lesson):
    state = {}
    trace = {}
    for i, code in enumerate(lesson["code"]):
        with contextlib.redirect_stdout(io.StringIO()):
            exec(compile(code, f"{lesson['title']} part {i+1}", 'exec'), state)
        if i == 2:
            trace.update(
                intermediate=intermediate(lesson['slug'], state["initial"],state["xb"]),
                input=state["xb"][0].flatten().tolist()[:128],
                inputShape=list(state["xb"].shape),
                output=state["display"](state["output"]).detach()[0].flatten().tolist()[:64],
                outputShape=list(state["output"].shape),
                parameters=sum(p.numel() for p in state['initial'].parameters()),
                firstLoss=state['loss'].item(),
                counts=[len(state[k+'_x']) for k in ['train','val','test']],
            )
        plt.close('all')
    for key in ['before','gradient','after','norm','name','index','history','comparison','alternative','best_epoch','metric','reference_name','score','baseline']:
        trace[key] = state[key]
    assert trace['best_epoch'] == 1 + min(range(len(trace['history'])),key=lambda i:trace['history'][i][1])
    assert all(math.isfinite(v) for row in trace['history'] for v in row)
    assert trace['before'] != trace['after']
    trace["torch"] = str(state["torch"].__version__)
    trace["samples"] = []
    if 'predicted' in state:
        trace['samples'] = torch.stack([state['test_y'],state['predicted']],1)[:16].tolist()
    if 'forecast' in state:
        trace['samples'] = torch.stack([state[k] for k in ['actual','forecast','last_year']],1).tolist()
    if 'reconstruction' in state:
        trace['samples'] = torch.stack([state[k][:4] for k in ['test_x','test_y','reconstruction']],dim=1).tolist()
    if 'generated' in state:
        trace['samples'] = state['generated'].tolist()
    if 'abar' in state:
        trace['samples'] = ((state['x'].clamp(-1,1)+1)/2).tolist()
    print(lesson["title"],trace['metric'],round(trace['score'],5),'baseline',round(trace['baseline'],5),'epoch',trace['best_epoch'],flush=True)
    return trace

if __name__ == '__main__':
    chosen = sys.argv[1:] or list(LESSONS)
    results = {slug:dict(**LESSONS[slug],trace=run(dict(LESSONS[slug],slug=slug))) for slug in chosen}
    if len(results)==15:
        out=ROOT/'src'/'torchRuns.json'
        out.write_text(json.dumps(results,ensure_ascii=False,allow_nan=False,indent=2)+'\n',encoding='utf-8')
