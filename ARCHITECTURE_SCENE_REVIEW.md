# Architecture visual review

Each diagram in the original 33-model library isolates one computation. An input slider controls that computation directly. The pictures use fixed teaching values, even when a trained experiment is available further down the lesson. The learner should be able to say which part is on screen and which part the real model still has to do.

The model-specific captions in [modelSceneScope.ts](src/modelSceneScope.ts) make this distinction visible. The teaching cases are defined in [architectures.ts](src/architectures.ts). Both the GRU lesson and the family preview use the dedicated [GRU cell](src/GruCell.tsx). The registered final-blend example is retained for the isolated arithmetic checks.

## Vision and localization

| Model | What is shown | Audit result |
| --- | --- | --- |
| LeNet | One fixed edge filter, positive responses and pooling | Linked the active patch to the exact response and 2 × 2 average. The filter is illustrative. |
| AlexNet | The overlap of two placements along a single row | Kept the 11-pixel width and stride comparison. A full patch also spans the vertical dimension. |
| VGG | The theoretical receptive field of one output | Kept the expanding footprint and individual 3 × 3 weight sets. Reachability says nothing about influence magnitude. |
| Inception | A direct 5 × 5 compared with one bottleneck branch | Replaced the direct bypass line with three weight banks. Each large tile groups four inputs and four outputs. Heights distinguish 25 weights from one per pair. |
| ResNet | An identity skip and residual branch at equal shape | Added a sum junction and a correction sleeve. Turning off the branch keeps the input. The picture does not predict classification accuracy. |
| DenseNet | One layer receiving every earlier map | Grouped retained features by source layer and distinguished the two appended maps from addition. |
| MobileNet | One depthwise and pointwise factorization | Kept the shared spatial filters and output-specific scalar weights. The calculation covers weights, not runtime. |
| EfficientNet | Isolated resolution scaling | Kept equal pixel pitch. The model family also scales width and depth. |
| ConvNeXt | Spatial convolution alone | Kept separate comparisons for all-channel and depthwise filters. Channel mixing and the skip sit outside this operation. |
| CBAM | A full channel gate followed by a spatial intervention | Added a map-wide mask and a local gate. The slider supplies one weight after gate computation. |
| ViT | Patch count and the score matrix of one head | Aligned the highlighted patch with the image gaps and made each key in the selected query row visible. The thumbnail stands for a 48 × 48 image. |
| Swin | One unshifted window layer | Matched the selected query across both panels, drew window borders and counted comparisons. Shifts happen in a later layer. |
| YOLO | Box overlap after detection | Kept quarter-cell interpolation of intersection and union. The image detector itself is upstream. |
| U-Net | A decoder reading detail alongside coarse features | Preserved a common base under the added detail. Adjacent pixels now show the effect of the linear mix after concatenation. |
| SAM | Reusing one image description for multiple prompts | Kept paired image and mask counts. The displayed masks illustrate calls, not predicted segmentations. |

## Sequence and language

| Model | What is shown | Audit result |
| --- | --- | --- |
| RNN | Products of fixed local derivatives | Kept tube area proportional to the scalar gradient and improved precision near zero. |
| LSTM | One update with known gates | Distinguished discarded memory, the write amount, tanh and the output gate. The diagram begins after gate computation. |
| GRU | One full scalar update with separate reset and update paths | Follows [Cho et al., equations 5–8](https://arxiv.org/pdf/1406.1078). Reset changes the proposal while a separate route carries the previous state. The trained example uses [PyTorch gate placement](https://docs.pytorch.org/docs/2.9/generated/torch.nn.GRU.html) and tests moving reset across the recurrent matrix with its bias treatment held fixed. |
| WaveNet | Two-tap causal receptive fields | Kept both stacks on a common sampled time axis. The diagrams trace reach, not a learned audio response. |
| Mamba | Continuous decay for one fixed-rate state | Changed the ribbon into a tube whose surviving cross-sectional area equals exp(−Δ). The selector and other state coefficients are outside the example. |
| Word2Vec | A centered skip-gram window | Attached five independently counted negative draws to each positive pair. No trained embedding directions are implied. |
| Transformer | A cross-attention head after the two match scores | Kept the softmax, weighted values and sum. Other heads and the projections lie outside the picture. |
| BERT | Visible context of one masked target | Clarified the target and connected both sides directly to the masked location. The sweep shows eligibility, not learned weights. |
| GPT | One causal mask | Linked the active cell to exactly its key in the final row. Inactive and forbidden positions remain separate. |
| Llama | Key and value storage for one token in one layer | Used equal slots for individual and shared pairs. Queries stay separate even when the pairs are shared. |
| MoE | Top-k routing with a preset ranking | Kept eight stored banks and highlighted active experts. A real router learns the ranking. |

## Generation, graphs and representations

| Model | What is shown | Audit result |
| --- | --- | --- |
| VAE | One reparameterized latent coordinate | Kept the two draws and their shared center. The full encoder and decoder lie outside this slice. |
| GAN | Non-saturating generator and fake-example discriminator losses | Kept the opposing loss surfaces. Real examples supply another discriminator term. |
| Diffusion | One clean-image estimate | Added the predicted noise contribution and a signed butterfly relief. Oversubtracted pixels extend below the zero plane. A fixed pattern controls the surrounding image. |
| GCN | One regular graph with self-links | Applied the same height scale before and after the update. A zero reading contributes no height. |
| GAT | One weighted aggregation with assigned shares | Applied the same height scale to the sources and the two contributions. The score network is upstream. |
| SimCLR | Candidates for one anchor | Replaced the duplicate view and loose chips with a transformed partner and two views per other original. |
| CLIP | Two caption scores in a normalized vector space | Kept the geometric projections and showed small nonzero probabilities instead of rounding to zero. |

## Verification and limits

The isolated Chrome renderer was exercised at every slider setting, across camera angles and at different animation times. The check also compares a default-state image with another frame and a turned view. Contact sheets covered minimum, default and maximum controls, including compact and dark views. These checks cover the scene functions, not every possible camera angle or the separate training pipeline.

Run `node --test tests/architectures.test.mjs tests/modelSceneFidelity.test.mjs` for the mechanism and geometry checks. Rotation can still align unrelated objects along the viewing axis. Reset the camera for the intended explanatory view. Numeric labels are rounded for display. A diagram that reproduces its selected operation alone cannot establish the behavior of a trained network.
