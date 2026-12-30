"""Run with Python 3 and pandas, numpy, matplotlib, scikit-learn, chess and torch installed."""
import json
import subprocess
import contextlib
import io

import matplotlib

matplotlib.use("Agg")
from matplotlib import pyplot as plt

js = """
import {notebook} from './src/notebooks.ts'
import {modules} from './src/path.ts'
console.log(JSON.stringify(modules.map((_, i)=>JSON.parse(notebook(i)))))
"""
docs = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js]))
for doc in docs:
    namespace = {}
    with contextlib.redirect_stdout(io.StringIO()) as output:
        for cell in doc['cells']:
            if cell['cell_type'] == 'code':
                exec(cell['source'], namespace)
    plt.close('all')
    print(doc['cells'][0]['source'].splitlines()[0], 'OK',output.getvalue().splitlines()[-1][:80])
