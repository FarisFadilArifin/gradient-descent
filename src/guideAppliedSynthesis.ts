import type { Guide } from './guideSpec'
import { adversarialLosses, denoisingRelief } from './modelSceneOther'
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
  stack,
  chip,
  n,
  tau,
  ring,
  cylinder,
} from './modelSceneKit'

function seven(g: World, p: Vec, code: number, w: number) {
  grid(
    g,
    p,
    17,
    w,
    (i, j) => {
      const stroke =
        ((j === 2 || j === 3) && i >= 3 && i <= 13) ||
        (j >= 3 && j <= 14 && Math.abs(i - 13 + (j - 3) * (0.21 + 0.33 * code)) < 1.1)
      return stroke ? [14, blue] : [4, white]
    },
    0.99,
  )
}
function distribution(g: World, p: Vec, x: number) {
  deck(g, p, 259, 120)
  for (let i = -14; i <= 14; i++) {
    const v = i / 12
    const h = (Math.exp(-(v * v) / (2 * x * x)) * 49) / Math.max(0.33, x)
    g.box(move(p, i * 8.5, h / 2), [7.8, Math.max(h, 1), 42], i === 0 ? navy : blue)
  }
  for (const k of [-1, 1]) {
    const a = move(p, k * 102 * x, 0, 37)
    const b = move(a, 0, 66 + 7 * Math.sin(g.time * 3))
    g.line(a, b, teal, 4)
    g.ball(b, 9, teal)
    g.label(move(a, 0, -40, 22), n(1 + k * x), g.ink, 19)
  }
}

function noise(g: World, p: Vec, side: number) {
  for (let i = 0; i < 40; i++) {
    const a = tau * i * 0.618 + g.time * 0.4
    const r = (Math.sqrt(i / 40) * side) / 2
    g.ball(
      move(p, Math.cos(a) * r, (Math.sin(i * 11.8) * side) / 2, Math.sin(a) * r),
      4 + (i % 5),
      [blue, teal, orange][i % 3],
    )
  }
}
// This ceramic collection is an illustration of a model's outputs, not generated assets.
function vase(g: World, p: Vec, h: number, color: string, style: number) {
  const at = (y: number, t: number) => {
    const radius = h * (0.21 + 0.15 * Math.sin(y * Math.PI * 1.65) + 0.03 * Math.cos(y * 16 + style))
    return move(p, radius * Math.sin(t), h * y, radius * Math.cos(t))
  }
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 20; j++) {
      const y = i / 16,
        theta = (tau * j) / 20,
        step = tau / 20
      const face = [
        at(y, theta),
        at(y, theta + step),
        at(y + 1 / 16, theta + step),
        at(y + 1 / 16, theta),
      ]
      g.face(face, i === 14 || i === 4 || i === 6 ? gold : color, 1, '', 1)
      g.face(face, Math.sin(theta) > 0.5 ? white : navy, 0.24 * Math.abs(Math.sin(theta)))
    }
  cylinder(g, move(p, 0, -11), h * 0.33, 11, navy)
  ring(
    g,
    move(p, 0, h),
    h * (0.21 + 0.15 * Math.sin(Math.PI * 1.65) + 0.03 * Math.cos(16 + style)),
    gold,
    4,
  )
}
function adversaries(g: World) {
  const random: Vec = [-327, -88, 0],
    maker: Vec = [-145, -88, 0],
    fake: Vec = [51, -88, 0],
    real: Vec = [51, 100, 0],
    judge: Vec = [272, 0, 0]
  noise(g, random, 80)
  chip(g, maker, 98, 82, blue)
  vase(g, move(fake, 0, -44), 93, teal, 3)
  vase(g, move(real, 0, -44), 93, blue, 2)
  chip(g, judge, 103, 92, orange)
  track(g, [random, maker, fake, judge], blue)
  track(g, [real, judge], teal)
  arc(g, judge, maker, 169, -140, orange, 5)
  g.label(move(random, 0, -75), 'Noise')
  g.label(move(maker, 0, -75), 'Generator')
  g.label(move(fake, 0, -75), 'Fake')
  g.label(move(real, 0, 80), 'Real')
  g.label(move(judge, 0, -72), 'Discriminator')
  g.label([-103, 137, -110], 'Feedback')
}

