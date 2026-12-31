import type { Story } from './storySpec'

export const deepStories: Record<string, Story> = {
  'neural-networks': {
    question: 'Two apples look equally red. Which setting makes that redness count more?',
    answer: 'A larger positive weight',
    other: 'A higher cutoff',
    why: 'A weight multiplies the camera reading. Raising the cutoff makes it harder for the same reading to trigger a response.',
    focus: 'Weight',
    path: ['Redness reading', 'Weigh the clue', 'Check the cutoff'],
    transfer: [
      'A fruit sorter also measures size. If its weight for size is zero, can a larger fruit change the score on its own?',
      'No. Multiplying by zero removes the size contribution, even if the camera measures a large difference.',
    ],
  },
  activations: {
    question: 'The tank is one cup below the outlet. You pour in three cups. How much escapes?',
    answer: 'Two cups',
    other: 'Three cups',
    why: 'The first cup fills the gap. Only the two cups above the outlet can flow out.',
    focus: 'Gate',
    path: ['Below the outlet', 'Keep the excess', 'Trace the slope'],
    transfer: [
      'A shop offers free delivery on the first 5 km and charges per extra km. How many km count on trips of 3 and 8 km?',
      'Zero and three. Subtract the free distance, then keep only the positive part. That is the same rule as ReLU.',
    ],
  },
  backpropagation: {
    question:
      'If we cut the estimate by one unit per drink, how far does the two-drink prediction fall?',
    answer: 'Two units',
    other: 'One unit',
    why: 'The same estimate is used twice. Following the error back means accounting for both uses.',
    focus: 'Backward',
    path: ['Six predicted, four used', 'Trace both drinks', 'Adjust milk per drink'],
    transfer: [
      'A printer overestimates ink for five posters. What happens to its total if the estimate per poster falls by 0.2 ml?',
      'The total drops by 1 ml. The rate affects all five posters, so a change in that rate has five times the effect on the total.',
    ],
  },
  optimizers: {
    question: 'Two strong signals point down. A weak one points up. Which rule might still move down?',
    answer: 'Remember recent signals',
    other: 'Use only the latest signal',
    why: 'Recent signals can outweigh a small reversal. Keeping some of that earlier direction is called momentum.',
    focus: 'Memory',
    path: ['Demand too high', 'Combine recent signals', 'Choose the next move'],
    transfer: [
      'A delivery estimate has been drifting lower for weeks. What risk comes with strong momentum when the trend really reverses?',
      'Old updates can keep pulling the estimate down for a while. Compare how quickly different settings respond after the reversal.',
    ],
  },
  'network-from-scratch': {
    question:
      'Only the first switch is on. The lamp is too dim. One hidden unit is active and the other is below its turn-on point. Which unit can learn from this mistake?',
    answer: 'Only the active unit',
    other: 'Both units equally',
    why: 'At the starting weights, input (1, 0) gives a score of 0.5 instead of 1. The first unit passes the error signal back. The second gets zero because its ReLU is flat below zero. A different input can activate it.',
    focus: 'Gradients',
    path: ['Set the switches', 'Follow the error', 'Train the network'],
    transfer: [
      'A door alarm reads two sensors. The front sensor reads zero, but the hidden unit is active. Can this example change the weight on that sensor?',
      'No. The weight gradient multiplies the signal coming back by the sensor reading. A reading of zero gives zero for that weight, even when the bias gets a correction.',
    ],
  },
  convolution: {
    question: 'Which patch gives the edge detector a stronger signal?',
    answer: 'Dark next to light',
    other: 'Evenly bright',
    why: 'The detector compares neighboring sides. Equal brightness cancels, even in a very bright patch.',
    focus: 'Filter',
    path: ['Butterfly wing', 'Compare both sides', 'Trace the edge'],
    transfer: [
      'A white road stripe moves across a dashcam image. Does the detector need a new rule for each position?',
      'No. The same comparison slides across the frame. Its strongest responses move with the stripe.',
    ],
  },
  'word-vectors': {
    question: 'Can a search for “ocean” find Waves even though the title leaves out “ocean”?',
    answer: 'Yes, by matching meaning',
    other: 'No, spelling must match',
    why: 'Words that appear in similar contexts can get similar lists of numbers, called embeddings. A search engine can compare these numbers even when the exact word is missing.',
    focus: 'Compare',
    path: ['Search for “ocean”', 'Compare the scores', 'Rank the books'],
    transfer: [
      'A recipe search links “bake” and “roast”. Does that guarantee they can be swapped in every instruction?',
      'No. Similar contexts can put words close together even when the details of their meanings differ.',
    ],
  },
  recurrent: {
    question: 'Both shops now report zero customers. What could still distinguish them?',
    answer: 'A trace of the queue',
    other: 'The latest count alone',
    why: 'Identical counts give identical evidence about the present. A stored summary can carry the earlier difference forward.',
    focus: 'Store',
    path: ['Earlier queue', 'Update the memory', 'Update the forecast'],
    transfer: [
      'Two runners have the same pulse now. Could a sequence model tell which one just sprinted?',
      'It could if its stored state still reflects earlier pulse readings. Resetting that state would remove this clue.',
    ],
  },
  lstm: {
    question: 'Can the café keep a record of the rush while showing little of it now?',
    answer: 'Yes, read only part',
    other: 'No, it must erase it',
    why: 'One control decides what to keep. Another decides how much of that memory to show in the current output.',
    focus: 'Write',
    path: ['Morning rush', 'Keep a memory', 'Read part at lunch'],
    transfer: [
      'A translator needs a name again several words later. Must it repeat the name at every step to remember it?',
      'No. A memory cell can retain a clue while its output gate limits how much is exposed between uses.',
    ],
  },
  'audio-convolution': {
    question: 'Which sound gives a stronger clue that a hit just began?',
    answer: 'A sudden rise',
    other: 'A steady loud tone',
    why: 'A detector can compare adjacent samples. A constant tone level contributes little to a rule looking for an increase.',
    focus: 'Slide',
    path: ['Drum recording', 'Slide a comparison', 'Mark sudden rises'],
    transfer: [
      'A meter reads 8, 8, 8, 12. Where would a detector that subtracts the previous reading fire most strongly?',
      'At the final reading. The first two differences are zero and the last one is four.',
    ],
  },
  autoencoders: {
    question: 'When would sending just the average recover both tank levels exactly?',
    answer: 'The levels always match',
    other: 'They vary independently',
    why: 'If both tanks always match, the average is each reading. Different pairs can otherwise share one average.',
    focus: 'Encode',
    path: ['Two tank levels', 'Send one number', 'Rebuild the pair'],
    transfer: [
      'Two microphones always record opposite signals. Could one number per instant still be enough?',
      'Yes. Send the first reading and reverse its sign to recover the second. Compression depends on the relationship between readings.',
    ],
  },
  variational: {
    question: 'Which choice can produce several variations with the same decoder?',
    answer: 'Sample nearby points',
    other: 'Reuse one fixed point',
    why: 'A fixed input to a deterministic decoder gives the same output. Sampling around a center gives it slightly different instructions.',
    focus: 'Sample',
    path: ['One chime', 'Sample near its center', 'Decode variations'],
    transfer: [
      'A drawing tool samples nearby points for variations on a leaf. What happens if the sampling spread falls to zero?',
      'Every draw lands at the same center. With a fixed decoder, the variations disappear.',
    ],
  },
  diffusion: {
    question: 'During training, how can the artist know exactly which static was added?',
    answer: 'Save the added noise',
    other: 'Guess from the skyline',
    why: 'We create the noisy training picture ourselves, so we know the noise. The model can practice estimating it at many strengths.',
    focus: 'Noise',
    path: ['Clean skyline', 'Add known static', 'Learn to remove noise'],
    transfer: [
      'To generate a new picture, can we subtract the saved noise from a training image?',
      'That would recover a training example. Generation starts with fresh noise and repeatedly uses learned estimates to refine it.',
    ],
  },
  'graph-networks': {
    question: 'Which station can send A a message in one step?',
    answer: 'A direct neighbor',
    other: 'A stop two links away',
    why: 'Each link carries a message one hop. A more distant crowd needs an intermediate station to pass the information on.',
    focus: 'Average',
    path: ['Crowds at B and C', 'Combine incoming clues', 'Update station A'],
    transfer: [
      'In a chain of friends A–B–C–D, how many one-hop rounds does a change at A need to reach D?',
      'At least three. The information must cross A–B, then B–C, then C–D.',
    ],
  },
  contrastive: {
    question: 'Which pair should the assistant learn to bring closer together?',
    answer: 'Two voices saying “go”',
    other: 'One voice saying “go” and “stop”',
    why: 'For command recognition the shared clue is the word. Pairing different voices on the same command encourages the model to preserve it.',
    focus: 'Direction',
    path: ['Two recordings', 'Compare directions', 'Match the command'],
    transfer: [
      'For a speaker identification task, which recordings could become a matching pair instead?',
      'Two different phrases spoken by the same person. The training pairs define which differences the model should learn to overlook.',
    ],
  },
  'policy-gradient': {
    question:
      'Left earns three points where four is usual. Which way should this one result push the chance of left?',
    answer: 'Down',
    other: 'Up',
    why: 'The route earned one point less than expected. Comparing with the usual score changes what counts as a good outcome.',
    focus: 'Baseline',
    path: ['Turn left', 'Compare with usual', 'Adjust the odds'],
    transfer: [
      'A game action loses two points in a position that usually loses five. Which way does this result push its probability?',
      'Up in this simple update. The outcome is three points better than the baseline even though the score is negative.',
    ],
  },
  attention: {
    question: 'Which word would you hide to make “warm” harder to predict after “felt”?',
    answer: 'Hiding “fire”',
    other: 'Hiding “and”',
    why: '“Fire” gives a specific clue about temperature. A model can give its message a larger share by matching what “felt” needs with what each word offers.',
    focus: 'Match',
    path: ['“Felt” needs a clue', 'Compare the words', 'Mix their messages'],
    transfer: [
      'Two weather stations get equal weight. One reports +6 and the other −2. Does equal attention mean the messages cancel?',
      'No. Half of each gives 3 minus 1, or 2. The shares say how much to use. The values determine what gets through.',
    ],
  },
  'attention-in-context': {
    question:
      'Read the whole text again with “shattered” instead of “melted”. Which noun becomes more plausible?',
    answer: 'The cup',
    other: 'The ice',
    why: 'Cups can shatter. The new verb gives a reader a reason to reconsider “it”, even though both nouns stayed in place. Ice can shatter too, so the clue is imperfect.',
    focus: 'Context',
    path: ['Ice hits a cup', 'Read the final verb', 'Reconsider “it”'],
    transfer: [
      '“The dog chased the ball. It bounced.” Could a model predicting the word after “it” already use “bounced”?',
      'No. A reader with the complete sentence can use that clue. A next-word model at “it” has yet to see it.',
    ],
  },
  transformers: {
    question: '“We saw a snowstorm and felt ___.” Which ending will this model favor?',
    answer: 'Cold',
    other: 'Warm',
    why: 'At “felt”, the temperature head gives 31.7% of its attention to the clue in either sentence. The message changes. With “fire”, the model gives “warm” a 59.9% chance. With “snowstorm”, “cold” gets that chance.',
    focus: 'Heads',
    path: ['Swap one clue', 'Mix the messages', 'Predict the ending'],
    transfer: [
      '“We tasted the lemon and it was ___.” Swap lemon for honey. Could the prediction change if the attention share stayed the same?',
      'Yes. An equal share of two different messages can point to different endings, such as sour or sweet. The share tells us how much of the message gets through.',
    ],
  },
  retrieval: {
    question:
      'The chatbot found the general return policy. Is that enough to promise a refund on clearance items?',
    answer: 'Find the exception first',
    other: 'Use the general rule',
    why: 'A passage can be relevant but incomplete. The clearance exception could reverse the answer, so the search needs to cover it too.',
    focus: 'Coverage',
    path: ['Clearance question', 'Retrieve both rules', 'Check the exception'],
    transfer: [
      'An assistant finds the usual train schedule. What else should it retrieve for a holiday trip?',
      'Look for the holiday timetable or service exceptions for that route and date. A high match to the regular schedule cannot settle the question.',
    ],
  },
}
