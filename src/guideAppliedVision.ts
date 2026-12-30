import { visionScenes } from './modelSceneVision'
import type { Guide } from './guideSpec'
import {
  type World,
  type Vec,
  arc,
  track,
  move,
  grid,
  deck,
  blue,
  teal,
  cyan,
  orange,
  navy,
  white,
  ice,
  gold,
  wing,
  butterfly,
  stack,
  chip,
  n,
} from './modelSceneKit'
import { swinPyramid, detector } from './guideKit'

// Raise the frame just above the picture. Short segments stay visible against the tile geometry.
function frame(g: World, p: Vec, w: number, d: number, c: string) {
  for (const s of [-1, 1]) {
    g.line(move(p, -w / 2, 0, (s * d) / 2), move(p, w / 2, 0, (s * d) / 2), c, 5, 1, 110)
    g.line(move(p, (s * w) / 2, 0, -d / 2), move(p, (s * w) / 2, 0, d / 2), c, 5, 1, 110)
  }
}
const roof = (x: number, z: number) => x >= 3 && x < 13 && z >= 3 && z < 13 && (x < 7 || z < 7)
function aerial(
  g: World,
  p: Vec,
  size: number,
  mode: 'house' | 'photo' | 'mask' | 'coarse' | 'combined',
  s = 1,
) {
  const coarse = mode === 'coarse'
  grid(
    g,
    p,
    coarse ? 4 : 16,
    size,
    (i, j) => {
      const x = coarse ? 4 * i : i,
        z = coarse ? 4 * j : j
      const edge = roof(x, z)
      if (mode === 'house' || mode === 'photo')
        return edge
          ? [
              mode === 'house' ? 48 + 9 * Math.min(x - 2, 14 - x, z - 2, 14 - z) : 10,
              (x + z) % 3 ? orange : gold,
            ]
          : [4, x === 14 || x === 15 ? navy : (x + 2 * z) % 7 ? '#73d1af' : '#4aaf91']
      if (mode === 'mask') return edge ? [18, blue] : [3, ice]
      let hits = 0
      for (let a = 0; a < 4; a++)
        for (let b = 0; b < 4; b++) if (roof(x - (x % 4) + a, z - (z % 4) + b)) hits++
      const score = (hits / 16) * (1 - s) + (edge ? s : 0)
      return [4 + score * 44, score > 0.65 ? blue : score > 0.18 ? teal : ice]
    },
    0.98,
  )
}
function windows(g: World, offset: number, side: number) {
  const p: Vec = [-127, 0, 0]
  butterfly(g, p, 360, 24)
  const ix = 3 + offset,
    iz = 3 + offset,
    step = 30
  const left = Math.floor(ix / side) * side - offset,
    top = Math.floor(iz / side) * side - offset
  for (let i = -offset; i < 12; i += side)
    for (let j = -offset; j < 12; j += side) {
      const x = Math.max(0, i),
        z = Math.max(0, j),
        w = Math.min(12, i + side) - x,
        h = Math.min(12, j + side) - z
      if (w && h)
        frame(
          g,
          move(p, (x + w / 2 - 6) * step, 16, (z + h / 2 - 6) * step),
          w * step - 4,
          h * step - 4,
          i === left && j === top ? cyan : blue,
        )
    }
  const focus = move(p, -75, 45 + 7 * Math.sin(3 * g.time), -75)
  g.ball(focus, 10, blue)
  for (let i = 0; i < side; i++)
    for (let j = 0; j < side; j++) {
      const end = move(p, (i + left - 5.5) * step, 17, (j + top - 5.5) * step)
      track(g, [end, focus], cyan, 2, (i + j) / 9)
    }
  const q: Vec = [245, 0, 0]
  arc(g, focus, move(q, -95, 15), 98, -30, blue)
  grid(g, q, side, 184, (i, j) => [
    i + left === 3 && j + top === 3 ? 46 : 14,
    i + left < 4 && j + top < 4 ? blue : teal,
  ])
  g.label(move(q, 0, 0, 145), offset ? 'New neighbors' : 'One window')
}
function uShape(g: World) {
  const points: Vec[] = [
    [-315, 98, 0],
    [-165, -20, 0],
    [0, -115, 0],
    [165, -20, 0],
    [315, 98, 0],
  ]
  for (let i = 0; i < 5; i++) {
    const k = Math.abs(i - 2)
    stack(g, points[i], 6 - k * 2, 49 + 29 * k, 48 + 21 * k, 72, i < 2 ? blue : i === 2 ? navy : teal)
    if (i) track(g, [points[i - 1], points[i]], blue, 5)
    if (i < 2) arc(g, move(points[i], 43, 0, -32), move(points[4 - i], -43, 0, -32), 32, -25, teal, 5)
  }
  g.label([0, 149, -20], 'Copy fine detail')
  g.label([-252, -110, 0], 'Shrink')
  g.label([255, -110, 0], 'Enlarge')
  g.label([0, -177, 0], 'Context')
  g.label([-315, 185, 0], 'Photo')
  g.label([315, 185, 0], 'Pixel scores')
}

