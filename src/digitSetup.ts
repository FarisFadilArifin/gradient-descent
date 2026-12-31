export const dataSetup = `import numpy as np
import gzip

# The course file stores 6,000 labels followed by 6,000 pictures.
with gzip.open("mnist-small.bin", "rb") as f:
    raw = np.frombuffer(f.read(), dtype=np.uint8)
labels = raw[:6000]
images = raw[6000:].reshape(6000, 28, 28)`

export const digitSetup =
  dataSetup +
  `

# One row per picture. Keep the last 1,000 out of training.
X = images.reshape(6000, 784).astype(np.float32) / 255
X_train, X_test = X[:5000], X[5000:]
y_train, y_test = labels[:5000], labels[5000:]`

export const digitFunctions = `def initialize(inputs, hidden, classes, seed=42):
    rng = np.random.default_rng(seed)
    W = rng.normal(0, np.sqrt(2 / inputs), (inputs, hidden)).astype(np.float32)
    V = rng.normal(0, np.sqrt(2 / hidden), (hidden, classes)).astype(np.float32)
    b = np.zeros(hidden, dtype=np.float32)
    c = np.zeros(classes, dtype=np.float32)
    return W, b, V, c

def softmax(S):
    shifted = S - S.max(axis=1, keepdims=True)
    exp = np.exp(shifted)
    return exp / exp.sum(axis=1, keepdims=True)

def forward(X, W, b, V, c):
    Z = X @ W + b
    H = np.maximum(0, Z)
    S = H @ V + c
    P = softmax(S)
    return Z, H, P

def one_hot(y, classes):
    return np.eye(classes, dtype=np.float32)[y]

def loss(P, Y):
    return -np.sum(Y * np.log(np.maximum(P, 1e-12))) / len(P)

def backward(X, Y, Z, H, P, V):
    D = (P - Y) / len(X)
    dV = H.T @ D
    dc = D.sum(axis=0)
    G = (D @ V.T) * (Z > 0)
    dW = X.T @ G
    db = G.sum(axis=0)
    return dW, db, dV, dc`

export const digitTrain = `def train(X, y, W, b, V, c, epochs=5, rate=0.1, batch_size=64):
    rng = np.random.default_rng(42)
    for epoch in range(epochs):
        order = rng.permutation(len(X))
        for start in range(0, len(X), batch_size):
            rows = order[start:start + batch_size]
            Xb = X[rows]
            Yb = one_hot(y[rows], V.shape[1])
            Z, H, P = forward(Xb, W, b, V, c)
            dW, db, dV, dc = backward(Xb, Yb, Z, H, P, V)
            W = W - rate * dW
            b = b - rate * db
            V = V - rate * dV
            c = c - rate * dc
    return W, b, V, c`

export const digitReport = `W, b, V, c = initialize(784, 32, 10)
W, b, V, c = train(X_train, y_train, W, b, V, c)
Z, H, P = forward(X_test, W, b, V, c)
predictions = np.argmax(P, axis=1)
accuracy = np.mean(predictions == y_test)
print("Held-out accuracy", round(100 * accuracy, 1), "%")
print("Mean loss", loss(P, one_hot(y_test, 10)))`

export const digitExample = [digitSetup, digitFunctions, digitTrain, digitReport].join('\n\n')
