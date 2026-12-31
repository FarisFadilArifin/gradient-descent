import type { NumpyLesson } from './numpyLessons.ts'
import { dataSetup } from './digitSetup.ts'

function fill(code: string, ...answers: string[]) {
  let index = 0
  return { starter: code, solution: code.replace(/\.\.\./g, () => answers[index++]) }
}

export const digitDataLessons: NumpyLesson[] = [
  {
    idea: 'The switches gave our network two numbers. A picture can give it numbers too. Zoom in on a handwritten digit and you’ll find a grid of tiny squares called pixels. Each pixel holds one number that tells us how bright it is.',
    example:
      '0     black background\n128   medium gray\n255   white ink\n\n28 rows × 28 columns = 784 pixels',
    explain:
      'Start at the top left, at row 0 and column 0. Count rows downward and columns to the right. The last position in either direction is 27. In image[4, 9], 4 and 9 tell us where to look. The number we find there tells us how bright the pixel is. A value of 7 would mean very dark gray, even on a picture of a 2.',
    task: 'Make a fresh picture in Python. In np.zeros((28, 28)), the inner pair gives the size of the black grid. On the left of =, image[4, 9] tells Python where to write 255. After return, the same brackets read a value. Complete pixel and predict what happens when you swap 6 and 9.',
    ...fill(
      `import numpy as np

image = np.zeros((28, 28))
image[4, 9] = 255
image[6, 9] = 128

def pixel(image, row, column):
    return ...

print(pixel(image, 4, 9))
print(pixel(image, 6, 9))
print(pixel(image, 9, 6))`,
      'image[row, column]',
    ),
    hint: 'Inside one pair of square brackets, write the row name, a comma and the column name. Use both inputs passed to the function.',
    tests: `_grid = np.array([[5, 90, 255], [64, 0, 41], [22, 180, 19]])
for _r, _c in [(0, 1), (2, 0), (1, 2)]:
    _v = pixel(_grid, _r, _c)
    assert np.shape(_v) == () and _v == _grid[_r, _c], "Return one brightness value. Read the row first, then the column of the supplied image."`,
    takeaway:
      'You read 255, 128 and 0. The last pixel stayed black because you never wrote to row 9, column 6. Next, put all 784 brightness values into one row.',
  },
  {
    idea: 'Our earlier network expected one row of inputs per example. A digit already has 28 rows of its own. Flattening means reading across the first row, continuing across the next row and carrying on to the bottom. No pixels disappear.',
    example:
      'A tiny picture with two rows\n[0, 64, 255]\n[0, 32, 128]\n\nOne input row\n[0, 64, 255, 0, 32, 128]',
    explain:
      'Stack two of these tiny pictures and the shape is (2, 2, 3). Read it as two pictures, each with two rows of three pixels. That makes 12 numbers. We want one row per picture, so each new row needs 12 ÷ 2 = 6 places. The new shape is (2, 6).\n\nNumPy’s .reshape(rows, columns) keeps the values in order. In pictures.reshape(2, -1), the -1 asks NumPy to work out the missing size. For full digits it finds 28 × 28 = 784.',
    task: 'Write flatten for any number of pictures. Use len(pictures) to count them. First try two tiny images. Then check that three 28 by 28 images produce the shape (3, 784).',
    ...fill(
      `import numpy as np

def flatten(pictures):
    return ...

tiny = np.array([
    [[0, 64, 255], [0, 32, 128]],
    [[9, 8, 7], [6, 5, 4]]
])
print(flatten(tiny))
print(flatten(np.zeros((3, 28, 28))).shape)`,
      'pictures.reshape(len(pictures), -1)',
    ),
    hint: 'Call .reshape on pictures. Keep the picture count as the first size and let -1 supply the second. Flattening the entire collection into one long list would erase the boundaries between pictures.',
    tests: `for _shape in [(3, 2, 4), (1, 28, 28), (4, 28, 28)]:
    _images = np.arange(np.prod(_shape)).reshape(_shape)
    _rows = flatten(_images.copy())
    assert np.shape(_rows) == (_shape[0], _shape[1]*_shape[2]), "Keep one row per image. Count the images with len(pictures)."
    assert np.array_equal(_rows, _images.reshape(len(_images), -1)), "Read across each row from left to right before continuing to the next row."`,
    takeaway:
      'The first six numbers belong to the first tiny image. The next six start a new row. For real digits, a single row holds 784 numbers, each always referring to the same position in a picture.',
  },
  {
    idea: 'MNIST is a collection of handwritten digits with answers. Each answer, called a label, tells us which digit the writer meant, from 0 through 9. Two people might draw a 4 differently. We want the network to recognize both as 4.',
    example:
      'images[12]  →  a 28 × 28 picture\nlabels[12]  →  its answer\n\nimages.shape  →  (6000, 28, 28)\nlabels.shape  →  (6000,)',
    explain:
      'Position 12 means the thirteenth picture. In images[12] you choose one whole grid. In images[12, 4, 9] you also choose a row and column to get one pixel. The comma in (6000,) means the labels have just one dimension, one answer per picture. Only the picture goes into the network. We use the answer to check its guess.\n\nThe supplied code opens a compressed file with gzip. The line with np.frombuffer reads its contents as whole numbers from 0 to 255 (np.uint8). The first 6,000 numbers are labels. The rest become 6,000 grids. Keep these lines as they are. We’ll unpack the colon in the next lesson.',
    task: 'Complete example_at. Return the picture and its matching label, in that order. At position 0, what do you expect picture.shape to print? Run it, check the label and try position 1. Which output changes?',
    ...fill(
      dataSetup +
        `

def example_at(images, labels, position):
    picture = ...
    answer = ...
    return picture, answer

picture, answer = example_at(images, labels, 0)
print("Picture size", picture.shape)
print("Label", answer)`,
      'images[position]',
      'labels[position]',
    ),
    hint: 'Use the same position inside both pairs of square brackets. You are choosing a whole image, so the picture needs only one index here.',
    tests: `_pictures = np.arange(24).reshape(4, 2, 3)
_answers = np.array([5, 1, 4, 9])
for _i in [1, 3, 0]:
    _picture, _label = example_at(_pictures, _answers, _i)
    assert np.array_equal(_picture, _pictures[_i]), "Use the requested position to take a whole picture from images."
    assert np.shape(_label) == () and _label == _answers[_i], "Look up one answer in labels using exactly the same position as the picture."
assert images.shape == (6000, 28, 28) and labels.shape == (6000,), "Keep all 6,000 pictures and their labels in the loaded arrays."`,
    takeaway:
      'The picture contains 784 brightness values. Its label is just one number. Keeping the pair together matters when we change the order for training.',
  },
  {
    idea: 'A model might remember the pictures it practices on. How can we tell whether it recognizes unfamiliar handwriting? Before training, set some examples aside and leave them out of every weight update.',
    example:
      'Training     positions 0 to 4999\nHeld out     positions 5000 to 5999\n\nimages[:5000]   first 5000 pictures\nimages[5000:]   remaining pictures',
    explain:
      'A slice selects a range. Try a cut of 3. With [:3] we start at the beginning and stop just before position 3, taking positions 0, 1 and 2. With [3:] we start at 3 and continue to the end. No example appears twice. Our file already puts the training examples first, so split both arrays at 5,000.\n\nThe line with default_rng(7) makes a random number generator. The 7 is a seed that lets us repeat the mix. Calling rng.permutation(3) shuffles three positions, using each once. If order is the array [2, 0, 1], pictures[order] picks the third, first and second pictures. What would go wrong if we left their labels in place?',
    task: 'Finish the two slices for held-out data. Then use the supplied order to shuffle the training pictures and labels together. Keep the last 1,000 examples in their original order. The checker also tries a smaller split.',
    ...fill(
      dataSetup +
        `

def split_pairs(images, labels, cut, order):
    train_images = images[:cut]
    train_labels = labels[:cut]
    held_images = ...
    held_labels = ...
    return ..., ..., held_images, held_labels

rng = np.random.default_rng(7)
order = rng.permutation(5000)
train_images, train_labels, held_images, held_labels = split_pairs(
    images, labels, 5000, order
)
print("Training", len(train_images))
print("Held out", len(held_images))
print("First three positions", order[:3])
print("Their labels", train_labels[:3])`,
      'images[cut:]',
      'labels[cut:]',
      'train_images[order]',
      'train_labels[order]',
    ),
    hint: 'For the held-out examples, put cut before the colon and leave the end empty. On the return line, use [order] once on train_images and once on train_labels.',
    tests: `_pictures = np.arange(36).reshape(6, 2, 3)
_answers = np.array([7, 2, 9, 8, 1, 5])
for _order in [np.array([2, 0, 3, 1]), np.array([1, 0])]:
    _cut = len(_order)
    _a, _b, _c, _d = split_pairs(_pictures.copy(), _answers.copy(), _cut, _order)
    assert np.array_equal(_c, _pictures[_cut:]) and np.array_equal(_d, _answers[_cut:]), "Use [cut:] for both held-out arrays and keep them in the original order."
    assert np.array_equal(_a, _pictures[_order]), "Use order to select the training pictures. Do not mix in held-out pictures."
    assert np.array_equal(_b, _answers[_order]), "Use the same order on the training labels as on the pictures."
assert len(train_images) == 5000 and len(held_images) == 1000, "Use 5,000 training and 1,000 held-out images for this course."`,
    takeaway:
      'If you shuffle pictures alone, a 5 could get the label 4. Reusing the same order keeps the answers attached. Reserve the held-out examples for the final check. To compare settings, set aside part of the training set for practice checks.',
  },
  {
    idea: 'Our switch inputs were 0 or 1. A pixel can be as large as 255. With hundreds of bright pixels, even small weights can produce large totals. Put the inputs on a predictable scale by dividing each brightness by 255.',
    example:
      'Black     0 / 255 = 0\nGray    128 / 255 ≈ 0.502\nWhite   255 / 255 = 1\n\n≈ means approximately equal.',
    explain:
      'This rescaling is called normalization. Suppose the brightest pixel in a picture is 128. Dividing by 128 would turn that gray into white. Dividing by 255 keeps it near 0.5 in every picture, including the ones you’ll draw. Labels stay whole numbers.\n\nCalling .astype(np.float32) makes a copy that can hold decimals. The 32 describes how much space each number uses. Dividing this table by 255 scales every entry at once. We call the result X_train for practice pictures and X_test for held-out pictures.',
    task: 'Build the network’s input table. Flatten one picture per row, convert the values to np.float32, then divide by 255. Use ordinary / for division. The setup already keeps training and held-out images separate.',
    ...fill(
      dataSetup +
        `

def prepare(pictures):
    rows = ...
    decimals = ...
    return ...

X_train = prepare(images[:5000])
X_test = prepare(images[5000:])
print("Training shape", X_train.shape)
print("Held-out shape", X_test.shape)
print("Brightness", X_train.min(), X_train.max())`,
      'pictures.reshape(len(pictures), -1)',
      'rows.astype(np.float32)',
      'decimals / 255',
    ),
    hint: 'Reuse .reshape(len(pictures), -1) from lesson 20. Call .astype(np.float32) on the rows. Divide that entire table by the fixed maximum 255. The calls .min() and .max() show the darkest and brightest values.',
    tests: `for _raw in [np.array([[[0, 128], [64, 255]], [[3, 8], [29, 90]]], dtype=np.uint8), np.array([[[0, 17, 85]]], dtype=np.uint8)]:
    _saved = _raw.copy()
    _x = prepare(_raw)
    assert np.shape(_x) == (len(_saved), _saved.shape[1] * _saved.shape[2]), "Keep one row per picture and one column per pixel."
    assert _x.dtype == np.float32, "Use .astype(np.float32) to store the decimal values."
    assert np.allclose(_x, _saved.reshape(len(_saved), -1) / 255), "Divide every brightness by 255, even when this particular image has no white pixel."
    assert np.array_equal(_raw, _saved), "Keep the original pictures unchanged. Convert a copy with .astype(np.float32)."
assert X_train.shape == (5000, 784) and X_test.shape == (1000, 784), "Keep the original split when preparing both tables."`,
    takeaway:
      'You now have a table of 5,000 training rows with 784 inputs each. Its labels still hold digits from 0 to 9. Next, you’ll create the weights that connect each of those inputs to a hidden layer.',
  },
]
