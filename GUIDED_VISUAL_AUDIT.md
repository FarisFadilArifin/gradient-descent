# Guided 3D review

The 64 other curriculum routes and 33 architecture guides were compared with the older examples still available in the course. Convolution, Dilated Convolution and Depthwise Convolution already opened on the monarch and were outside this pass. GRU was the reference format and has its own walkthrough.

We looked for a visible link from an input to a result, a useful reason for depth, and whether moving a control changes the pictured computation. When the older scene taught one operation better, we brought it into that step. The surrounding story, learner controls, recall, Practice and advanced material remain available. Some restorations reuse the original renderer directly. Others adapt its geometry to the values in the newer story.

## Curriculum

### Restored or adapted scenes · 19

| Route | What to try |
| --- | --- |
| gradient-descent | Follow the marker on the shaded ravine. Set the learning rate to 0.5 and inspect successive updates. |
| neural-networks | Change the apple’s redness. The weight, cutoff and probability stay in view. |
| backpropagation | Trace the blue forward path and the reverse sequence of sensitivities on Backward. |
| recurrent | Set a negative weight and see the sign alternate across the unrolled cell. |
| audio-convolution | Slide the filter and match the two nonzero taps to the signed output. |
| autoencoders | Move one sensor and compare both original readings, their shared code and both reconstructions. |
| visual-maps | Change filters, then slide the covered area over the part. The trained model runs on the altered image. |
| visual-unet-path | Turn saved detail down to zero. The coarse path stays fixed. Inspect decoder channel 7 and the resulting overlap. |
| visual-attention-maps | Compare one channel before and after scaling. Inspect what the spatial gate changes separately. |
| anomaly-detection | Locate the selected motor reading on the height surface for healthy pairs. |
| mahalanobis | Change correlation and see how a narrow ridge makes a small displacement surprising. |
| graph-networks | Trace the direct self contribution and the averaged neighbors to the final merge. |
| contrastive | Change temperature. The vector directions stay put while the probability split changes. |
| sampling | Compare the density at the chosen sample size and at four times that size on the same scale. |
| logistic-regression | Move the decision threshold across the sigmoid and check the sorting decision. |
| variational | Follow a noise draw between two aligned distributions. |
| diffusion | Inspect the same window of the noisy and reconstructed skyline as the noise estimate changes. |
| evaluation | Account for all 100 examples in four groups before comparing costs. |
| framing | Follow the same visits through checkout and sale. A fractional tile keeps the final count exact. |

The three trained vision examples use the course’s existing small checkpoint and simulated inspection images. The skip intervention scales only the copy entering the decoder. The attention intervention rescales a learned channel while holding its spatial mask fixed. These show the behavior of one model on one example.

### Kept the guided scenes · 45

| Routes | Why these openings still work |
| --- | --- |
| first-lab, linear-regression, vectors, calculus, pca | A cutoff, furnished room, weighted purchase, ticket sale and paired readings each ground the math in a concrete choice. The first lab’s fitted two-feature surface remains in Practice. |
| python, sql, exploration | Duplicate receipts, repeated payments and an extreme trip show which records affect the answer. |
| bayes, hypotheses, experiments, causality | The controls expose false alarms, tail areas, a target effect and mismatched shopper groups. |
| trees, overfitting, clustering | Change a split, compare actual fit errors or move the group centers. |
| optimizers, activations, gradient-boosting, regularization, hyperparameter-search | The guided scenes isolate direction changes, a threshold, remaining orders, length versus area and held-out trials. |
| attention-in-context, attention, word-vectors, transformers, lstm | Editable scores, vector projections, the existing decoder scene and independent memory gates show the relevant mechanism. |
| cbam, unet, spatial-attention, channel-attention, segmentation-training, visual-squeeze, visual-normalization | The core examples isolate individual gates, shortcuts, overlaps and normalization effects. The trained variations are separate experiments. |
| chess-engine, chess-evaluation, minimax, alpha-beta | A movable piece or reply shows legality, trade-offs, the worst reply and when a branch can be skipped. |
| recommender, neighbor-scores, ranking, retrieval | The learner can change the rating offset, a neighbor’s contribution, visible slots and document coverage. |
| alert-policy, forecast, pipelines, decisions, policy-gradient | The new stories let learners vary costs, dates, traffic mix, added sales and the reward baseline. |

## Architecture guides

### Restored or adapted scenes · 13

| Route | What to try |
| --- | --- |
| model-resnet | Begin with the original monarch scanner. Set the correction path to zero and trace the surviving shortcut. This illustrates one scalar addition, without claiming accuracy will survive every block deletion. |
| model-lenet | Trace a 32 × 32 seven through filtering and pooling, then add padding. |
| model-vit | Change patches per side and follow a patch to its token and its row of attention scores. |
| model-yolo | Shift the predicted box in quarter cells. Raised orange tiles count shared area once. |
| model-densenet | Increase the layer count and follow every retained map into the wider stack. |
| model-transformer | Change the match score and trace each softmax share through its weighted value to the sum. |
| model-wavenet | Compare adjacent and dilated paths for the same depth. |
| model-mamba | Vary the step size and inspect the remaining weight on the old state. |
| model-clip | Move the caption vector on the unit sphere and read its signed projection. |
| model-gat | Compare equal and learned weights on the same two upstream readings. |
| model-gan | Move the discriminator score and compare the losses on the two surfaces. |
| model-diffusion | Follow a selected pixel across noisy input, predicted noise and clean estimate. |
| model-simclr | Count the one partner and the competing views as batch size changes. |

### Updated the photograph · 2

The Swin and SAM guides retain their shifted windows and click-selected masks. Both now sample the same monarch as Convolution. For the photo-based architecture examples, the 60 × 40 RGB input is stored as rows of hex samples from the original scanner. Small patch grids resample those values. SAM’s flower and example masks are illustrations.

### Kept the guided scenes · 18

| Routes | Why |
| --- | --- |
| AlexNet, VGG, Inception, MobileNet, EfficientNet, ConvNeXt | The guides connect image features to stride, receptive field, branches, channel mixing, scaling and residual updates. |
| CBAM, U-Net | The two gates and the roof outline keep the mechanism tied to one image throughout. |
| RNN, LSTM, GRU | The same sequence carries through each update. The GRU keeps its dedicated interactive cell. |
| Word2Vec, BERT, GPT, Llama, MoE | The word pairs, ambiguous word, causal mask, shared keys and routing choices stay attached to recognizable inputs. |
| VAE, GCN | A changing digit and a network of stations make the sampled code and neighboring messages visible. |