// A belt carries two parcels past the same overhead camera.
function conveyor(g: World, boxes = false) {
  deck(g, [0, -62, 0], 645, 215)
  for (let k = -7; k <= 7; k++) g.box([(k + g.phase - 0.5) * 41, -55, 0], [37, 13, 206], navy)
  for (const z of [-113, 113]) g.box([0, -34, z], [653, 15, 10], blue)
  for (const [x, z, w, h] of [
    [-115, -20, 155, 117],
    [142, 12, 111, 72],
  ]) {
    const p: Vec = [x, -46, z]
    g.box(move(p, 0, h / 2), [w, h, 118], orange)
    g.box(move(p, 0, h + 2), [27, 4, 118], gold)
    g.box(move(p, 0, h - 16, 60), [27, 34, 4], gold)
    g.box(move(p, -w * 0.26, h + 3, -20), [38, 5, 34], white)
    for (let i = 0; i < 6; i++)
      g.box(move(p, -w * 0.26 - 13 + i * 5, h + 6, -20), [i % 2 ? 2 : 3, 2, 19], navy)
    if (boxes) frame(g, move(p, 0, h + 8), w + 10, 128, cyan)
  }
  const x = 620 * (g.phase - 0.5)
  g.face(
    [
      [x, -48, -102],
      [x, 114, -102],
      [x, 114, 102],
      [x, -48, 102],
    ],
    cyan,
    0.24,
    cyan,
    2,
  )
}
function parcelGrid(g: World) {
  const p: Vec = [-90, 0, 0]
  grid(g, p, 7, 350, (i, j) => [i === 3 && j === 3 ? 12 : 5, i === 3 && j === 3 ? blue : ice])
  const obj = move(p, 0, 18)
  frame(g, obj, 200, 200, teal)

  g.ball(move(obj, 0, 6), 10, blue)
  arc(g, move(obj, 0, 6), [203, 34, 0], 95)
  stack(g, [261, 28, 0], 2, 100, 110, 74, blue)
  g.label([261, 0, 144], 'Two proposals')
  g.label(move(p, 0, 0, 212), 'Center cell')
}

