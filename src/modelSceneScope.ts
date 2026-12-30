// These captions say which computation is in view. They describe the
// controlled examples in modelSceneLibrary, separate from trained runs.
export const modelSceneScope: Record<string, string> = {
  lenet:
    'One filter and its pooled output. This example uses a fixed edge detector and averages each group of four responses.',
  alexnet:
    'One row from the first convolution. The strips show two successive placements of the same filter.',
  vgg: 'One output traced through a stack of filters. The highlighted area shows where inputs can contribute, regardless of their learned weights.',
  inception:
    'One Inception branch. Compare the weight volume of a direct filter with the two smaller banks on the right.',
  resnet:
    'One same-size residual block before activation. The blue path carries its input unchanged, even when the correction vanishes.',
  densenet: 'One layer inside a dense block. Each wire carries an entire feature map forward.',
  mobilenet:
    'One spatial filtering stage and one channel mixing stage. Each raised filter has nine weights, each low tile has one.',
  efficientnet:
    'Resolution alone changes here. A full scaling recipe also changes the network’s width and depth.',
  convnext: 'The spatial filter inside a block. Channel mixing and the shortcut come later.',
  cbam: 'One channel after the gates have been computed. The slider changes the spatial weight at just one location.',
  vit: 'Patch tokens and one attention score matrix. The token projection and position information are implicit. The image is a thumbnail.',
  swin: 'One regular window layer. The next layer shifts its windows to connect adjacent regions.',
  yolo: 'A box comparison after detection. Orange marks the area the two boxes have in common.',
  unet: 'One decoder stage. A simple linear mix reads the coarse and detail channels together after the skip connection.',
  sam: 'One fixed image and repeated prompts. The small masks illustrate the number of decoder calls, with the encoder output reused on the right.',
  rnn: 'A backward pass through one state coordinate. The two tubes trace different fixed gradients through time.',
  lstm: 'One memory cell with the gates already computed. Pale blue marks discarded memory. The output gate controls what other layers can see.',
  gru: 'One GRU step. Both gates read the previous state and the input. The reset path changes the candidate and the update gate mixes old and new.',
  wavenet: 'One output traced back through two-tap causal filters. Both stacks see the same waveform.',
  mamba:
    'A single continuous state with a fixed decay rate. The slider supplies the step size that the network would learn from its input.',
  word2vec:
    'One skip-gram training window. Every colored stack counts sampled negative pairs for one neighbor.',
  transformer:
    'One decoder cross-attention head with two source tokens. The query and keys have already produced the match scores.',
  bert: 'One masked position. The lines show which visible words can provide context. Their learned influence can differ.',
  gpt: 'The causal mask of one attention head. A raised square is an allowed connection. Its height highlights the row under inspection.',
  llama:
    'One cached token in one layer. Purple marks the values. Readers in the same group share a key and a value.',
  moe: 'One token with a fixed expert ranking. The router would normally learn scores from each token.',
  vae: 'One latent coordinate between encoder and decoder. Both samples use the same center and spread.',
  gan: 'Two losses on a single generated example. A full discriminator update also includes a loss on real data.',
  diffusion:
    'One clean-image estimate. The picture uses a fixed noise pattern so you can vary the estimate and track the center pixel.',
  gcn: 'One propagation step with equal node degrees. The front row shows how the same three contributions reach every station.',
  gat: 'One receiving node. The attention shares are supplied directly so you can isolate their effect on the result.',
  simclr:
    'One anchor and its comparison set. Matching colors on the right identify two altered views of the same source.',
  clip: 'Two candidate captions after encoding. The arrows use three dimensions to illustrate the angles between normalized vectors.',
}
