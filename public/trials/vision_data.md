# Fruits-360 photo subset

Photographs © 2017– Mihai Oltean, [Fruits-360 · 3-body problem](https://github.com/fruits-360/fruits-360-3-body-problem/tree/ecfb60edf32c421c821ce3a79d391109c99801ee), version 2026.06.18.3. These photos, the adapted subset and the displayed thumbnails are shared under [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/). The author is not affiliated with this course. The authorship, license and original acquisition procedure are documented in the [upstream README](https://github.com/fruits-360/fruits-360-3-body-problem/blob/ecfb60edf32c421c821ce3a79d391109c99801ee/README.md).

## What changed

The source contains rotating views of isolated apples, cherries and tomatoes against white. The source split puts different varieties in the training and test folders. This teaching subset contains 96 training and 32 held-out views of each class, including examples from all variety folders. Adjacent views can show the same object. Treat the counts as photographs, not as independent specimens. The task is more constrained than recognition in a natural scene.

The local archive `vision_data.npz` contains 16 × 16 RGB images reduced from 100 × 100 using Pillow's Lanczos resampling, with unsigned 8-bit channels. No model downloads or network requests are required for training. NumPy can read the archive with `allow_pickle=False`.

| Arrays | Contents |
| --- | --- |
| x, y | 288 training images and corresponding class IDs |
| t, l | 96 held-out images and corresponding class IDs |
| train_paths, test_paths | Original JPEG paths relative to the pinned repository, in corresponding image order |

IDs 0, 1 and 2 mean apple, cherry and tomato. To reconstruct the image arrays, read the JPEGs named by the two path arrays at the pinned revision, decode to RGB using Pillow 12.3.0 and resize with `Image.Resampling.LANCZOS`. Each photo has its original filename. No reduced image is duplicated between or within splits.

## Derived tasks

Segmentation uses an approximate foreground mask where at least one color channel is below 224 out of 255. The prompt-conditioned model gets one positive point at the pixel most distant from white. Localization first resizes each thumbnail to a side length between 9 and 15, places it on a white 16 × 16 canvas and fits an axis-aligned box around the same color rule. The two splits have separate fixed random generators. These labels are derived, not manually annotated. The one-object setup cannot evaluate detection in crowds or general-purpose segmentation.

