# Experiments and notebooks

[Course overview](../README.md) · [Development guide](development.md) · [Project notebooks](../materials/) · [PyTorch notebooks](../materials/pytorch/)

## What runs where?

| Activity | What you see | How to reproduce it |
| --- | --- | --- |
| [Trace code](https://gradient-descent-ai.vercel.app/#gradient-descent/code-walk) | Recorded values let you step through the lines immediately. **Run** executes the displayed Python in a browser worker. | Change the input, predict the output, then run the program. Each run gets a fresh Python namespace. |
| [NumPy digit recognizer](https://gradient-descent-ai.vercel.app/#path-numpy) | The pad starts with example weights. Passing the final exercise connects your trained weights to the pad. | Train in the browser, or use **Download notebook** and run the included data cell before the image exercises. |
| [PyTorch workshops](https://gradient-descent-ai.vercel.app/#torch-neural-networks) | The website shows the intermediate values and measurements from saved CPU runs. | Run the six cells of a workshop in a fresh Jupyter kernel. |
| [Model guides](https://gradient-descent-ai.vercel.app/#architectures) | Small examples with chosen weights isolate a mechanism. **Research** shows measurements from trained models. | Open **Training record & weights** or use the files in [public/trials](../public/trials/). |

## Try a controlled change

- **Vision.** In [Convolution](https://gradient-descent-ai.vercel.app/#convolution), pick a pixel and open **How is one edge calculated?** Compare the nine numbers with **Inspect this patch in Python**. In [the butterfly lab](https://gradient-descent-ai.vercel.app/#wing-study), drag the divider to compare the original photo with the grid and edge map.
- **Language.** In [Transformers](https://gradient-descent-ai.vercel.app/#transformers), replace *fire* with *snowstorm*. Check the attention share at *felt*, then the next-word probabilities. The hand-built example uses four numbers per token.
- **Memory.** In [the LSTM experiment](https://gradient-descent-ai.vercel.app/#model-lstm), close the output gate. Compare what stays in memory with what the cell sends on. In [the GRU inspector](https://gradient-descent-ai.vercel.app/#model-gru), inspect the 16 state coordinates as the browser computes 24 passenger forecasts with saved weights.
- **Architecture.** In [the block-removal case](https://gradient-descent-ai.vercel.app/#case-resnet), hold the training seed fixed and bypass one block. Then change the seed. The measurements come from two small classifiers trained with and without shortcuts on the same batches.

## From switches to handwritten digits

The [plain Python lesson](https://gradient-descent-ai.vercel.app/#network-from-scratch) trains nine parameters to light a lamp when exactly one of two switches is on. The [35-lesson NumPy path](https://gradient-descent-ai.vercel.app/#path-numpy) builds up to a classifier with 784 pixel inputs, 32 hidden units using ReLU, and 10 digit scores.

The [MNIST data notes](../public/digits/README.md) describe the 5,000 training images, 1,000 test images, preprocessing, attribution, and archive checksum. The test pictures never participate in the weight updates. The drawing pad re-centers a stroke and rescales it to the input grid. A high probability for one drawing can still be wrong.

From the repository root, run `node --test tests/numpyPath.test.mjs` after `npm ci`. This checks all 35 worked solutions and tests the recognizer assembled from earlier exercises. To regenerate the example weights, install NumPy in your local Python environment and run `node scripts/build-digit-example.mjs`. This replaces `public/digits/example.f32`.

## Run the notebooks

Use a fresh Python 3.12 environment. The browser lessons work without installing these dependencies. Run the commands below from the repository root.

### Project notebooks

Each of the [12 projects](https://gradient-descent-ai.vercel.app/#projects) includes a brief, three deliverables, a CSV download, and a [Jupyter notebook](../materials/). Try the exercises before opening the reference section.

```sh
python -m pip install numpy pandas matplotlib scikit-learn jupyterlab
python -m jupyterlab
```

For the chess project, install `chess`. For segmentation, install `torch` and `Pillow`. With all dependencies present, `python tests/notebooks.py` runs the reference cells generated from the course source.

| Project | Experiment |
| --- | --- |
| [Chess engine](../materials/chess-engine.ipynb) | Compare the poisoned rook after one move and after the opponent’s reply. The browser uses chess.js and caps search at three half-moves. |
| [Image segmentation](../materials/cbam.ipynb) | Trace a one-level U-Net with CBAM. The demonstration uses five validation images. The synthetic split has 192 training, 32 validation, and 32 test images. |
| [Movie recommendations](../materials/recommender.ipynb) | Follow user similarities through scoring and test the ranking with a rating held back. |
| [Anomaly detection](../materials/anomaly-detection.ipynb) | Standardize against reference data and use validation costs to choose an alarm threshold. |

### PyTorch workshops

```sh
python -m pip install torch scikit-learn matplotlib jupyterlab
python -m jupyterlab
```

Start with [handwritten digits](../materials/pytorch/neural-networks-pytorch.ipynb). This workshop uses [scikit-learn’s digits](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_digits.html), a different dataset from the NumPy path. For a direct comparison, train the [recurrent network](../materials/pytorch/recurrent-pytorch.ipynb) and [LSTM](../materials/pytorch/lstm-pytorch.ipynb) on the same passenger history.

The [15 workshops](../materials/pytorch/) run on CPU. The recorded environment used PyTorch 2.16.0+cpu, scikit-learn 1.10.0, and matplotlib 3.11.2. Results can vary across versions.

- `python -B tests/training.py` runs the exported workshops and compares the results with the recorded traces.
- [scripts/torch_course.py](../scripts/torch_course.py) contains the cells. `python -B scripts/train_course.py` regenerates [the traces](../src/torchRuns.json).
- `npm run notebooks` exports missing notebooks and keeps existing files. Preserve local edits when refreshing them.

## Reproduce a trained experiment

The [training script](../public/trials/train.py) uses three random seeds and one split per task. For a small first check, replay the saved GRU weights. The second command below replays all families.

```sh
python -m pip install torch numpy scikit-learn networkx
python public/trials/train.py gru --replay
python public/trials/train.py all --replay
node --test tests/trained.test.mjs
```

The recorded environment used Python 3.12, PyTorch 2.16.0 CPU, NumPy 2.5.5, NetworkX 3.7, and scikit-learn 1.10.0. GRU replay also exports the browser inputs and weights. To **retrain** a case, download its files to a separate folder, keep them together, and run `python train.py gru` there. Omitting `--replay` replaces the corresponding weights and measurements.

| Family | Data and evaluation |
| --- | --- |
| Transformer, BERT, GPT, Llama, MoE, Word2Vec | [Alice’s Adventures in Wonderland](https://www.gutenberg.org/ebooks/11), with chapters 11–12 reserved for evaluation. The 511-word training vocabulary misses about one fifth of held-out words. Word prediction skips unknown targets. The Transformer readout was revised after viewing the held-out result. |
| RNN, LSTM, GRU, selective recurrence | [AirPassengers](https://stat.ethz.ch/R-manual/R-devel/library/datasets/html/AirPassengers.html) through December 1958 for training. Each 1959–60 forecast uses only earlier observations. Compare with the same month a year earlier. |
| WaveNet | [Free Spoken Digit Dataset](https://github.com/Jakobovski/free-spoken-digit-dataset), with separate recordings from the same speaker for testing. The adapted archive includes CC BY-SA 4.0 attribution. |
| Vision, generation, and contrastive learning | [Fruits-360 subset and license](../public/trials/vision_data.md). Test varieties are held out. Background contrast supplies box and mask targets. CLIP pairs photos with short descriptions written for the lesson. |
| GCN and graph attention | [Zachary’s karate club](https://networkx.org/documentation/stable/reference/generated/networkx.generators.social.karate_club_graph.html). The graph contains all 34 members and their ties. Eight labels are available for training and 26 for evaluation. |
| Optimizer comparison | [UCI Wine](https://archive.ics.uci.edu/dataset/109/wine), Aeberhard and Forina, 1992, CC BY 4.0. Only training rows determine the scaling of the thirteen measurements. |

These results apply to the small models and data splits above. Treat comparisons as exploratory, especially when the design changed after inspecting held-out performance.

### Two more ways to check the evidence

**Remove a decoder head.** Run `python materials/pytorch/train_decoder.py` with PyTorch 2.x. This [trainable decoder](../materials/pytorch/train_decoder.py) has two heads, one block, and a nine-word vocabulary. The study used seeds 7–11 and PyTorch 2.9.1 on CPU. Both prompts were training examples, so this test measures sensitivity to removing a head on familiar text.

**Bypass a block.** Run `python scripts/ablate_blocks.py --out ablationRuns.json` with NumPy and compare the output with [the saved runs](../src/ablationRuns.json). The [script](../scripts/ablate_blocks.py) evaluates every subset of five blocks in a small fully connected network. The effect of removing a block can depend on which other blocks remain.
