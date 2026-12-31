import type { Story } from './storySpec'

export const basicStories: Record<string, Story> = {
  'first-lab': {
    question: 'A large apple weighs 140 g, a small one 160 g. Can “heavier means large” get both right?',
    answer: 'It must miss at least one',
    other: 'A line at 150 g works',
    why: 'If the sorter calls the 140 g apple large, it also calls the heavier one large. Checking guesses against the real sizes shows where weight alone falls short.',
    focus: 'Rule',
    path: ['Weigh labeled apples', 'Try a dividing line', 'Predict size from weight'],
    transfer: [
      'Two parcels weigh the same, but only one fits through a mail slot. What extra clue would help a sorter?',
      'Measure the parcel dimensions. Weight alone gives both parcels the same guess, while their shapes can explain the difference.',
    ],
  },
  'features-labels': {
    question: 'The café predicts your wait as you order. Which part of the ticket should it cover?',
    answer: 'The eventual pickup time',
    other: 'The drinks already ahead',
    why: 'The app can count the queue when you order. Your pickup time reveals the actual wait twelve minutes later, so showing it early gives the game away.',
    focus: 'Input',
    path: ['Count drinks ahead', 'Estimate the wait', 'Check at pickup'],
    transfer: [
      'Before a match, a coach predicts attendance. Can she use advance ticket sales and the final turnstile count?',
      'Advance sales are available before kickoff. The final count comes later and lets her check how close the prediction was.',
    ],
  },
  'learning-from-error': {
    question:
      'With three drinks ahead, the café guessed 6 minutes and you waited 12. Which change gets closer?',
    answer: 'Add a minute per drink',
    other: 'Cut a minute per drink',
    why: 'Adding one minute for each of three drinks raises the guess to nine. The gap shrinks from six minutes to three.',
    focus: 'Error',
    path: ['Guess six minutes', 'Measure the shortfall', 'Adjust time per drink'],
    transfer: [
      'A printer estimates five minutes per poster. Four posters took 16 minutes. Which way should the estimate move for this job?',
      'Lower the time per poster. The original guess was 20 minutes, and four minutes per poster would match the observed 16.',
    ],
  },
  'honest-splits': {
    question:
      'A café uses ticket D to choose between two wait rules. Which tickets can still give a fresh check?',
    answer: 'The unopened E and F',
    other: 'The deciding ticket D',
    why: 'D helped the better-looking rule win. Sealing later tickets until the choice is final lets us see how that rule handles orders it has never seen.',
    focus: 'Choose',
    path: ['Learn from A to C', 'Choose with D', 'Test on E and F'],
    transfer: [
      'A bus company builds schedules with April data and picks the best one using May. Which month could test that choice?',
      'Use June if the team kept it out of the decision. May helped select the winner, so its score can make the schedule look unusually good.',
    ],
  },
  framing: {
    question: 'If 60% of checkout visits end in a sale, could fewer than 20% of all visits end in one?',
    answer: 'Yes, some never reach checkout',
    other: 'No, the sales count is identical',
    why: 'Of 10,000 visits, 3,200 reach checkout and 1,920 end in a sale. The same sales make up 60% of checkout visits and 19.2% of all visits.',
    focus: 'Checkout',
    path: ['All shop visits', 'Count checkout visits', 'Compare two rates'],
    transfer: [
      'A club invites 100 people. Of 40 who reply, 30 say yes. What share of everyone invited said yes?',
      'Thirty of the 100 invited people said yes, so the share is 30%. Dividing by 40 instead gives the 75% acceptance rate among people who replied.',
    ],
  },
  python: {
    question: 'The terminal sends the same $12 receipt twice. How much did that order bring in?',
    answer: '$12',
    other: '$24',
    why: 'Both messages carry the same order ID and amount. Keep one copy, convert the other order’s 800 cents to $8 and leave the unpriced order open.',
    focus: 'Duplicates',
    path: ['Four receipt rows', 'Check IDs and units', '$20 known so far'],
    transfer: [
      'A meter sends reading A twice at 500 grams and reading B once at half a kilogram. What is the combined weight?',
      'Count A once and convert B to 500 grams. Two different readings contribute 500 grams each, for a total of one kilogram.',
    ],
  },
  sql: {
    question:
      'A $30 order has two items. What total appears if you add the full payment on each item row?',
    answer: '$60',
    other: '$30',
    why: 'Each item matches the same payment, so the joined table shows $30 twice. Group the items by order first to keep one payment per order.',
    focus: 'Join',
    path: ['One box, two items', 'Match items to payment', 'Count the order once'],
    transfer: [
      'A $90 hotel booking lists three guests. How could a report show guest counts and the correct total revenue?',
      'Count guests for each booking first. Match that count to each booking so its charge enters the total once, even if other bookings cost $90 too.',
    ],
  },
  exploration: {
    question:
      'Trips took 10, 12, 14 and 84 minutes. Which wait sits nearer the middle of these four trips?',
    answer: '13 minutes',
    other: '30 minutes',
    why: 'The two middle trips average 13 minutes. The long delay pushes the average of all four to 30 minutes, which still matters when budgeting driver time.',
    focus: 'Median',
    path: ['Four delivery times', 'Find the middle pair', 'Quote a typical wait'],
    transfer: [
      'Four files need 2, 3, 4 and 31 minutes to upload. How much time should you reserve to upload them one at a time?',
      'Reserve 40 minutes because every upload uses time. The middle value of 3.5 minutes describes a typical file but misses the long wait for the largest one.',
    ],
  },
  vectors: {
    question:
      'Sound quality adds two points per level and cost takes one away. What if both rise one level?',
    answer: 'Gain one point',
    other: 'Break even',
    why: 'The extra sound quality adds two points while the price increase removes one. The listener’s priorities give the two changes different weights.',
    focus: 'Quality',
    path: ['Sound and cost', 'Weight each rating', 'One headphone score'],
    transfer: [
      'A game awards three points for a goal and subtracts two for a foul. How do two goals and one foul change the score?',
      'The goals add six and the foul removes two, leaving a gain of four. Each count must stay paired with its own weight.',
    ],
  },
  calculus: {
    question: 'Five people pay $5 each. At $6 only four would buy. Would the venue earn more?',
    answer: 'No, revenue falls by $1',
    other: 'Yes, each ticket earns more',
    why: 'Five $5 tickets bring in $25. Four $6 tickets bring in $24 because the extra dollar per buyer cannot cover the lost sale.',
    focus: 'Slope',
    path: ['Ticket price', 'Track buyers lost', 'Find peak revenue'],
    transfer: [
      'A pump delivers 18, 20 and 19 liters per minute at settings 4, 5 and 6. Which setting deserves a closer look for peak flow?',
      'Look near 5. Flow rises on the way in and falls on the way out. Try nearby settings to locate the peak more precisely.',
    ],
  },
  pca: {
    question:
      'Two sensors usually read 3 and 2. Today they read 5 and 4. Can one shared change describe both?',
    answer: 'Yes, both rose by two',
    other: 'No, their readings differ',
    why: 'Keep each sensor’s usual level and add two to both. A single number can capture the shared movement, but it loses any difference in how far they moved.',
    focus: 'Project',
    path: ['Two sensor readings', 'Find shared movement', 'Rebuild from one number'],
    transfer: [
      'Two microphones rise and fall together in rehearsals. If one picks up a cough alone, will a recording that keeps only their common movement preserve the full cough?',
      'It loses the part that distinguishes the two microphones. Replaying the common movement gives both microphones a share of the sound.',
    ],
  },
  'gradient-descent': {
    question:
      'The camera finds a direction that reduces blur. Will the longest jump give the sharpest image?',
    answer: 'It could overshoot',
    other: 'The longest jump wins',
    why: 'Start at a blur score of 6.732. A learning rate of 0.22 lowers it to 1.253 in one step. At 0.5, the step crosses the valley and climbs the opposite wall, leaving more blur at 3.051.',
    focus: 'Step size',
    path: ['Find the starting point', 'Compare step sizes', 'Follow the updates'],
    transfer: [
      'You want a room at 20°C. It is now 20.5°C. Would cooling it by 2°C bring it closer to the target?',
      'No. At 18.5°C, the room would be 1.5°C too cold. You chose the right direction, but a smaller step of 0.5°C would have reached the target.',
    ],
  },
  bayes: {
    question:
      'A scanner flags 95 faulty parts and 495 good ones. What is a red light more likely to mean?',
    answer: 'A good part',
    other: 'A faulty part',
    why: 'The red light comes on for 590 parts. Only 95 are faulty because the factory makes so many more good parts that even occasional false alarms add up.',
    focus: 'False alarms',
    path: ['Scan factory parts', 'Collect every alert', 'Count real faults'],
    transfer: [
      'A spam filter flags 18 junk emails and 12 ordinary ones. What share of the flagged emails is junk?',
      'Look only at the 30 flagged messages. The 18 junk emails make up 60% of that group.',
    ],
  },
  sampling: {
    question: 'One park poll gets 13 yes votes out of 25, another gets 10. Must one poll be biased?',
    answer: 'Chance could explain it',
    other: 'One poll must be biased',
    why: 'Drawing different names can change the mix of opinions even when citywide support stays fixed. More independent replies usually make the percentage less variable.',
    focus: 'Repeat',
    path: ['Ask 25 residents', 'Repeat the poll', 'See the spread'],
    transfer: [
      'Two factories take random samples from the same huge shipment. Which sample’s defect percentage tends to vary less, 50 parts or 200?',
      'The 200-part sample tends to vary less. With independent draws, four times as many parts halve the typical fluctuation in the percentage.',
    ],
  },
  hypotheses: {
    question:
      'If two bus routes are equally fast on average, could one still win a trial by two minutes?',
    answer: 'Yes, traffic can vary',
    other: 'No, the trial must tie',
    why: 'A few lucky lights can shift a trial average. Imagine repeating the trial with equal routes and count how often either route wins by at least two minutes.',
    focus: 'Null model',
    path: ['Time two routes', 'Imagine equal speeds', 'Count extreme gaps'],
    transfer: [
      'Two ovens should bake equally fast. In a two-sided check of a four-minute difference, would a five-minute gap in the opposite direction count?',
      'Yes. Either oven could be faster, so a five-minute gap in either direction is at least as surprising as the four-minute gap.',
    ],
  },
  experiments: {
    question:
      'Checkout needs one extra sale per 100 visits. A trial gained two per 100. Is the payoff certain?',
    answer: 'The true gain could fall short',
    other: 'The trial clears the cost for sure',
    why: 'Another random group could produce a different gain. The trial leaves room for improvements smaller than one sale per hundred, even though the observed gain was two.',
    focus: 'Rates',
    path: ['Split checkout traffic', 'Compare purchase rates', 'Check the payoff'],
    transfer: [
      'A new packing method needs to save five seconds per box. A trial suggests a saving between two and eight seconds. Is the payoff clear?',
      'The method looks faster, but the range includes savings below five seconds. More evidence could help decide whether the improvement covers the cost.',
    ],
  },
  causality: {
    question:
      'Coupons go mostly to regulars. Could recipients buy more even if the offer has no effect?',
    answer: 'Yes, regulars buy more anyway',
    other: 'No, the offer must be working',
    why: 'Regulars already buy more often, and the coupon group contains more of them. Give both groups the same mix of shoppers and the gap disappears in this example.',
    focus: 'Mix',
    path: ['Target regulars', 'Match the shopper mix', 'Recheck the sales gap'],
    transfer: [
      'Runners who use a training app race faster. Many were already experienced. How could you check whether that explains the gap?',
      'Compare app users with other runners who had similar experience before they started. Other differences could still affect their times.',
    ],
  },
  'linear-regression': {
    question:
      'A rent rule charges $300 plus $22 per square meter. What would it predict for a 50 m² apartment?',
    answer: '$1,400',
    other: '$1,100',
    why: 'The floor space accounts for $1,100. The same $300 starting charge applies to every listing, bringing this estimate to $1,400.',
    focus: 'Intercept',
    path: ['Measure floor space', 'Add the fixed charge', 'Compare with rent'],
    transfer: [
      'A taxi charges $4 to start and $2 per kilometer. You pay $17 for six kilometers. How far off was the rule?',
      'The rule gives $4 plus $12, or $16. The actual fare is one dollar above the prediction.',
    ],
  },
  'logistic-regression': {
    question: 'The camera says 62% chance of an apple. The packers require 60% and 80%. Who accepts it?',
    answer: 'Only the first packer',
    other: 'Both packers',
    why: 'The same estimate clears the first packer’s bar and falls short of the second. The model estimates a chance and each packer decides when to act.',
    focus: 'Sigmoid',
    path: ['Measure redness', 'Estimate apple chance', 'Apply a cutoff'],
    transfer: [
      'A rain forecast says 40%. A gardener covers seedlings at 30%, while a school moves sports indoors at 60%. Who acts?',
      'The gardener covers the seedlings and the school keeps sports outside. They can use the same forecast and choose different cutoffs.',
    ],
  },
  trees: {
    question:
      'Inactive subscribers cancel more often here. Which question helps identify who might leave?',
    answer: 'Were they active recently?',
    other: 'Were they subscribers?',
    why: 'Everyone in the sample subscribed. Asking about activity separates the two groups, with three cancellations in four inactive accounts and one in six active accounts.',
    focus: 'Split',
    path: ['Ten subscribers', 'Split by activity', 'Compare cancellations'],
    transfer: [
      'Of ten deliveries, four arrived late. Splitting by van color puts two late deliveries in each group of five. Does color help here?',
      'Both groups still have two late deliveries in five, the same rate as the original four in ten. This question leaves us just as uncertain.',
    ],
  },
  'gradient-boosting': {
    question:
      'The bakery expected 30 orders and got 50. Raise the forecast by eight. How many are missing?',
    answer: '12 orders',
    other: '20 orders',
    why: 'The revised forecast is 38. The next tree learns from the remaining gap of 12, so it can build on the correction already made.',
    focus: 'Correction',
    path: ['Forecast 30 orders', 'Add a correction', 'Recheck the gap'],
    transfer: [
      'A bike station predicted 60 rentals and saw 50. A first correction subtracts six. What should the next correction try to do here?',
      'The updated prediction is 54, still four too high. The next correction should aim downward, using the new gap.',
    ],
  },
  overfitting: {
    question: 'A late bus split yesterday’s lunch rush. What would convince you the pattern repeats?',
    answer: 'Small misses on fresh days',
    other: 'An exact match yesterday',
    why: 'Yesterday’s counts include the unusual bus delay. A forecast that copies it may miss a normal lunch rush, so check the same forecast on other days.',
    focus: 'Fit',
    path: ['One late bus', 'Fit the lunch rush', 'Check a fresh day'],
    transfer: [
      'A student recognizes every practice question but struggles when the numbers change. How could you test whether the student learned the method?',
      'Use fresh problems that need the same method with different numbers. A large drop in performance suggests the student relied on details of the practice set.',
    ],
  },
  regularization: {
    question: 'Two rent rules fit equally well. If a bigger park effect costs extra, which wins?',
    answer: 'The smaller park effect',
    other: 'They still tie',
    why: 'Both rules pay the same cost for mistakes. The second cost favors a smaller park effect unless a larger one improves the fit enough to earn its place.',
    focus: 'Area',
    path: ['Rent near a park', 'Price a large weight', 'Balance fit and cost'],
    transfer: [
      'A sales model puts a weight of 4 on sunny weather. If training charges the square of that weight, what happens when it falls to 2?',
      'The charge drops from 16 to 4, a quarter of its previous size. Whether the smaller weight helps overall also depends on the new prediction errors.',
    ],
  },
  'hyperparameter-search': {
    question: 'Four models predict late deliveries. How can you make their comparison fair?',
    answer: 'Use the same orders',
    other: 'Give each a fresh batch',
    why: 'An easy batch could make a weak setting look best. Give every candidate the same comparison orders, then judge the winner on untouched orders.',
    focus: 'Compare',
    path: ['Four training runs', 'Compare on shared orders', 'Test the winner'],
    transfer: [
      'A team tries three settings for a speech recognizer and picks the one that transcribes ten recordings best. Where should it measure the final error?',
      'Use fresh recordings kept out of training and selection. The first ten helped choose the setting, so the winner may look especially good on them.',
    ],
  },
  evaluation: {
    question: 'A miss costs six times as much as a false alarm. Which costs the review team more?',
    answer: 'One missed problem',
    other: 'Five false alarms',
    why: 'At $5 per false alarm, five cost $25. A single miss costs $30, so counting mistakes alone can point the team toward a more expensive choice.',
    focus: 'Cost',
    path: ['Review ranked alerts', 'Price both mistakes', 'Check capacity'],
    transfer: [
      'A team can inspect ten packages. One plan catches eight faults in ten checks. A second catches nine in twelve. Which can run today?',
      'Only the first plan fits ten inspection slots. To judge a shorter version of the second plan, check which faults appear in its first ten inspections.',
    ],
  },
}
