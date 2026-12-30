type Reading = [string, string]
const book = (section: string, title: string): Reading => [
  'Dive into Deep Learning · ' + title,
  'https://d2l.ai/chapter_' + section + '.html',
]
const sklearn = (section: string, title: string): Reading => [
  'scikit-learn · ' + title,
  'https://scikit-learn.org/stable/modules/' + section + '.html',
]
const paper = (id: string, title: string): Reading => [title, 'https://arxiv.org/abs/' + id]
const intro: Reading = [
  'An Introduction to Statistical Learning · Python labs',
  'https://www.statlearning.com/resources-python',
]
const stats: Reading = [
  'OpenIntro Statistics · Free textbook and labs',
  'https://www.openintro.org/book/os/',
]
const trials: Reading = [
  'OpenIntro · Statistics with randomization and simulation',
  'https://www.openintro.org/book/isrs/',
]
const chess: Reading = [
  'UC Berkeley CS 188 · Minimax and pruning',
  'https://inst.eecs.berkeley.edu/~cs188/textbook/games/minimax.html',
]
const cbam = paper('1807.06521', 'Woo et al. · Convolutional Block Attention Module')
const attention = book(
  'attention-mechanisms-and-transformers/attention-scoring-functions',
  'Attention scoring and masking',
)
const threshold = sklearn('classification_threshold', 'Tuning a decision threshold')
const neural = book('multilayer-perceptrons/mlp', 'Multilayer perceptrons')
const recommend: Reading = [
  'Google · Collaborative filtering',
  'https://developers.google.com/machine-learning/recommendation/collaborative/basics',
]

export const furtherReading: Record<string, Reading> = {
  'first-lab': intro,
  framing: [
    'Google · Machine learning problem framing',
    'https://developers.google.com/machine-learning/problem-framing',
  ],
  python: [
    'The Python tutorial · Data structures',
    'https://docs.python.org/3/tutorial/datastructures.html',
  ],
  sql: ['SQLite · How a SELECT statement processes rows', 'https://www.sqlite.org/lang_select.html'],
  exploration: stats,
  vectors: book('preliminaries/linear-algebra', 'Linear algebra'),
  calculus: book('preliminaries/calculus', 'Calculus'),
  pca: sklearn('decomposition', 'Principal component analysis'),
  'gradient-descent': book('optimization/gd', 'Gradient descent'),
  bayes: book('preliminaries/probability', 'Probability and statistics'),
  sampling: stats,
  hypotheses: trials,
  experiments: trials,
  causality: trials,
  'linear-regression': book('linear-regression/linear-regression', 'Linear regression'),
  'logistic-regression': sklearn('linear_model', 'Logistic regression and other linear models'),
  trees: sklearn('tree', 'Decision trees'),
  'gradient-boosting': sklearn('ensemble', 'Gradient boosting and ensembles'),
  overfitting: sklearn('cross_validation', 'Cross-validation'),
  regularization: book('linear-regression/weight-decay', 'Weight decay'),
  'hyperparameter-search': sklearn('grid_search', 'Hyperparameter tuning'),
  evaluation: sklearn('model_evaluation', 'Metrics and scoring'),
  'neural-networks': neural,
  activations: neural,
  backpropagation: book('multilayer-perceptrons/backprop', 'Backpropagation'),
  optimizers: book('optimization/index', 'Optimization algorithms'),
  convolution: book('convolutional-neural-networks/conv-layer', 'Convolutions for images'),
  'word-vectors': paper('1301.3781', 'Mikolov et al. · Learning word representations'),
  recurrent: book('recurrent-neural-networks/rnn', 'Recurrent neural networks'),
  lstm: book('recurrent-modern/lstm', 'Gated recurrent networks'),
  'audio-convolution': book('convolutional-neural-networks/padding-and-strides', 'Padding and strides'),
  autoencoders: [
    'TensorFlow · Build and train an autoencoder',
    'https://www.tensorflow.org/tutorials/generative/autoencoder',
  ],
  variational: paper('1312.6114', 'Kingma and Welling · Auto-Encoding Variational Bayes'),
  diffusion: paper('2006.11239', 'Ho et al. · Denoising Diffusion Probabilistic Models'),
  'graph-networks': paper('1609.02907', 'Kipf and Welling · Graph convolutional networks'),
  contrastive: paper('2002.05709', 'Chen et al. · SimCLR'),
  'policy-gradient': [
    'Spinning Up · Introduction to policy optimization',
    'https://spinningup.openai.com/en/latest/spinningup/rl_intro3.html',
  ],
  attention,
  'attention-in-context': attention,
  transformers: book('attention-mechanisms-and-transformers/transformer', 'The transformer block'),
  retrieval: paper('2005.11401', 'Lewis et al. · Retrieval-augmented generation'),
  clustering: sklearn('clustering', 'Clustering algorithms'),
  forecast: [
    'Forecasting Principles and Practice · Time series cross-validation',
    'https://otexts.com/fpp3/tscv.html',
  ],
  pipelines: [
    'Google · Rules of machine learning',
    'https://developers.google.com/machine-learning/guides/rules-of-ml',
  ],
  decisions: threshold,
  'chess-engine': chess,
  'chess-evaluation': chess,
  minimax: chess,
  'alpha-beta': chess,
  cbam,
  unet: paper('1505.04597', 'Ronneberger et al. · U-Net'),
  'channel-attention': paper('1709.01507', 'Hu et al. · Squeeze-and-Excitation Networks'),
  'spatial-attention': cbam,
  'segmentation-training': paper('1606.04797', 'Milletari et al. · V-Net and Dice loss'),
  recommender: recommend,
  'neighbor-scores': recommend,
  ranking: sklearn('generated/sklearn.metrics.ndcg_score', 'Normalized discounted cumulative gain'),
  'anomaly-detection': sklearn('outlier_detection', 'Novelty and outlier detection'),
  mahalanobis: [
    'scikit-learn · Robust covariance and Mahalanobis distances',
    'https://scikit-learn.org/stable/auto_examples/covariance/plot_mahalanobis_distances.html',
  ],
  'alert-policy': threshold,
}
