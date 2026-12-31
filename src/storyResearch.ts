import type { Story } from './storySpec'

export const researchStories: Record<string, Story> = {
  'singular-values': {
    question: 'With the same tiny screen error in each direction, which nudge is harder to reconstruct?',
    answer: 'The upward motion',
    other: 'The sideways motion',
    why: 'To restore a tiny upward signal, you have to enlarge it. That enlarges any error in the reading too.',
    focus: 'Axes',
    path: ['Robot arm moves', 'Stretch each direction', 'Small errors can grow'],
    transfer: [
      'A map shrinks distances north to a quarter of their size. How large will a 2 mm error in that direction be when you restore the map?',
      'Restoring the northward scale multiplies distances by four. A 2 mm error in that direction grows to 8 mm.',
    ],
  },
  'forecast-gaps': {
    question: 'It’s closing time on day 8. Can the bakery check a three-day forecast made on day 7?',
    answer: 'No, sales on day 10 are still unknown',
    other: 'Yes, day 7 has already passed',
    why: 'The bakery saved its guess yesterday. It needs the actual sales three days after that guess to measure the miss.',
    focus: 'Horizon',
    path: ['Day 7 forecast', 'Wait for day 10 sales', 'Check the error'],
    transfer: [
      'A shop allows seven days for returns and takes one more day to report. Which purchases have a complete report by the end of day 20?',
      'Purchases through day 12 qualify. Their return window closes by day 19 and the last report arrives on day 20.',
    ],
  },
  'paired-bootstrap': {
    question:
      'The new app loses on parcel D. Could drawing four tickets again, with repeats, erase its overall lead?',
    answer: 'Yes, D could turn up several times',
    other: 'No, the original average still wins',
    why: 'Each ticket carries both apps’ errors for the same trip. Drawing D repeatedly gives that loss more influence in the new comparison.',
    focus: 'Resample',
    path: ['Four parcel tickets', 'Redraw whole pairs', 'The lead can vanish'],
    transfer: [
      'Two microphones record the same ten singers. To see how much the winner depends on the singers, should you redraw singers or separate recordings?',
      'Redraw ten singers, allowing repeats, and keep both recordings for each draw. That way the microphones face the same voices in every comparison.',
    ],
  },
  'conformal-prediction': {
    question: 'The courier predicted 30 minutes. Is an arrival at 24 minutes as far off as one at 36?',
    answer: 'Yes, both miss by six minutes',
    other: 'No, only the late arrival counts',
    why: 'Both deliveries are six minutes from the estimate. Sorting misses by their size helps us choose a margin that allows for early and late arrivals.',
    focus: 'Rank',
    path: ['Delivery estimates', 'Rank past misses', 'Set a time window'],
    transfer: [
      'A bus app’s arrival windows covered 18 of 20 trips. The only two night buses both missed. What would you check before relying on it after dark?',
      'Collect more night trips and check their coverage separately. A good overall rate can hide misses on a small route or shift.',
    ],
  },
  'integrated-gradients': {
    question: 'Only the stamp fades and the score drops. What does that tell you?',
    answer: 'The stamp helped the score',
    other: 'The star alone set the score',
    why: 'Only the stamp changed, so it affected this score. To see how much credit it gets as the whole photo brightens, follow the score from a blank image.',
    focus: 'Path',
    path: ['Star and stamp', 'Brighten from blank', 'Trace the score gain'],
    transfer: [
      'A shoe photo has a shop logo. You start with the logo already visible and fade in the shoe. Does zero credit for the logo mean the detector ignores it?',
      'The logo stayed fixed throughout that comparison, so none of the change goes to it. Fade the logo itself while keeping the shoe fixed to test its effect.',
    ],
  },
  'induction-heads': {
    question: 'You see red 3, blue 8, then red again. Which number fits this round’s code?',
    answer: '3, the number after red',
    other: '8, the most recent number',
    why: 'Tag each number with the color just before it. The new red can find the matching tag and copy the number it carries.',
    focus: 'Label',
    path: ['Red 3, blue 8', 'Tag each number', 'Red points back to 3'],
    transfer: [
      'A new puzzle shows moon 4, sun 9, moon 7, then moon. Can matching the word “moon” alone pick a unique number?',
      'Both 4 and 7 have the same tag. A stronger preference for matching tags boosts both equally, so you need another clue to choose between them.',
    ],
  },
  'exposure-bias': {
    question:
      'All eight fans played the trailer. Two guests saw it and skipped. Could the play rate fall if all eight guests saw it?',
    answer: 'Yes, more guests might skip',
    other: 'No, the audience is still the same',
    why: 'Fans made up eight of the ten previews but only half the audience. The other six guests never got a chance to respond.',
    focus: 'Exposure',
    path: ['Ten previews', 'Invite more guests', 'Play rate can fall'],
    transfer: [
      'A library surveys every adult and a random quarter of teens. How much should each teen’s reply count when estimating total votes for later hours?',
      'Count each teen reply four times and each adult reply once. Each teen had only one chance in four to be heard.',
    ],
  },
  'change-detection': {
    question:
      'An alarm checks each minute alone. Which motor can run warm for an hour without crossing the limit?',
    answer: 'B, warm but below the limit',
    other: 'A, with one spike above the limit',
    why: 'The alarm forgets the previous minute. A running score can add up small increases on B and drain back down after A’s brief spike.',
    focus: 'Build',
    path: ['Two warm motors', 'Add up extra heat', 'Steady warmth stands out'],
    transfer: [
      'A page loads three seconds slower than usual at every hourly check. If a score starts at zero and adds only the delay beyond two seconds each time, when does it reach four?',
      'Each check adds one, because three seconds of delay exceed the allowance by one. The fourth check brings the score to four.',
    ],
  },
  'monte-carlo-tree-search': {
    question:
      'In the stone game, A won 6 of 8 trials and B won 1 of 2. Which win rate can move more after one more trial?',
    answer: 'B, with only two trials',
    other: 'A, with six wins',
    why: 'One more game makes up a third of B’s record but only a ninth of A’s. Giving less-tested moves a bonus lets the search investigate B even while A leads.',
    focus: 'Simulate',
    path: ['Two legal moves', 'Try a possible reply', 'Update both records'],
    transfer: [
      'In a maze game, a shortcut won most trials because the guard usually wandered away. What if the guard can always block that route?',
      'Try the blocking reply before trusting the shortcut. Wins against a careless guard can hide a move that loses against careful play.',
    ],
  },
  'boundary-iou': {
    question:
      'A square shifts one pixel to the right. Which comparison will show the bigger drop in overlap?',
    answer: 'Just the thin rims',
    other: 'The whole squares',
    why: 'Most of the middle still lines up, but the vertical edges move off their old columns. Comparing only the rims makes that slip easier to see.',
    focus: 'Width',
    path: ['Shift the square', 'Keep the thin rims', 'Less overlap at the edge'],
    transfer: [
      'A printer doubles the resolution of a sticker scan. The old edge check used a two-pixel band. How wide should the new band be to cover the same physical distance?',
      'Use four pixels. Each pixel now spans half as much of the sticker, so doubling the band keeps the comparison fair.',
    ],
  },
  'missing-data': {
    question:
      'Six café waits average under eight minutes. Could the two missing waits push the full average up to nine?',
    answer: 'Yes, if they were long enough',
    other: 'No, most waits are recorded',
    why: 'The six known waits add up to 46 minutes. Two more waits of 13 minutes each bring the total to 72, exactly nine per order.',
    focus: 'Estimate',
    path: ['Two missing waits', 'Try longer waits', 'The promise can fail'],
    transfer: [
      'Four of five riders rated a trip, giving 19 stars in total. Each rating is from one to five. Could the missing rating pull the average below four?',
      'Even one star brings the total to 20 for five riders. Four is the lowest possible average, so the missing rating cannot push it below four.',
    ],
  },
  'correlated-features': {
    question:
      'Both scanners always agree. Would timing more orders with matching counts reveal which scanner the model should trust?',
    answer: 'No, either scanner fits equally well',
    other: 'Yes, enough orders will separate them',
    why: 'When the counts match, moving weight from one scanner to the other leaves the estimate unchanged. A disagreement lets you see which rule predicts packing time better.',
    focus: 'Ties',
    path: ['Matching box counts', 'Shift the weights', 'Same packing time'],
    transfer: [
      'A bakery only records totals, and each customer buys one bun and one drink. What extra sale would let you find both prices?',
      'The receipts only reveal the combined price. A bun sold alone at its usual price would let you work out the drink price too, assuming no bundle discount.',
    ],
  },
}
