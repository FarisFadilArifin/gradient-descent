"""Rebuild the browser checkpoint from the notebook code. Run from the repository root."""
import json
import subprocess
from io import StringIO
from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
plt.show = lambda: plt.close('all')
js = """import {visionPractice,sceneTable} from './src/visionCode.ts'
console.log(JSON.stringify([sceneTable,visionPractice.steps]))"""
csv, steps = json.loads(subprocess.check_output(['node','--input-type=module','-e',js]))
df = pd.read_csv(StringIO(csv))
for part in steps:
    exec(part)

def weights(net):
    state = {key: value.detach().flatten().tolist() for key, value in net.state_dict().items() if 'norm' not in key}
    # Fold evaluation-mode batch normalization into the spatial filter.
    if net.cbam is not None:
        bn, conv = net.cbam.norm, net.cbam.spatial
        scale = bn.weight / torch.sqrt(bn.running_var + bn.eps)
        state['cbam.spatial.weight'] = (conv.weight * scale).flatten().tolist()
        state['cbam.spatial.bias'] = ((conv.bias - bn.running_mean) * scale + bn.bias).tolist()
    return state

def packed(x):
    return x.flatten().tolist()

with torch.no_grad():
    logits, c, s = model(valid_x, inspect=True)
    ref = baseline(valid_x)
    scenes = [dict(seed=int(df[df.split == 'validation'].seed.iloc[i]),
                   image=packed((valid_x[i]*255).round().int()), mask=packed(valid_y[i].int()))
              for i in range(5)]
    output = dict(cbam=weights(model), plain=weights(baseline), curve=curve, plainCurve=plain_curve,
                  scenes=scenes, test=metrics(model,test_x,test_y), plainTest=metrics(baseline,test_x,test_y))
    fixture = dict(channel=packed(c[0]), spatial=packed(s[0]), prob=packed(logits[0].sigmoid()), plain=packed(ref[0].sigmoid()))
    Path('src/checkpoint.json').write_text(json.dumps(output, separators=(',',':')))
    Path('tests/vision-reference.json').write_text(json.dumps(fixture,separators=(',',':')))
