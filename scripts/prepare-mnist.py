"""Build the optional local teaching subset from the original Keras mnist.npz."""
from pathlib import Path
import sys
import hashlib
import gzip
import numpy as np

archive = Path(sys.argv[1])
if hashlib.sha256(archive.read_bytes()).hexdigest() != '731c5ac602752760c8e48fbffcf8c3b850d9dc2a2aedcf2cc48468fc17b673d1':
    raise ValueError("Unexpected archive. See public/digits/README.md for the dataset source.")
folder = Path(__file__).resolve().parents[1] / 'public' / 'digits'
folder.mkdir(exist_ok=True)
with np.load(archive, allow_pickle=False) as data:
    def subset(key):
        return np.concatenate((data[key+'_train'][:5000], data[key+'_test'][:1000]))
    packed = subset('y').tobytes() + subset('x').tobytes()
(folder / 'mnist-small.bin').write_bytes(gzip.compress(packed, compresslevel=9, mtime=0))
