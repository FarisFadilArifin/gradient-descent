# Handwritten digits

The images and labels in mnist-small.bin are a teaching subset of MNIST, copyright Yann LeCun and Corinna Cortes, derived from the NIST datasets. The subset is distributed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). We repacked the first 5,000 training examples and first 1,000 test examples from the [Keras MNIST archive](https://storage.googleapis.com/tensorflow/tf-keras-datasets/mnist.npz), preserving image values and labels. [Dataset details and attribution](https://keras.io/api/datasets/mnist/).

To rebuild the subset, use Python with NumPy and run `python scripts/prepare-mnist.py path/to/mnist.npz`. The script checks the original archive against the published SHA-256. After gzip decompression the file holds 6,000 unsigned byte labels followed by 6,000 arrays of 28 × 28 unsigned byte pixel values in row order.

The example.f32 file contains the weights of the reference solution in src/digitSetup.ts. It stores W, b, V and c in that order as little-endian float32 arrays, with 784 inputs, 32 hidden units and 10 outputs. The example trained only on the first 5,000 rows. To regenerate it run `node scripts/build-digit-example.mjs` from the repository root with Node 24 and Python with NumPy available.
