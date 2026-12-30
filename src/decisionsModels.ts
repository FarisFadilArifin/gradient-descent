import type { Decision } from './decisionSpec.ts'

export const models: Record<string, Decision> = {
  'model-lenet': {
    why: 'A stroke can move. Sliding the same filter across a digit finds it at many positions while learning one set of weights.',
    use: 'Try LeNet on small grayscale crops with one symbol each, especially when you have limited computing power.',
    avoid:
      'A photo of a whole receipt contains many symbols. One class prediction cannot tell you where each digit starts.',
    alternative:
      'A detector can find each digit before classification. It adds a second stage and usually needs labeled boxes.',
    symptom:
      'The reader gets a centered 7 right. It reads that same 7 as a 1 near the left edge, even when the whole stroke fits.',
    test: 'Slide one seven across a blank canvas and record its score.',
    distractor: 'Collect a larger set of centered sevens from different writers.',
    reason:
      'New handwriting changes stroke shape. Shifting one image isolates position and keeps every stroke identical.',
    result: 'The score for seven drops from 0.97 to 0.26 within two pixels of the edge.',
    fix: 'Add a margin before resizing and train on small shifts. Repeat the position sweep on unseen writers and check centered accuracy too.',
    challenge:
      'A parking meter sends six separate 28 × 28 digit crops. Would you train six classifiers or share one? How would you test that choice?',
    answer:
      'Share one to learn from every slot. Score each position separately. If glare consistently ruins one slot, test a slot-specific correction before maintaining six models.',
  },
  'model-alexnet': {
    why: 'Moving a wide first filter four pixels at a time shrinks the grid early. Later layers have fewer positions to process.',
    use: 'Use this design as a speed baseline when broad shapes distinguish large objects and you can afford to lose fine detail.',
    avoid:
      'A narrow scratch may change its response sharply with a one-pixel shift. Early coarse sampling can erase the evidence you need.',
    alternative:
      'A VGG-style stack starts with smaller stride-one filters. It keeps a denser grid but spends more work at full resolution.',
    symptom:
      'Belt images arrive at a fixed size. A narrow printed stripe disappears from the first feature map every few frames as a parcel moves.',
    test: 'Shift one frame by zero through three pixels and inspect responses.',
    distractor: 'Increase the number of output units in the final classifier.',
    reason:
      'A larger classifier cannot explain why the first layer loses the stripe at particular offsets.',
    result:
      'Peak stripe response repeats every four pixels. At the weakest offset it falls to a tenth of the strongest.',
    fix: 'Try a smaller first stride and retrain. Compare the worst offset’s detection rate and time per frame on the belt computer.',
    challenge:
      'A sorter distinguishes round lids from square ones. Halving the first stride breaks the time budget. What evidence would justify keeping stride four?',
    answer:
      'Keep four if the worst shift still meets the error target. If small lids fail, crop the belt more tightly and test whether larger lids in the input restore accuracy.',
  },
  'model-vgg': {
    why: 'Two successive 3 × 3 filters see a 5 × 5 region at stride one. An activation between them lets the second combine selected patterns.',
    use: 'Use a regular stack to study how edges become corners and motifs, or as a familiar pretrained image feature extractor.',
    avoid: 'Many full convolutions on large grids can exhaust a small device’s memory and time budget.',
    alternative:
      'MobileNet separates spatial filtering from channel mixing. It saves operations but restricts which spatial patterns each channel can learn in one block.',
    symptom:
      'A character reader must distinguish a pair of marks from two unrelated dots. Its last local feature sees only five pixels across. The marks are eight pixels apart.',
    test: 'Trace which input pixels can reach one output before pooling.',
    distractor: 'Double the number of channels in every existing layer.',
    reason:
      'More channels can describe more patterns over exactly the same area. They leave the distance between reachable pixels unchanged.',
    result:
      'Each output covers five adjacent columns. No output can compare both marks before the maps are globally averaged.',
    fix: 'Add two stride-one 3 × 3 layers to reach nine columns. Test matched pairs with the same dots at different separations.',
    challenge:
      'A design replaces one 5 × 5 layer with two 3 × 3 layers at constant width. How many weights do you save? Will the device run faster?',
    answer:
      'Ignoring biases, each channel pair needs 18 weights instead of 25. Time both versions. Writing the intermediate map can erase the arithmetic saving.',
  },
  'model-inception': {
    why: 'Parallel branches can inspect fine marks and broad shapes at the same location. A 1 × 1 filter can compress channels before expensive spatial work.',
    use: 'Try parallel scales when both the surface pattern and the outline of a part help identify it.',
    avoid:
      'Very narrow compression can discard a rare color contrast before the wide filter sees it. Branches also need space for separate outputs.',
    alternative:
      'A single stack of small filters builds scale gradually with simpler execution. Early evidence must pass through more transformations to reach the end.',
    symptom:
      'A label reader became cheaper after the wide branch shrank from 32 input channels to four. It now misses pale circular stamps but still recognizes dark ones.',
    test: 'Widen only that bottleneck and compare recall by stamp contrast.',
    distractor: 'Widen every branch and raise the input resolution together.',
    reason:
      'Changing every branch and the image scale makes it impossible to attribute a recovery to the compressed features.',
    result:
      'With twelve channels, pale stamp recall rises from 61% to 89%. Dark stamp recall stays at 96%.',
    fix: 'Sweep a few intermediate widths. Pick the smallest one that meets pale stamp recall on held-out mail within the latency budget.',
    challenge:
      'A wide branch maps eight channels to eight with a 5 × 5 filter. Would adding a 1 × 1 layer that also outputs eight save weights?',
    answer:
      'The wide filter still needs 1,600 weights and the added layer costs 64. Try four intermediate channels for 832 total, then reject it if fine distinctions vanish.',
  },
  'model-resnet': {
    why: 'A shortcut carries the input forward while another branch learns a correction. Gradients can travel through the addition even when the correction is small.',
    use: 'Choose residual blocks when deeper plain stacks become harder to fit and most layers can refine an existing representation.',
    avoid:
      'An identity shortcut needs matching shapes. Changing resolution or channels without aligning both paths makes their sum invalid.',
    alternative:
      'DenseNet keeps old and new features in separate channels. It preserves their identities at the cost of a growing feature stack.',
    symptom:
      'Training stalls after a new same-shape block. Its input has a clear signal, yet the sum just before the final activation is nearly zero.',
    test: 'Compare the input, correction and sum on the same examples.',
    distractor: 'Lower the learning rate and watch total loss for another epoch.',
    reason:
      'Loss alone cannot distinguish a correction that cancels the shortcut from an already weak input.',
    result:
      'For one channel the shortcut carries 0.8 and the branch contributes −0.79. Bypassing the branch restores the signal.',
    fix: 'Start the new correction near zero and retrain. Track the sum and validation error against a run with the block bypassed.',
    challenge:
      'A stage halves grid width and height while doubling channels. How would you preserve a shortcut and check whether it earns its cost?',
    answer:
      'Use a 1 × 1 projection with stride two to match shape. Compare with downsampling and padding channels with zeros. Keep the simpler shortcut if validation and timing favor it.',
  },
  'model-densenet': {
    why: 'Appending each layer’s maps preserves earlier features as separate inputs. A later detector can reuse an edge alongside a complex texture.',
    use: 'Try a dense block when low-level detail keeps helping deeper predictions and you have room to retain the maps.',
    avoid:
      'Long blocks at high resolution can run out of working memory even with a modest number of learned weights.',
    alternative:
      'ResNet adds features at a fixed width within a stage. Memory grows more slowly, but individual contributions become harder to separate.',
    symptom:
      'A dense block fits during inference but training runs out of memory near its last layers. The saved weight file is small.',
    test: 'Profile live feature sizes by layer at one fixed batch size.',
    distractor: 'Measure how much disk space the compressed weight file uses.',
    reason:
      'Training retains intermediate values for gradients. A compressed checkpoint leaves those values out.',
    result:
      'Starting with 32 channels and adding 16 per layer gives 288 after 16 layers, all on the original large grid.',
    fix: 'Reduce growth or insert a transition that compresses the maps. Measure peak training memory and check recall on small details.',
    challenge:
      'A microscope classifier fits its memory budget only if you shrink the grid or halve growth. Which would you try first for tiny spots?',
    answer:
      'Halve growth first to preserve spot locations. Compare both choices at equal memory. Prefer the smaller grid if tiny-spot recall survives and throughput improves.',
  },
  'model-mobilenet': {
    why: 'One spatial filter per channel finds local patterns once. A 1 × 1 layer reuses them in many output channels.',
    use: 'Start here for an on-device classifier with tight energy and memory limits. Benchmark the exact phone and runtime.',
    avoid:
      'A runtime with slow depthwise kernels can spend more time moving data than a well-optimized full convolution spends computing.',
    alternative:
      'A narrow conventional CNN mixes channels and space together. It may run faster on some chips despite doing more arithmetic.',
    symptom:
      'A phone model has far fewer multiply operations than its predecessor, yet frames still take 70 ms. The input size is fixed.',
    test: 'Time the spatial and 1 × 1 stages on the target phone.',
    distractor: 'Compare the parameter counts of the two exported models.',
    reason:
      'Weight counts miss memory traffic, runtime support and the cost of repeating channel mixing at every location.',
    result: 'The spatial filters take 6 ms. Pointwise mixing takes 49 ms, mostly in two wide blocks.',
    fix: 'Narrow those blocks first. Remeasure frame time after warm-up and compare validation accuracy on the phone’s camera feed.',
    challenge:
      'A 3 × 3 depthwise layer has 32 input maps and a pointwise layer creates 128 outputs. Which stage benefits from halving the output count?',
    answer:
      'Pointwise weights fall from 4,096 to 2,048. Spatial weights stay at 288. If timing barely changes, profile memory transfers before sacrificing more channels.',
  },
  'model-efficientnet': {
    why: 'Sharper inputs expose detail, extra channels describe more patterns, and depth combines them. Scaling these together can keep one resource from limiting the others.',
    use: 'Compare scaled variants when you can trade computation for accuracy across several device sizes.',
    avoid:
      'Upsampling a blurry camera feed creates extra positions without recovering detail lost at capture.',
    alternative:
      'Scale a single dimension experimentally when the bottleneck is clear. This simplifies deployment but may leave another limit untouched.',
    symptom:
      'Moving from 160 to 320 pixels per side nearly quadruples early-layer work, yet tiny serial numbers remain unreadable.',
    test: 'Compare true high-resolution crops with enlarged low-resolution crops of identical labels.',
    distractor: 'Increase depth and width on the same enlarged images.',
    reason:
      'More capacity on identical blurry inputs does not establish whether the camera recorded the strokes.',
    result:
      'True 320-pixel crops reach 92% accuracy. Enlarged 160-pixel crops stay near 68% with the same model.',
    fix: 'Capture more real detail or crop before reducing resolution. Compare accuracy by character size and include capture time in the budget.',
    challenge:
      'Your device can double spatial work but must keep width and depth fixed. Is increasing both image sides by 50% feasible?',
    answer:
      'At fixed stride, 1.5² gives roughly 2.25 times the work. Try a factor near 1.4. Use measured latency if rounding or fixed costs change the decision.',
  },
  'model-convnext': {
    why: 'A wide filter scans each channel separately. Mixing channels afterward lets a block use broad context without a full wide filter for every channel pair.',
    use: 'Try ConvNeXt as a convolutional backbone when nearby texture and the surrounding region both help classify an image.',
    avoid: 'A wider kernel adds work even when the available crop cuts off the surrounding evidence.',
    alternative:
      'Dilated convolution reaches farther with fewer sampled positions. Sparse sampling can miss a narrow mark between taps.',
    symptom:
      'Tiles cut from a large fabric scan show seams in the predicted defect map. Errors cluster near crop borders after widening the filters.',
    test: 'Score the same pixels at a crop edge and near its center.',
    distractor: 'Add more channels to the final pointwise layer.',
    reason:
      'Extra channel mixing cannot reveal whether a prediction changed because its surrounding pixels were missing.',
    result: 'The same thread scores 0.18 at the tile edge and 0.91 when surrounded by real fabric.',
    fix: 'Use overlapping tiles and keep only their centers. Increase overlap until seam errors stabilize, then check total processing time.',
    challenge:
      'At fixed width, what happens to block cost when a 7 × 7 depthwise filter becomes 3 × 3? Would you expect a fivefold speedup?',
    answer:
      'Spatial weights fall from 49 to nine per channel. The mixing layers keep their cost. Only expect a large speedup if profiling shows spatial work dominates.',
  },
  'model-cbam': {
    why: 'A channel gate selects useful kinds of evidence. A spatial gate then selects useful locations, so a response must survive both decisions.',
    use: 'Try this small addition to an existing CNN when clutter activates the same features as the object.',
    avoid:
      'If a rare clue is suppressed across its whole channel, the spatial gate cannot amplify it back above its original strength.',
    alternative:
      'A spatial gate alone preserves every channel at a selected location. It cannot selectively mute a distracting texture at that spot.',
    symptom:
      'A classifier now ignores most background scratches but misses faint cracks. Before attention, a crack detector still responds strongly at the correct pixel.',
    test: 'Record that response before and after each gate on faint cracks.',
    distractor: 'Inspect the final spatial heatmap for every missed image.',
    reason: 'A spatial map alone hides how much signal the channel gate already removed.',
    result: 'A response of 0.8 becomes 0.04 after channel selection and 0.036 after spatial selection.',
    fix: 'Compare a spatial-only version with both gates. Keep the simpler one if faint-crack recall recovers without an unacceptable increase in false alarms.',
    challenge:
      'A logo always occurs in a corner during training. How would you check whether attention learned the logo or its position?',
    answer:
      'Move the same logo between corners on matched backgrounds and remove it from the original corner. If predictions follow the corner, vary its position during training and retest.',
  },
  'model-vit': {
    why: 'Attention lets distant image patches exchange information in a single layer. Position signals tell the model how those pieces fit together.',
    use: 'Try a pretrained vision transformer when relationships across an entire image matter and the patch grid fits your memory budget.',
    avoid:
      'Fine grids get expensive quickly. Halving patch width in both directions quadruples the token count and multiplies dense attention pairs by sixteen.',
    alternative:
      'Swin limits comparisons to windows, saving work at high resolution. Distant regions may need several layers to communicate.',
    symptom:
      'A board inspector distinguishes red and blue plugs but fails when their left-right order determines the label. The new patch encoder omitted position signals.',
    test: 'Swap two complete patch tokens and compare the pooled prediction.',
    distractor: 'Increase the number of attention heads with positions still omitted.',
    reason:
      'More heads can compare content in more ways. They still have no coordinates for deciding which plug is on the left.',
    result:
      'With dropout off, swapping the two tokens leaves the class score unchanged to six decimal places.',
    fix: 'Attach position information to each grid location before attention and retrain. Test pairs that differ only in left-right order.',
    challenge:
      'A satellite tile doubles in width and height at fixed patch size. How does global attention cost change? How could you keep fine detail on a budget?',
    answer:
      'Four times as many patches create sixteen times as many patch pairs. Try local windows. Restore some global comparisons if labels depend on widely separated landmarks.',
  },
  'model-swin': {
    why: 'Local windows limit each patch’s comparisons. Shifting the next set of windows gives neighboring regions a route to exchange information.',
    use: 'Use shifted windows for large images where local detail matters and you need features at several resolutions.',
    avoid:
      'If a shallow network must compare opposite corners immediately, a sequence of local windows may leave them disconnected.',
    alternative:
      'A ViT with global attention connects all patches directly. The number of pair comparisons grows quadratically with the token count.',
    symptom:
      'A road vanishes when it crosses a window boundary in a custom two-block stage. Both blocks report the same window assignments.',
    test: 'Trace the two road tokens’ window IDs through both blocks.',
    distractor: 'Double the attention heads inside each existing window.',
    reason:
      'Additional heads only see tokens assigned to the same window. They cannot create a missing connection across windows.',
    result:
      'Adjacent interior tokens fall into separate windows twice. The intended shift in the second block is zero.',
    fix: 'Restore the second shift and its boundary mask. Check that the road connects while unrelated opposite image edges stay separate.',
    challenge:
      'You double both sides of a token grid and keep the window size fixed. How does this change pair counts, and what could still become harder?',
    answer:
      'There are four times as many windows, each with the same pair count. Global relationships span more windows. Add a coarser stage if distant comparisons deteriorate.',
  },
  'model-yolo': {
    why: 'A shared pass over the image estimates object locations and classes together. Many candidate boxes reuse the same visual features.',
    use: 'Choose a one-stage detector for counting and locating moving objects when every frame has a tight processing deadline.',
    avoid:
      'A bounding rectangle includes background. It cannot tell you the exact area or contour of an irregular object.',
    alternative:
      'Instance segmentation predicts a separate pixel mask per object. It handles outlines but usually requires more detailed annotations.',
    symptom:
      'The detector counts one bicycle when two overlap. Both bicycles have high-scoring boxes before duplicate removal.',
    test: 'Match boxes to both bicycles before and after duplicate removal.',
    distractor: 'Lower the confidence cutoff and recount the final boxes.',
    reason:
      'Both candidates already score highly. A lower cutoff does little to reveal which box the overlap rule removed.',
    result: 'The two correct boxes overlap by 0.62 IoU. Suppression at 0.50 discards the second one.',
    fix: 'Try a higher suppression threshold or soften the score penalty. Measure missed pairs and duplicate counts on isolated bicycles too.',
    challenge:
      'A recycling line needs to count cans and estimate the belt area covered by crushed metal. Would one box detector solve both tasks?',
    answer:
      'Boxes can support counts, but crushed shapes leave background inside them. Measure area error against hand-drawn masks. Add segmentation if that error exceeds tolerance.',
  },
  'model-unet': {
    why: 'The encoder gathers context by shrinking the image. Matching skip connections give the decoder fine coordinates as it rebuilds a pixel map.',
    use: 'Choose U-Net when a prediction needs both the identity of a region and its precise outline, such as a river in a satellite image.',
    avoid:
      'A single foreground mask merges touching objects of the same class. It cannot reliably tell you how many individuals touch.',
    alternative:
      'An instance segmentation model separates objects, but you must label individual instances or provide another separation signal.',
    symptom:
      'A map model has excellent overlap on wide rivers yet marks every bank two pixels east. The bias starts after a crop change.',
    test: 'Pass a marked grid through the image and mask transforms together.',
    distractor: 'Raise the loss weight assigned to pixels near the banks.',
    reason:
      'Weighting inaccurate targets more strongly can reinforce an offset. A grid exposes coordinate errors before fitting.',
    result:
      'The mask crop starts two columns earlier than the input crop, placing its marks two columns farther right.',
    fix: 'Share the same crop coordinates, resize categorical masks with nearest neighbors and retrain. Verify grid alignment and boundary error on thin rivers.',
    challenge:
      'A field map has 98% background. A model scores 98% pixel accuracy but finds no hedges. How would you compare two replacements?',
    answer:
      'Measure hedge overlap and recall on separate fields, then inspect thin sections. If those improve while boundaries wander, add a boundary score before choosing.',
  },
  'model-sam': {
    why: 'An expensive encoder describes the image once. A lighter decoder combines that description with each click or box to refine a mask.',
    use: 'Use promptable segmentation when someone can point to the desired object and correct an ambiguous first selection.',
    avoid:
      'An unattended inventory process needs a way to propose objects and assign categories. A click-driven mask alone supplies neither workflow.',
    alternative:
      'A supervised U-Net can label a fixed foreground class automatically. It needs matching training masks and is less flexible about new targets.',
    symptom:
      'On a fixed photo every new click takes as long as the first one, even though only the prompt coordinates change.',
    test: 'Count image encoder calls during five clicks on one photo.',
    distractor: 'Compare the number of foreground pixels in all five masks.',
    reason:
      'Mask size says little about repeated image processing. Encoder calls directly reveal whether the saved image features are reused.',
    result:
      'Five prompts trigger five image encodings. The encoder takes 420 ms and each mask decode takes 18 ms.',
    fix: 'Cache features by image and preprocessing settings. Verify one encoding for repeated clicks, then change photos and check that the cache refreshes.',
    challenge:
      'A user clicks a leaf and gets the whole plant. Would you retrain the encoder, add a prompt or change the image? Explain your next check.',
    answer:
      'Add a box around the leaf or a negative click on a sibling. If precise prompts still fail across many images, compare a closer crop and a domain-specific model.',
  },
  'model-rnn': {
    why: 'Reusing the same update at every step lets a short state summarize a stream of arbitrary length without storing the entire history for inference.',
    use: 'Try a simple recurrent model for a short repeating pattern on a device that receives one measurement at a time.',
    avoid:
      'When decisions depend on distant events, repeated small derivatives can weaken the training signal long before it reaches the useful event.',
    alternative:
      'A GRU learns how much previous state to retain. The additional gates cost more operations per time step.',
    symptom:
      'A toy reader follows a color instruction after three filler symbols but guesses after thirty. Both sequences contain the same instruction and final query.',
    test: 'Vary only the gap and measure sensitivity to the first symbol.',
    distractor: 'Clip large gradients at a smaller threshold and retrain.',
    reason:
      'Clipping limits large updates. It cannot establish whether the first symbol’s influence has already faded.',
    result:
      'The gradient magnitude at the instruction falls from 0.24 at three steps to 0.00003 at thirty.',
    fix: 'Try a gated memory and ensure training spans the gap. Compare accuracy and early gradients at each distance on fresh sequences.',
    challenge:
      'A vibration monitor needs the last four readings and has no long-term dependencies. Would you start with a recurrent state?',
    answer:
      'Start with a four-reading window and a small classifier. It is easy to inspect. Try recurrence if longer history consistently improves a future time split.',
  },
  'model-lstm': {
    why: 'A separate cell can carry a value while the output gate hides it. Later inputs can expose that memory without having to recreate it.',
    use: 'Try an LSTM when a streaming forecast needs an earlier event after an unpredictable quiet interval.',
    avoid:
      'A carried state can contaminate predictions when a batch slot changes from one independent stream to another.',
    alternative:
      'A GRU uses one visible state and fewer gates. It can reduce step cost, though storage and exposure are less independent.',
    symptom:
      'A meter’s first forecast changes depending on which building occupied its batch slot last. Identical readings give different predictions after shuffling buildings.',
    test: 'Replay the same building with both recurrent states reset at entry.',
    distractor: 'Increase the forget gate bias across all buildings.',
    reason:
      'A bias changes memory length everywhere. Resetting at one boundary isolates information carried over from an unrelated series.',
    result:
      'The first forecast varies by 14 units with carried states and by less than 0.01 after resetting both states.',
    fix: 'Clear hidden and cell states at building changes. Preserve them across continuous chunks of one building and retest several stream orders.',
    challenge:
      'A long recording is divided into ten chunks to fit memory. Should every chunk begin with an empty cell? What does detaching the state change?',
    answer:
      'Carry state across consecutive chunks of one recording. Detaching preserves its value but cuts gradient history. If distant cues remain unlearned, compare longer training chunks.',
  },
  'model-gru': {
    why: 'A GRU blends a proposed state with its existing memory. The reset gate changes how much of the past shapes that proposal.',
    use: 'Try it for a streaming task that needs selective memory but has little time per step for a larger recurrent model.',
    avoid:
      'A single state must both hold old evidence and serve as the output. Separate control may matter when a stored signal must remain hidden.',
    alternative:
      'An LSTM adds a cell and output gate. It offers separate control of storage and exposure while adding parameters at the same width.',
    symptom:
      'A hand-coded GRU reacts fastest when its documented retention gate is near one. The reference implementation barely moves at that setting.',
    test: 'Hold the proposal fixed and try retention values zero and one.',
    distractor: 'Plot the reset gate averages across a longer training run.',
    reason:
      'The reset gate influences the proposal. Freezing the proposal isolates how the two states are combined.',
    result:
      'At retention one the code returns the proposal, −0.4. At zero it returns the previous value, 0.8.',
    fix: 'Align the gate convention with the reference. Use retention times old state plus its complement times proposal. Verify both endpoints and an intermediate value.',
    challenge:
      'A sensor reports rare true jumps among brief spikes. Would a high fixed retention fraction solve the problem? Design a check.',
    answer:
      'It can smooth spikes but also delay genuine changes. Measure false triggers on isolated spikes and delay on sustained jumps. Try learned retention if a fixed setting fails either limit.',
  },
  'model-wavenet': {
    why: 'Causal filters read earlier samples. Increasing the spacing of their taps lets successive layers combine distant rhythms while preserving sample-level timing.',
    use: 'Try dilated causal convolutions for a signal whose next value depends on both nearby detail and a bounded history.',
    avoid:
      'Generating one sample at a time can miss a real-time deadline even if the model trains efficiently on whole sequences.',
    alternative:
      'A parallel waveform generator produces many samples at once. It can lower latency but needs a different training objective or teacher.',
    symptom:
      'A model predicts a repeating pulse every 100 samples poorly. Its six two-tap layers use dilations 1, 2, 4, 8, 16 and 32.',
    test: 'Calculate the oldest input reachable from the current output.',
    distractor: 'Increase each filter bank from 32 channels to 64.',
    reason:
      'Extra channels describe more patterns at reachable times. They cannot expose samples outside the current history.',
    result:
      'The six offsets sum to 63. Including the current input gives 64 samples, too short for a full period.',
    fix: 'Add a two-tap layer with dilation 64 to reach 128 samples. Compare errors at the next pulse and verify that future inputs cannot affect earlier outputs.',
    challenge:
      'A forecaster looks excellent offline but fails live. How could you detect accidental access to future samples without retraining?',
    answer:
      'Change only the suffix and rerun in evaluation mode. Earlier outputs should match. If they change, inspect padding and window normalization. If stable, check live input alignment.',
  },
  'model-mamba': {
    why: 'Input-dependent updates decide what enters a compact running state. The model can carry selected evidence forward without saving a separate attention entry for every token.',
    use: 'Try selective state updates for long streams when inference memory must stay bounded as more observations arrive.',
    avoid:
      'A fixed-size summary may struggle to retrieve any arbitrary item from a growing collection of unrelated keys and values.',
    alternative:
      'Attention can revisit individual cached tokens directly. Its cache grows with sequence length, increasing memory demand during generation.',
    symptom:
      'A streaming reader recalls the opening tag through thousands of blanks but forgets it after a few dozen unrelated tags in the same length of text.',
    test: 'Hold length fixed and replace blanks with increasing numbers of tags.',
    distractor: 'Double the overall sequence length and the tag count together.',
    reason:
      'Changing both factors confounds elapsed distance with interference from other information written to the state.',
    result:
      'At 2,000 tokens, recall is 96% with two extra tags and 43% with sixty, even with the same query position.',
    fix: 'Train with competing tags and compare a larger state against an explicit lookup table. Retest across tag counts under the same memory limit.',
    challenge:
      'A logger must report a rolling average and return the exact value associated with any past record ID. Would you use one learned state for both?',
    answer:
      'Use a running calculation for the average and an indexed store for exact retrieval. Reconsider a learned summary for approximate trends if exact records are no longer required.',
  },
  'model-word2vec': {
    why: 'Words that predict similar neighbors receive similar training feedback. Their learned vectors can reveal related terms even when those terms rarely occur together.',
    use: 'Try static word vectors to find vocabulary neighbors in a specialized corpus when fast lookup and a small serving footprint matter.',
    avoid:
      'A single vector combines every meaning of the same spelling. The context of a new sentence cannot change that stored vector.',
    alternative:
      'A contextual encoder such as BERT can separate meanings using nearby words. It must process the surrounding text for each occurrence.',
    symptom:
      'A catalog groups the musical instrument “bass” with fishing gear. The training corpus contains product descriptions from both departments.',
    test: 'Compare the target vector for “bass guitar” and “bass fishing”.',
    distractor: 'Increase the vector size and train on the combined catalog again.',
    reason:
      'A wider table still returns one row per spelling. Looking at both phrases reveals whether the representation can change with context.',
    result:
      'The two occurrences retrieve the same row. Their cosine similarity is exactly one despite the different product meanings.',
    fix: 'Represent the entire phrase or use a contextual encoder. Evaluate instrument and fishing queries separately, including ambiguous terms unseen during tuning.',
    challenge:
      'An offline search tool needs suggestions for rare product codes that never appear in training. Would you keep a word lookup table?',
    answer:
      'Try character fragments if related codes share meaningful prefixes. For arbitrary identifiers use exact catalog lookup. Check suggestions on codes introduced after training.',
  },
  'model-transformer': {
    why: 'The encoder builds a source representation. At each output step the decoder can retrieve different source details, so translation need not fit into one fixed summary.',
    use: 'Choose an encoder-decoder transformer when the entire input is available and output steps need different parts of that input.',
    avoid:
      'A bidirectional source encoder expects future source tokens. It needs adaptation for strict live translation with limited delay.',
    alternative:
      'A streaming recurrent encoder updates on incoming words with bounded state. It can start sooner but may lose details from distant source positions.',
    symptom:
      'A translator gives different first words for the same sentence when it shares a batch with a longer sentence. Dropout is off and decoding is deterministic.',
    test: 'Append only padding tokens and compare the first output scores.',
    distractor: 'Increase the number of candidate translations kept during decoding.',
    reason:
      'Search width changes which sequences survive. Comparing the first scores tests whether padding already changes the model’s evidence.',
    result:
      'The first word’s probability falls from 0.83 to 0.37 as padding grows. Cross-attention assigns 41% of its weight to padded positions.',
    fix: 'Mask padded keys in both the encoder and decoder cross-attention. Check identical first scores and translations across several batch shapes.',
    challenge:
      'A translator receives a complete source sentence. Which words may a decoder use to predict its third output word during training?',
    answer:
      'Allow the whole source and the first two target words plus the start token. If the source arrives live, limit its visible prefix and measure the accuracy cost of lower delay.',
  },
  'model-bert': {
    why: 'Hiding selected words creates a prediction task where clues from either side can help. The resulting token representation depends on its sentence.',
    use: 'Use an encoder for labeling completed text, such as identifying product names whose meanings depend on nearby words.',
    avoid:
      'A task that must predict the next word before it arrives cannot rely on clues from the right.',
    alternative:
      'A causal decoder learns to predict from a prefix. It supports generation directly, though each token loses access to later context.',
    symptom:
      'A ticket classifier misses urgent requests in long messages. The word indicating urgency usually appears near the end, and the tokenizer keeps only the first 128 tokens.',
    test: 'Inspect retained tokens and score messages with the same clue moved earlier.',
    distractor: 'Give urgent examples more weight in the classification loss.',
    reason:
      'Weighting changes how strongly a mistake matters. It cannot recover evidence removed before the model receives the text.',
    result:
      'The clue disappears from 36 of 40 missed messages. Moving it inside the retained prefix restores 31 predictions.',
    fix: 'Keep both ends or score overlapping chunks and combine their evidence. Check recall by message length and inspect false alarms on quoted urgent text.',
    challenge:
      'An editor proposes filling a missing product name inside a completed description and generating a free-form paragraph afterward. Which model would you test for each part?',
    answer:
      'A masked encoder can rank a shortlist of single-token names using both sides. Try a causal decoder for continuation. Revisit the first choice if most names span many tokens.',
  },
  'model-gpt': {
    why: 'A triangular attention mask hides later inputs. Shifting targets by one token lets every position learn a next-token prediction in the same training pass.',
    use: 'Choose a causal decoder when a system must complete an unfinished sequence or produce variable-length text from a prompt.',
    avoid:
      'A fluent continuation can invent details. A changing catalog or an exact calculation needs a reliable source of truth.',
    alternative:
      'A retrieval system can return verified catalog entries cheaply and update them immediately. It needs another component for flexible prose.',
    symptom:
      'A miniature language model reaches near-zero loss in minutes. During generation it repeatedly emits the last prompt token.',
    test: 'Print input and effective target IDs at each scored position.',
    distractor: 'Raise sampling temperature to encourage a wider range of outputs.',
    reason:
      'Sampling controls what happens after training. Comparing IDs exposes whether the model was rewarded for copying the visible token.',
    result:
      'The effective targets repeat the inputs at every position. The loss receives no one-token shift.',
    fix: 'Shift exactly once, accounting for any shift inside the loss function. Verify the pairs on a three-token example and test held-out continuation loss.',
    challenge:
      'A training batch contains prompts and answers, but you want to score answers only. Should you hide the prompt from attention?',
    answer:
      'Keep prompt tokens visible as context and exclude their targets from the loss. Check that the final prompt position still predicts the first answer token. Include prompt loss only if modeling prompts also matters.',
  },
  'model-llama': {
    why: 'Grouped-query attention shares stored keys and values across several query heads. Each head still asks its own question while fewer vectors remain in memory.',
    use: 'Consider a Llama variant with grouped queries when long chats or many concurrent users make the key-value cache expensive.',
    avoid:
      'Sharing key-value heads leaves model weights in place. It cannot by itself solve a memory failure that occurs while loading the weights.',
    alternative:
      'Weight quantization can shrink the loaded model. It may reduce accuracy and leaves the cache unchanged unless that cache is quantized separately.',
    symptom:
      'A chat service fits when idle, then runs out of memory halfway through several long conversations. New short conversations fit again after those sessions end.',
    test: 'Log memory against active cached tokens at a fixed batch size.',
    distractor: 'Compare the on-disk sizes of two model checkpoints.',
    reason:
      'Checkpoint size captures a fixed cost. It does not show how the per-token cache expands during conversation.',
    result:
      'At fixed concurrency, doubling cached length from 2,000 to 4,000 doubles cache memory while the weights stay fixed.',
    fix: 'Cap total live tokens or benchmark a compatible checkpoint with fewer key-value heads. Compare peak memory, long-context recall and response delay.',
    challenge:
      'Two models have 32 query heads. One stores 32 key-value heads and the other stores eight. How much memory can you save at a fixed chat length?',
    answer:
      'At equal layers, head size and precision, the second cache occupies one quarter as much. Measure the whole service before forecasting capacity. Fixed weights can dominate short chats.',
  },
  'model-moe': {
    why: 'A router sends each token to a few expert networks. Different tokens can use different parameters without running the full collection on each token.',
    use: 'Try sparse experts when extra model capacity matters and the hardware can store all experts and move tokens between them efficiently.',
    avoid:
      'A small device may lack space for idle experts. Uneven traffic can also overload one worker while others wait.',
    alternative:
      'A dense feed-forward layer gives every token the same path. It simplifies scheduling but uses the whole layer on every token.',
    symptom:
      'Mean processing time looks fine, yet batches of spreadsheet text take four times longer. All workers have the same hardware.',
    test: 'Compare token counts and waiting time per expert by batch type.',
    distractor: 'Measure the average number of active experts per token.',
    reason:
      'Every token can choose two experts while almost every token chooses the same two. An average hides that concentration.',
    result:
      'With eight experts, one receives 62% of the assignments on spreadsheet batches. Other workers finish early and wait.',
    fix: 'Test a load-balancing penalty during training or replicate a busy expert when serving. Track slow-batch latency, routing overflow and spreadsheet accuracy.',
    challenge:
      'A device can hold 6 billion parameters. An eight-expert layer has 1 billion parameters per expert and runs two at a time. Can it reside entirely on device?',
    answer:
      'The experts alone require space for 8 billion parameters. Try a smaller dense model or lower precision. Consider streaming experts only if measured transfers meet the delay budget.',
  },
  'model-vae': {
    why: 'The encoder predicts a distribution of codes per example. A penalty encourages overlap with a common prior so the decoder can also use newly sampled codes.',
    use: 'Try a variational autoencoder when you need a compact representation and want to explore smooth variations of existing examples.',
    avoid:
      'A strong penalty can make the code nearly independent of the input. Fine distinctions may vanish even when generated samples look plausible.',
    alternative:
      'A plain autoencoder can favor faithful reconstruction. Arbitrary samples between its codes have fewer guarantees of decoding into usable examples.',
    symptom:
      'A handwriting model reconstructs nearly the same digit for every input. The penalty measuring distance from the prior has fallen almost to zero.',
    test: 'Shuffle codes between examples and compare reconstruction error.',
    distractor: 'Draw more samples from the prior and rank their sharpness.',
    reason:
      'Sample quality alone cannot tell you whether a reconstruction uses information about the particular input.',
    result:
      'Shuffling the codes changes mean reconstruction error by less than 0.1%. Most encoded distributions look like the shared prior.',
    fix: 'Try increasing the penalty gradually from a small value. Retest code shuffling and inspect both reconstructions and fresh samples for lost detail.',
    challenge:
      'An archive needs exact recovery of every scanned mark and also wants synthetic handwriting for practice. Would you use one latent code for both?',
    answer:
      'Keep lossless originals for exact recovery and train a generator separately. If small errors become acceptable, compare compressed reconstructions on rare marks before replacing any storage method.',
  },
  'model-gan': {
    why: 'A discriminator learns which patterns distinguish generated samples from real ones. Its feedback gives the generator a learning signal without a single correct output per draw.',
    use: 'Consider a GAN for fast one-pass generation when you have many representative examples and can monitor sample variety during training.',
    avoid:
      'A generator can fool the discriminator with a few convincing patterns. Missing rare cases matters when the samples must represent a diverse population.',
    alternative:
      'A diffusion model learns to reverse noise at many strengths. Sampling normally takes several passes, increasing latency per image.',
    symptom:
      'A texture generator makes sharp wood grain. A contact sheet from 200 random seeds shows nearly identical knots in the same places.',
    test: 'Compare feature distances across seeds against distances between real boards.',
    distractor: 'Track the average discriminator score on another batch of generated boards.',
    reason:
      'A high average score can come from repeating one convincing board. Distances expose a shortage of distinct patterns.',
    result:
      'Most generated pairs are almost identical in feature space. Real boards span a broad range, and several grain types never appear.',
    fix: 'Verify that changing seeds actually changes the input noise. If it does, try a discriminator that compares samples within a batch. Recheck variety and sharpness.',
    challenge:
      'Two generators run equally fast. One draws exceptionally sharp common patterns, the other covers more rare patterns. Which would you use to augment a classifier?',
    answer:
      'Test both with equal sample counts on a classifier evaluated on real unseen boards. Prefer better rare-pattern recall unless it causes unacceptable errors on common patterns.',
  },
  'model-diffusion': {
    why: 'Adding known noise creates a supervised target at many corruption levels. Repeated small denoising steps can turn a random starting point into a structured sample.',
    use: 'Choose diffusion when you want varied samples or controlled edits and can afford multiple model calls per output.',
    avoid:
      'A long reverse schedule can miss interactive deadlines. The sampler must also interpret the model’s prediction using the convention it learned.',
    alternative:
      'A GAN can generate an image in one pass. Its competing training objectives require careful checks for instability and missing patterns.',
    symptom:
      'Generated images turn into bright static after a sampler change. The same trained network and random seed worked with the previous sampler.',
    test: 'Reconstruct a known clean value using its exact injected noise.',
    distractor: 'Train the same network for longer on higher-resolution images.',
    reason:
      'Supplying the exact noise removes prediction error. A failure then points to the reconstruction calculation or schedule.',
    result:
      'For a noisy value of 0.7 made from 0.8 times the clean value plus 0.6 times noise of 0.5, the new code returns 0.4 instead of 0.5.',
    fix: 'After subtracting the noise term, divide by the clean coefficient. Test several known noise levels before comparing generated samples again.',
    challenge:
      'A drawing tool needs a preview in 150 ms. Each denoising call takes 12 ms and other work costs 30 ms. What would you test first?',
    answer:
      'At most ten calls fit with no margin. Test a compatible shorter schedule under load. If detail collapses, try a smaller preview and reserve longer sampling for the final image.',
  },
  'model-gcn': {
    why: 'Graph convolution mixes each node’s features with neighboring features along known links. Degree normalization limits how much high-degree nodes dominate the aggregate.',
    use: 'Try it when connected nodes tend to share useful information, such as neighboring road segments experiencing the same traffic wave.',
    avoid:
      'Repeated mixing can blur distinctions. If links mostly join opposite classes, averaging can remove the signal that labels the node.',
    alternative:
      'A per-node classifier avoids harmful mixing and is inexpensive. It loses evidence that exists only in the connections.',
    symptom:
      'A station classifier improves with one graph layer, then predicts nearly the same class everywhere after six. Its input readings vary substantially.',
    test: 'Measure distances between station features after each graph layer.',
    distractor: 'Train the six-layer classifier for twice as many epochs.',
    reason:
      'Longer training cannot show where the distinctions disappear. Layer-by-layer distances expose whether repeated aggregation makes stations alike.',
    result:
      'Median distance between station representations falls from 1.2 after one layer to 0.03 after six, including pairs with different labels.',
    fix: 'Try fewer mixing steps or a shortcut carrying the original features. Compare distance and classification accuracy on held-out stations.',
    challenge:
      'In a shopping graph each edge links a buyer to a product. Would you directly average every neighbor’s raw features to classify buyers?',
    answer:
      'Buyer and product features have different meanings. Learn a product-to-buyer transformation or compare buyers through shared products. Keep graph information only if a future split beats a buyer-only baseline.',
  },
  'model-gat': {
    why: 'A learned score gives each incoming neighbor a share of the message. Softmax normalizes the shares over the neighbors available to one receiving node.',
    use: 'Try graph attention when neighbors differ in reliability and their observed features help identify which messages deserve more weight.',
    avoid:
      'Large neighborhoods require many edge scores. A high attention weight alone cannot establish that a neighbor caused a prediction.',
    alternative:
      'A graph convolution with fixed degree weights is cheaper and simpler. It cannot selectively downweight a faulty sensor from its current reading.',
    symptom:
      'Adding a disconnected group of sensors changes the original group’s predictions in evaluation mode. The graph contains no links between groups and uses no global pooling.',
    test: 'Sum incoming attention weights separately for each receiving sensor.',
    distractor: 'Increase the number of attention heads and compare overall accuracy.',
    reason:
      'Adding heads can repeat the same normalization error. A local sum directly checks whether unrelated edges compete for weight.',
    result:
      'After adding the disconnected group, the original sensor’s incoming shares sum to 0.42. All edges in the entire graph sum to one.',
    fix: 'Apply softmax separately for each destination and head. Verify unit sums on nodes with incoming edges and unchanged predictions when disconnected groups are added.',
    challenge:
      'One sensor receives 90% of the attention weight. Can you remove every other sensor to save bandwidth? Design a check.',
    answer:
      'Compare held-out errors after hiding lower-weight readings, including periods when the main sensor fails. Keep backups if rare failures grow, even when average error barely changes.',
  },
  'model-simclr': {
    why: 'Two altered views of one photo provide a matching pair without labels. Comparing them against other images rewards features that survive the chosen transformations.',
    use: 'Use contrastive pretraining when unlabeled images are abundant and you can create views that preserve the distinction you care about.',
    avoid:
      'Color jitter can erase a ripeness signal. A crop can remove a tiny defect. Matching such views teaches the model to ignore useful evidence.',
    alternative:
      'A supervised classifier uses explicit labels to define important differences. It needs more labeled examples but avoids guessing which variations are harmless.',
    symptom:
      'Fruit embeddings group apples by shape but confuse green and red varieties. Pretraining often converts one view of each apple to grayscale.',
    test: 'Compare frozen features trained with and without grayscale augmentation.',
    distractor: 'Double the number of unrelated apples in each contrastive batch.',
    reason:
      'More comparisons still reward matching gray and colored copies. Removing grayscale isolates the transformation that may hide variety.',
    result:
      'With the same labeled examples and linear classifier, color-based accuracy rises from 58% to 86% without grayscale. Shape accuracy changes by one point.',
    fix: 'Keep color informative and vary only realistic lighting. Check variety accuracy across cameras and illumination levels on unseen orchards.',
    challenge:
      'A wildlife dataset contains consecutive frames of the same animal. What could go wrong if frames from one burst appear as unrelated examples in a batch?',
    answer:
      'The objective can push matching animals apart. Sample one frame per burst or use verified shared identity as a positive pair. Compare retrieval on separate encounters.',
  },
  'model-clip': {
    why: 'Paired images and text teach two encoders to place matching descriptions and pictures near each other. A new label can be represented by a sentence.',
    use: 'Try CLIP for image search or a first classifier when categories change often and you have descriptive names but few labels.',
    avoid:
      'A ranking among supplied captions always has a winner. Even an irrelevant image can get a confident-looking relative score.',
    alternative:
      'A supervised classifier trained on representative known and unrelated images needs labels but can learn a task-specific rejection rule.',
    symptom:
      'A photo of an empty shelf gets a 96% score for “mug” when the only candidates are “mug” and “plate”.',
    test: 'Keep the image fixed and add plausible empty-shelf captions.',
    distractor: 'Increase the score multiplier before normalizing the original two captions.',
    reason:
      'A larger multiplier sharpens the existing ranking. Changing the candidate set reveals whether an important alternative was missing.',
    result:
      'The original mug similarity is unchanged, yet its normalized share falls below 5% once “an empty shelf” is available.',
    fix: 'Include realistic background descriptions and tune a rejection threshold on held-out unrelated photos. Track false matches as well as correct product retrieval.',
    challenge:
      'An archive contains photos of bats and baseball bats. Would you use “bat” for both search categories? How would you test the wording?',
    answer:
      'Try “a flying mammal” and “a wooden baseball bat” with several phrasings. Compare retrieval on labeled examples including ambiguous backgrounds. Train a small classifier if wording remains unstable.',
  },
}