function landscapeColor(i: number, j: number) {
  if (Math.hypot(i - 14, j - 4) < 3) return orange
  if (j >= 16) return teal
  if (j >= 4 + 1.2 * Math.abs(i - 6)) return j < 8 ? white : navy
  return j >= 10 + Math.abs(i - 15) ? blue : ice
}

// Reuse each noise draw when changing the scale so the learner can compare pixels.
function landscape(g: World, p: Vec, size: number, t: number, seed = 0) {
  function uniform(k: number) {
    const u = Math.sin(k * 438.137 + seed * 97) * 17315.137
    return Math.max(0.00001, u - Math.floor(u))
  }
  grid(
    g,
    p,
    20,
    size,
    (i, j) => {
      const base = landscapeColor(i, j)
      const noise =
        Math.sqrt(-2 * Math.log(uniform(40 * j + 2 * i + 1))) *
        Math.cos(tau * uniform(40 * j + 2 * i + 2))
      let color = '#'
      for (let k = 1; k <= 5; k += 2) {
        const value = parseInt(base.slice(k, k + 2), 16) / 127.5 - 1
        const mixed = Math.sqrt(1 - t * t) * value + t * noise
        color += Math.min(255, Math.max(0, Math.round(127.5 * (1 + mixed))))
          .toString(16)
          .padStart(2, '0')
      }
      return [5 + Math.abs(noise) * t * 21, color]
    },
    0.99,
  )
}
function reverse(g: World) {
  const x: Vec = [-307, 0, 0],
    net: Vec = [-90, 0, 0],
    step: Vec = [103, 0, 0],
    out: Vec = [305, 0, 0]
  landscape(g, x, 141, 0.87, 1)
  stack(g, net, 5, 85, 105, 65, blue)
  chip(g, step, 99, 94, teal)
  landscape(g, out, 141, 0.57, 1)
  track(g, [x, net, step, out], blue)
  track(g, [[-90, 133, 0], net], teal)
  arc(g, move(x, 0, -10), move(step, 0, -10), -123, 0, teal, 3)
  arc(g, out, x, 150, -60, orange, 4)
  g.label(move(x, 0, -102), 'Noisy image')
  g.label(move(net, 0, -72), 'U-Net')
  g.label(move(step, 0, -86), 'Update')
  g.label(move(out, 0, -102), 'One step later')
  g.label([-90, 140, 0], 'Time step')
  g.label([107, 172, -60], 'Repeat')
}