function garden(g: World, p: Vec, m: 'photo' | 'features' | 'mask', select: number) {
  grid(
    g,
    p,
    22,
    254,
    (i, j) => {
      const u = (i - 10.5) / 11,
        v = (j - 10.5) / 11,
        c = wing((u + 0.24) * 1.39, (v + 0.19) * 1.39)
      const petal =
        Math.hypot(u - 0.48, v - 0.5) < 0.36 + 0.07 * Math.cos(6 * Math.atan2(v - 0.5, u - 0.48))
      const flower = c === white && petal
      const active = select === 1 ? c !== white : flower
      if (m === 'mask') return active ? [24, teal] : [3, ice]
      if (m === 'features')
        return [c !== white ? 34 : flower ? 20 : 5, c !== white ? blue : flower ? teal : ice]
      return [
        c === white && !flower ? 4 : 10,
        c !== white ? c : flower ? (Math.hypot(u - 0.48, v - 0.5) < 0.11 ? orange : gold) : '#b0edd7',
      ]
    },
    0.99,
  )
  if (m === 'photo' && select) {
    const hit = select === 1 ? move(p, -65, 14, -41) : move(p, 60, 14, 66)
    const cursor = move(hit, 0, 97 + 12 * Math.sin(g.time * 3))
    g.arrow(cursor, hit, blue, 6)
    g.ball(hit, 12, blue, 1, 28)
  }
}
function promptModel(g: World) {
  const picture: Vec = [-320, 83, 0],
    click: Vec = [-320, -93, 0],
    features: Vec = [-107, 83, 0],
    token: Vec = [-107, -93, 0],
    decoder: Vec = [112, 0, 0],
    mask: Vec = [315, 0, 0]
  butterfly(g, picture, 105, 14)
  g.arrow(move(click, -20, 62), click, blue, 7)
  g.ball(click, 13, blue)
  stack(g, features, 4, 81, 72, 62, blue)
  chip(g, token, 78, 64, teal)
  chip(g, decoder, 110, 105, blue)
  grid(g, mask, 13, 128, (i, j) => (wing((i - 6) / 6, (j - 6) / 6) !== white ? [18, teal] : [4, ice]))
  for (const [a, b, c] of [
    [picture, features, blue],
    [click, token, teal],
    [features, decoder, blue],
    [token, decoder, teal],
    [decoder, mask, blue],
  ] as [Vec, Vec, string][])
    track(g, [a, b], c, 4)
  g.label(move(features, 0, 81), 'Image encoder')
  g.label(move(token, 0, -64), 'Prompt encoder')
  g.label(move(decoder, 0, -83), 'Mask decoder')
  g.label(move(mask, 0, -83), 'Mask')
}
export const vision: Record<string, Guide> = {
  swin: {
    intro:
      'A wildlife camera captures a huge photo. Can the model recognize a butterfly when its wings fall in different parts of the image?',
    steps: [
      {
        tab: 'Situation',
        title: 'One insect spans several regions',
        note: 'Start with small pieces of the photo. Each piece becomes a short list of numbers called a token.',
        view: [0.14, 0.96],
        draw(g) {
          butterfly(g, [-206, 0, 0], 285, 26)
          butterfly(g, [206, 0, 0], 276, 24, 2)
          arc(g, [-58, 10, 0], [58, 10, 0], 55)
          g.label([-206, 0, 180], 'Photo')
          g.label([206, 0, 180], '12 × 12 tokens')
        },
      },
      {
        tab: 'Windows',
        title: 'Who can the blue token see?',
        note: (x) =>
          'Each token compares itself with ' +
          x * x +
          ' tokens inside its window, including itself. Attention uses those scores to mix information.',
        control: ['Window width', 1, 4, 1, 4],
        view: [0.07, 0.92],
        draw(g, x) {
          windows(g, 0, x)
        },
      },
      {
        tab: 'Shift',
        title: 'Move the borders between blocks',
        note: 'Start with 4 × 4 windows. Shift each by two tokens. Teal neighbors were outside the original blue group. A mask keeps opposite image edges apart.',
        view: [0.07, 0.92],
        draw(g) {
          windows(g, 2, 4)
        },
      },
      {
        tab: 'Full model',
        title: 'Build up to the whole butterfly',
        note: 'Each stage alternates regular and shifted windows. Here we start with 16 × 16 tokens so you can follow three merges. Each cyan group becomes one token in the next stage. The classifier pools the final features to name the image.',
        view: [0.06, 0.69],
        draw: swinPyramid,
      },
    ],
    recall: [
      [
        'What changes when a window shifts?',
        'Which tokens can meet',
        'The photo’s resolution',
        'The same tokens now share attention with new neighbors.',
      ],
      [
        'Which operation reduces the token count?',
        'Patch merging',
        'Shifting a window',
        'Combining four nearby tokens into one makes the grid smaller.',
      ],
    ],
  },
  yolo: {
    intro:
      'An overhead camera watches parcels on a conveyor. The sorting arm needs to know exactly where each parcel is.',
    steps: [
      {
        tab: 'Situation',
        title: 'Find both parcels in one frame',
        note: 'A label tells the arm what it sees. A box also gives the center, width and height of each parcel in the image.',
        draw(g) {
          conveyor(g, true)
        },
      },
      {
        tab: 'Grid',
        title: 'Give each object a home cell',
        note: 'In the original YOLO, the cell containing the parcel’s center learns to find it. Its boxes can extend well beyond the cell.',
        view: [0.09, 1],
        draw(g) {
          parcelGrid(g)
        },
      },
      {
        tab: 'Overlap',
        title: 'How much of the box still overlaps?',
        note: (x) =>
          'Slide the teal box across the blue target. They share ' +
          n(4 * (4 - x)) +
          ' of the ' +
          n(16 + 4 * x) +
          ' square units they cover together. That fraction is intersection over union, or IoU.',
        view: [0.08, 0.95],
        control: ['Shift in cells', 0, 4, 0.25, 1],
        draw(g, x) {
          visionScenes.yolo(g, x, 4 * (4 - x), (4 - x) / (4 + x))
        },
      },
      {
        tab: 'Full model',
        title: 'Predict all boxes in one pass',
        note: 'YOLO v1 learns image features, then dense layers predict two boxes with confidence scores and one class distribution per cell. Suppress overlapping duplicates of the same class.',
        view: [0.1, 0.74],
        draw(g) {
          detector(g, frame)
        },
      },
    ],
    recall: [
      [
        'A parcel covers four cells. Which cell is responsible in YOLO v1?',
        'The one containing its center',
        'All four cells',
        'The assigned cell can predict a box wider than itself.',
      ],
      [
        'When is IoU equal to one?',
        'The boxes coincide',
        'The boxes only touch',
        'The entire area covered by either box must be shared.',
      ],
    ],
  },
  unet: {
    intro:
      'A map editor needs the exact outline of an L-shaped roof. How do you keep its inner corner when the image gets smaller?',
    steps: [
      {
        tab: 'Situation',
        title: 'Trace the roof, pixel by pixel',
        note: 'A mask marks the pixels that belong to the roof. Look for the notch in the blue shape. A rectangle would include part of the yard.',
        view: [0.23, 0.81],
        draw(g) {
          aerial(g, [-204, -10, 0], 262, 'house')
          arc(g, [-60, 15, 0], [60, 15, 0])
          aerial(g, [204, -10, 0], 262, 'mask')
          g.label([-204, 0, 185], 'Roof and yard')
          g.label([204, 0, 185], 'Roof mask')
        },
      },
      {
        tab: 'Shrink',
        title: 'Smaller maps lose sharp edges',
        note: 'The encoder shrinks the grid so each feature sees more of the scene. Here each coarse tile shows how much of a 4 × 4 region is roof.',
        view: [0.17, 0.88],
        draw(g) {
          aerial(g, [-203, 0, 0], 270, 'photo')
          arc(g, [-56, 10, 0], [76, 10, 0])
          aerial(g, [203, 0, 0], 200, 'coarse', 0)
          g.label([-203, 0, 184], '16 × 16 pixels')
          g.label([203, 0, 162], '4 × 4 regions')
        },
      },
      {
        tab: 'Skip',
        title: 'Bring back the missing corner',
        note: 'A shortcut carries an earlier, detailed map straight to the decoder. This toy blend shows why those details help. The real decoder learns how to combine both maps.',
        control: ['Detail from shortcut', 0, 1, 0.05, 0.8],
        view: [0.13, 0.85],
        draw(g, x) {
          aerial(g, [-246, 72, -75], 136, 'photo')
          aerial(g, [-246, -48, 99], 140, 'coarse', 0)
          if (x > 0) arc(g, [-168, 80, -75], [36, 18, 0], 53, 0, teal, 2 + x * 7)
          track(
            g,
            [
              [-166, -40, 99],
              [36, 18, 0],
            ],
            blue,
          )
          aerial(g, [185, 0, 0], 277, 'combined', x)
          g.label([-114, 144, -75], 'Detail')
          g.label([-106, -96, 114], 'Context')
          g.label([185, 0, 183], 'Combined map')
        },
      },
      {
        tab: 'Full model',
        title: 'Match the levels of the U',
        note: 'Follow two levels here. At each climb, upsample the coarse map, stack the matching encoder features beside it as channels, then filter them together. A final 1 × 1 filter scores each pixel.',
        draw: uShape,
      },
    ],
    recall: [
      [
        'Why can a larger grid still have a blurry corner?',
        'Enlarging cannot recover every lost detail',
        'More pixels always mean more evidence',
        'The coarse feature may be identical on both sides of the edge.',
      ],
      [
        'Where does the shortcut start?',
        'At an encoder level of matching scale',
        'Only at the smallest map',
        'That earlier grid still has useful spatial detail.',
      ],
    ],
  },
  sam: {
    intro:
      'You want a sticker from a garden photo. How can a click select the butterfly, then a different click select the flower?',
    steps: [
      {
        tab: 'Situation',
        title: 'Point to what you want to keep',
        note: 'The blue point is a prompt. It gives the model a clue about the object you mean. More clicks can clear up an ambiguous request.',
        view: [0.19, 0.96],
        draw(g) {
          garden(g, [-189, 0, 0], 'photo', 1)
          arc(g, [-50, 20, 0], [50, 20, 0])
          garden(g, [189, 0, 0], 'mask', 1)
        },
      },
      {
        tab: 'Image',
        title: 'Read the picture once',
        note: 'An image encoder builds a grid of features. The raised areas stand for different visual patterns. Save this grid while the photo stays the same.',
        view: [0.14, 0.85],
        draw(g) {
          garden(g, [-194, 0, 0], 'photo', 0)
          arc(g, [-50, 20, 0], [50, 20, 0])
          garden(g, [194, 0, 0], 'features', 0)
          g.label([-194, 0, 179], 'Photo')
          g.label([194, 0, 179], 'Saved features')
        },
      },
      {
        tab: 'Prompt',
        title: 'Choose another subject',
        note: (x) =>
          'Point ' +
          x +
          ' asks for the ' +
          (x === 1 ? 'butterfly' : 'flower') +
          '. The prompt encoder turns the click into numbers. The mask decoder reads them alongside the saved features to select pixels.',
        control: ['Click location', 1, 2, 1, 2],
        view: [0.15, 0.88],
        draw(g, x) {
          garden(g, [-200, 0, 0], 'photo', x)
          arc(g, [-54, 10, 0], [54, 10, 0])
          garden(g, [200, 0, 0], 'mask', x)
          g.label([-200, 0, 182], 'Same photo')
          g.label([200, 0, 182], x === 1 ? 'Butterfly' : 'Flower')
        },
      },
      {
        tab: 'Full model',
        title: 'Two inputs meet in the decoder',
        note: 'In the original SAM, image and prompt features interact through attention. The decoder can offer several masks with quality estimates. One candidate is shown here.',
        view: [0.16, 0.36],
        draw: promptModel,
      },
    ],
    recall: [
      [
        'What can another click reuse?',
        'The saved image features',
        'The exact previous mask',
        'A new click can request different pixels in the very same photo.',
      ],
      [
        'What if the photo is cropped?',
        'Encode the changed photo again',
        'Reuse the unchanged feature grid',
        'The pixels and the click coordinates now refer to a different view.',
      ],
    ],
  },
}