export const synthesis: Record<string, Guide> = {
  vae: {
    intro: 'You are making a handwriting worksheet. How could a model draw variations of one child’s 7?',
    steps: [
      {
        tab: 'Situation',
        title: 'Keep the digit, vary the slant',
        note: 'These sketches vary one feature so you can see the effect. A real model learns its own hidden features, which can change several details at once.',
        view: [0.19, 0.96],
        draw(g) {
          seven(g, [-245, 0, 0], 1, 203)
          seven(g, [40, 0, 0], 0.35, 168)
          seven(g, [260, 0, 0], 1.65, 168)
          arc(g, [-134, 10, 0], [-55, 10, 0], 48)
          g.label([-245, 0, 153], 'Original')
          g.label([152, 0, 150], 'Possible variations')
        },
      },
      {
        tab: 'Encode',
        title: 'Describe a range of plausible codes',
        note: 'The encoder predicts a center and a spread for each hidden number. Here the center is 1. Taller blue slices mean nearby codes are more likely.',
        view: [0.18, 0.49],
        draw(g) {
          seven(g, [-221, 0, 0], 1, 204)
          arc(g, [-98, 13, 0], [7, 13, 0], 46)
          distribution(g, [157, -45, 0], 0.48)
          g.label([157, 113, 0], 'Center 1')
          g.label([-221, -80, 100], 'One example')
        },
      },
      {
        tab: 'Sample',
        title: 'Choose a code, then draw',
        note: (x) =>
          'Use two fixed noise draws, −1 and +1. The decoder gets 1 minus or plus the spread, giving ' +
          n(1 - x) +
          ' and ' +
          n(1 + x) +
          '. The samples separate as the spread grows.',
        control: ['Spread', 0.1, 1, 0.05, 0.6],
        view: [0.12, 0.73],
        draw(g, x) {
          distribution(g, [0, -32, 0], x)
          for (const k of [-1, 1]) {
            arc(g, [k * x * 102, 42, 37], [k * 180, 10, 0], 45, 0, teal)
            seven(g, [k * 285, 0, 0], 1 + k * x, 189)
          }
        },
      },
      {
        tab: 'Full model',
        title: 'Train the encoder and decoder together',
        note: 'Training rewards a close reconstruction. A second term, KL divergence, encourages the code distribution to stay near a shared reference. To generate, draw from that reference and run the decoder.',
        view: [0.14, 0.56],
        draw(g, _, values) {
          seven(g, [-334, 0, 0], 1, 116)
          stack(g, [-184, 0, 0], 4, 48, 98, 72, blue)
          distribution(g, [0, -35, 0], values[2])
          stack(g, [184, 0, 0], 4, 48, 98, 72, teal)
          seven(g, [334, 0, 0], 1 + values[2], 116)
          track(
            g,
            [
              [-266, 12, 0],
              [-184, 10, 0],
              [-120, 10, 0],
            ],
            blue,
          )
          track(
            g,
            [
              [102 * values[2], 37, 37],
              [184, 10, 0],
              [267, 10, 0],
            ],
            teal,
          )
          arc(g, [334, 15, 0], [-334, 15, 0], 148, -58, orange)
          g.label([0, 191, -58], 'Compare drawings')
          g.label([-184, -113, 0], 'Encoder')
          g.label([0, -146, 0], 'Sample code')
          g.label([184, -113, 0], 'Decoder')
        },
      },
    ],
    recall: [
      [
        'What does the encoder predict here?',
        'A center and spread',
        'A finished picture',
        'The decoder turns a sampled code into pixels.',
      ],
      [
        'What does a wider spread change?',
        'How far a draw can move from the center for fixed nonzero noise',
        'The number of pixels',
        'A code equals the center plus the spread times the noise.',
      ],
    ],
  },
  gan: {
    intro:
      'A pottery studio wants fresh vase designs in its house style. Who can judge a new design when there is no single correct answer?',
    steps: [
      {
        tab: 'Situation',
        title: 'Which design fits this collection?',
        note: 'Blue vases stand for studio photos. The teal vase represents an invented design. The goal is to produce convincing variety across many designs.',
        draw(g) {
          for (let i = 0; i < 3; i++)
            vase(
              g,
              [(i - 1) * 229, -96, i === 2 ? 24 * Math.sin(g.time * 2) : 0],
              185,
              i === 2 ? teal : blue,
              i * 2.2,
            )
          g.label([-119, -152, 0], 'Studio examples')
          g.label([229, -152, 0], 'New design')
        },
      },
      {
        tab: 'Generate',
        title: 'Start with a random seed',
        note: 'The generator turns random numbers into an image. Different seeds give it a way to draw different designs. If it repeats one vase, it may have learned too little variety.',
        control: ['Example seed', 1, 5, 1, 2],
        draw(g, x) {
          noise(g, [-255, 0, 0], 131)
          stack(g, [0, 0, 0], 6, 81, 123, 111, blue)
          vase(g, [251, -91, 0], 153 + x * 8, teal, x * 1.3)
          track(g, [
            [-184, 0, 0],
            [0, 0, 0],
            [188, 0, 0],
          ])
          g.label([-255, -143, 0], 'Random numbers')
          g.label([0, -143, 0], 'Generator')
          g.label([251, -143, 0], 'Fake image')
        },
      },
      {
        tab: 'Judge',
        title: 'One fake, two opposing goals',
        note: (x) =>
          'The discriminator rates this fake ' +
          x +
          '% likely to be real. Height shows the penalty each side wants to lower. Raising the score helps the generator and hurts the discriminator on this fake.',
        control: ['Real score (%)', 5, 95, 5, 35],
        view: [0.15, 0.39],
        draw(g, x, values) {
          const seed = values[1],
            p = x / 100
          vase(g, [0, -44, -46], (153 + seed * 8) * 0.76, teal, seed * 1.3)
          adversarialLosses(g, p, -Math.log(1 - p), -Math.log(p), [0, 34, -46])
        },
      },
      {
        tab: 'Full model',
        title: 'Take turns learning',
        note: 'First update the discriminator on real and fake images. Then freeze its weights and send feedback through it to update the generator. Only the generator is needed to draw later.',
        draw: adversaries,
      },
    ],
    recall: [
      [
        'Which network sees both real and fake images?',
        'The discriminator',
        'The generator',
        'The discriminator uses both sources to learn the difference.',
      ],
      [
        'Can a convincing vase still signal trouble?',
        'Yes, if many seeds produce the same vase',
        'No, any convincing output proves success',
        'Repeated outputs can be a sign of mode collapse.',
      ],
    ],
  },
  diffusion: {
    intro: 'You want a new mountain postcard. How could a model learn to draw one starting from static?',
    steps: [
      {
        tab: 'Situation',
        title: 'From static to a landscape',
        note: 'This illustrated sequence shows the goal. A trained model starts from fresh noise and makes many small changes. It has no original postcard to look up.',
        view: [0.17, 0.89],
        draw(g) {
          for (let i = 0; i < 3; i++) landscape(g, [(i - 1) * 259, 0, 0], 185, [1, 0.66, 0][i], 1)
          for (const x of [-130, 130]) arc(g, [x - 29, 8, 0], [x + 29, 8, 0], 32)
          g.label([-259, 0, 151], 'Static')
          g.label([0, 0, 151], 'Shapes')
          g.label([259, 0, 151], 'Picture')
        },
      },
      {
        tab: 'Add noise',
        title: 'Make a training question',
        note: 'Choose a noise level. Fade the clean image and mix in random noise. We know exactly what we added, so we already have the answer for training.',
        control: ['Noise scale', 0, 1, 0.05, 0.75],
        view: [0.17, 0.9],
        draw(g, x) {
          landscape(g, [-195, 0, 0], 267, 0)
          arc(g, [-46, 0, 0], [46, 0, 0], 66)
          landscape(g, [195, 0, 0], 267, x)
          g.label([-195, 0, 177], 'Training image')
          g.label([195, 0, 177], 'Noisy input')
        },
      },
      {
        tab: 'Predict',
        title: 'Estimate the hidden noise',
        note: (x) =>
          'This close-up fixes the noise scale at 0.6. Follow the orange pixel. From 0.7, subtract ' +
          n(0.6 * x) +
          ' of estimated noise and divide by the image scale 0.8. The clean estimate is ' +
          +((0.7 - 0.6 * x) / 0.8).toFixed(4) +
          '.',
        control: ['Predicted noise', 0, 1, 0.05, 0.5],
        view: [0.1, 0.71],
        draw(g, x) {
          const contribution = 0.6 * x
          denoisingRelief(g, x, contribution, (0.7 - contribution) / 0.8, (i, j) => {
            // Represent the same landscape with one scalar brightness per pixel.
            const color = landscapeColor(Math.round((i * 19) / 16), Math.round((j * 19) / 16))
            return color === white
              ? 0.8
              : color === orange
                ? 0.68
                : color === ice
                  ? 0.57
                  : color === teal
                    ? 0.33
                    : color === blue
                      ? 0.19
                      : 0.06
          })
        },
      },
      {
        tab: 'Full model',
        title: 'Use the same network repeatedly',
        note: 'In this DDPM example, a U-Net uses the image and time step to predict noise. A scheduled update combines that prediction with the noisy image and usually fresh randomness. Repeat toward a clean image.',
        view: [0.12, 0.58],
        draw: reverse,
      },
    ],
    recall: [
      [
        'Why add noise during training?',
        'We know the noise to predict',
        'It makes every image identical',
        'The exact random draw gives the training target.',
      ],
      [
        'What starts a new generation?',
        'Fresh noise',
        'The clean training postcard',
        'The same network handles a series of decreasing noise levels.',
      ],
    ],
  },
}
