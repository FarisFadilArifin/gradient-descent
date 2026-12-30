export default {
  clustering: {
    lead: 'A shop has thousands of receipts and no customer categories. Could the purchases themselves suggest which shoppers have something in common?',
    heading: 'Where would you put two price signs?',
    story:
      'Picture three shoppers standing on a number line at the amounts they spent, $20, $40 and $90. Plant one sign at $20 and another at $80. Ask everyone to stand by the nearer sign. The $40 shopper joins the first group because its sign is only $20 away.',
    reasoning:
      'Now move each sign to the average of the purchases in its group. The signs land at $30 and $90. That choice makes the sum of squared distances to each sign as small as possible for its current members. K-means repeats these two moves, assigning shoppers and moving signs, until the groups settle.',
    takeaway:
      'Before naming a customer segment, check whether the same shoppers stay together when you change the starting positions or the measurements.',
  },
  forecast: {
    lead: 'On Sunday night a baker has to decide how much dough to mix. The freshest sales number is a day old by breakfast. An older number might help more.',
    heading: 'What did we know when the oven was cold?',
    story:
      'Sunday brought in families who bought 50 loaves. On Monday, commuters stop for breakfast on the way to work. Last Monday they bought 80. Repeating yesterday’s sales gives us one simple forecast. Repeating the same weekday gives us another, one that captures a weekly rhythm.',
    reasoning:
      'Write both numbers down before the first customer arrives. If Monday ends at 76 loaves, the first prediction missed by 26 and the second by four. To tell whether that 22-loaf advantage lasts, rewind to earlier Sundays and repeat the exercise using only the records available each night.',
    takeaway:
      'Give every forecast the same deadline and compare it with a simple rule that already knows the business cycle.',
  },
  pipelines: {
    lead: 'A checkout model can start making worse predictions even when nobody changes its code. A new advertising campaign can change who arrives at the store overnight.',
    heading: 'The audience behind the average',
    story:
      'When the team trained its model, one visitor in five used a phone. Two weeks after launch, nearly half do. Imagine the model has always made more mistakes on small screens. Its overall error rate could rise even if its performance on each device stayed exactly the same.',
    reasoning:
      'A prediction pipeline turns incoming events into the measurements the model expects. A change in how that pipeline identifies phones could produce the same jump as a real shift in traffic. Compare a few raw visits with their processed records first. Once purchase outcomes arrive, compare errors separately for desktop and mobile visitors.',
    takeaway:
      'Treat a change in the inputs as a reason to investigate, then use actual outcomes to decide whether to replace the model.',
  },
  decisions: {
    lead: 'A model flags 100 subscribers who might leave. Calling each one costs $3. How much would the calls have to change people’s minds to pay for themselves?',
    heading: 'Who would have stayed anyway?',
    story:
      'Suppose 80 of the 100 people you call renew. It is tempting to credit the campaign with 80 renewals. But a comparable group of 100 subscribers, randomly assigned to receive no call, produces 70 renewals. The difference gives us an estimate of ten extra customers who stayed because of the campaign.',
    reasoning:
      'Each extra renewal contributes $50, so six cover the $300 phone bill. The estimated ten would leave $200. A small trial can be lucky, though. If the real gain is four renewals per hundred calls, the same campaign loses $100. That uncertainty matters when deciding how many people to call next.',
    takeaway:
      'Give the decision maker a break-even point, an estimate of the gain and a trial that could change the recommendation.',
  },
  'chess-engine': {
    lead: 'A rook slides sideways across an empty square. Every rule about the rook’s movement checks out. Why would a chess engine still have to reject the move?',
    heading: 'The piece that was holding a door shut',
    story:
      'White’s king sits on e1. Immediately above it, a white rook on e2 blocks a black rook on e8. The rest of that column is clear. Slide the white rook one square to f2 and a straight line opens from the black rook all the way to the king.',
    reasoning:
      'The engine can discover this by trying the move on a temporary board. It asks whether an opposing piece now attacks the moving side’s king. Here the answer is yes, so the move is illegal. The engine then restores the old board and whose turn it was before trying another candidate.',
    takeaway:
      'Test the move and its undo together, including captured pieces, castling rights and any special pawn capture available on that turn.',
  },
  'chess-evaluation': {
    lead: 'A chess engine needs a way to compare positions before anyone wins. Counting the pieces works surprisingly well until a tempting capture leaves the most valuable piece exposed.',
    heading: 'How long does the gain last?',
    story:
      'Use a pawn as one unit of value. A rook is worth roughly five and a queen roughly nine. Looking only at White’s queen and Black’s rook, White starts four points ahead. When the queen captures the rook on d5, that advantage briefly jumps to nine.',
    reasoning:
      'Black has a pawn on e6 that can capture the queen on d5. Once it does, both major pieces are gone. Their contribution to the score is now zero, four points worse for White than at the start. The evaluation described each snapshot accurately. Stopping before the reply made the capture look good.',
    takeaway:
      'When an exchange is still in progress, look through the immediate recaptures before trusting a material score.',
  },
  minimax: {
    lead: 'If the other player could choose which version of your plan comes true, would you still play it? Minimax turns that question into a search rule.',
    heading: 'Let Black pick the ending',
    story:
      'White can grab a piece or make a quieter move. After the capture, one reply leaves White five points ahead. A different reply leaves White four behind. We score everything from White’s side, so a careful Black player will choose the lower score. The capture is worth minus four at this depth.',
    reasoning:
      'The quiet move leads to scores of one and two. Black again takes the smaller value, leaving White one point ahead. White chooses the larger of the two results, one over minus four. Negamax expresses the same reasoning by changing the sign of the score whenever the turn changes in a zero-sum game.',
    takeaway:
      'Keep the score’s point of view consistent, and remember that a deeper search can uncover a reply beyond the current horizon.',
  },
  'alpha-beta': {
    lead: 'Some chess positions can never affect the move you choose. Alpha–beta pruning lets a search prove that early and skip the rest of a branch.',
    heading: 'When one reply is enough',
    story:
      'White has finished examining a move. Black’s two replies give White three or five points, so White can count on at least three at this search depth. That score becomes a benchmark, called alpha. A second move has to beat it to be worth switching to.',
    reasoning:
      'The first reply to the second move gives White only two points. Black can already hold White to two, an upper limit called beta. An unexplored reply worth a hundred to White would simply be ignored by Black. A worse one would only lower the score. Either way, White keeps the first move.',
    takeaway:
      'Search promising moves early to establish useful bounds, then verify that pruning preserves the score of a full search at the same depth.',
  },
  cbam: {
    lead: 'An inspection camera sees a round metal part among scratches and specks. A robot needs to know exactly which pixels belong to the part before it can pick it up.',
    heading: 'From patches of light to a silhouette',
    story:
      'Imagine looking through a tiny window that shows only a few pixels at a time. A bright curve might belong to the rim of the part or to a scratch. Early filters in a network have much the same problem. They produce grids of responses, called feature maps, that preserve these local clues.',
    reasoning:
      'Deeper layers collect evidence from wider areas. A convolutional block attention module, or CBAM, learns to adjust the strength of different maps and then different locations within them. The network uses the resulting evidence to estimate a probability for every pixel. Together those estimates describe the outline, a task called image segmentation.',
    takeaway:
      'Cover a small patch and compare the predicted outlines to see which decisions depend on the evidence you removed.',
  },
  unet: {
    lead: 'You can recognize a coin in a tiny thumbnail, but tracing its edge is easier in the original photo. U-Net gives the network access to both views.',
    heading: 'A shortcut for the missing detail',
    story:
      'Start with a 32 by 32 image. The first half of U-Net, the encoder, records four maps at that resolution. Pooling summarizes nearby cells, leaving a grid just 16 cells across. The middle of the network builds eight maps on this smaller grid, where each cell draws on a larger patch of the image.',
    reasoning:
      'To return to full size, the decoder copies each coarse cell into a two-by-two block. All four copies agree, so they cannot tell us which corner held an edge. A skip connection brings the four original maps alongside the eight enlarged maps. New filters can now combine precise edges with the surrounding context.',
    takeaway:
      'When a mask finds the right object but misses fine edges, inspect the full-resolution features reaching the decoder.',
  },
  'channel-attention': {
    lead: 'A faint pattern across an entire image and one bright point can carry equally useful information. How can a network keep track of both with only two numbers?',
    heading: 'What the average leaves out',
    story:
      'Think of a channel as a grid measuring the strength of one learned feature at each location. A tiny grid contains 0, 0, 2 and 6. Its average is two. A second grid with two in every cell has the same average, yet only the first contains a sharp peak.',
    reasoning:
      'CBAM keeps each channel’s average and maximum. The same small network reads the averages and then the maxima across channels. For one channel the two scores might be 0.2 and 0.8. Adding them and passing the result through a sigmoid, a curve that maps scores between zero and one, gives a multiplier near 0.73.',
    takeaway:
      'A channel multiplier scales every cell together, so it changes a feature’s influence while preserving the location of its strongest response.',
  },
  'spatial-attention': {
    lead: 'Two points in an image can excite the same edge detector. One sits on a circular rim and the other on a scratch. Their surroundings give them away.',
    heading: 'Read the stack at one location',
    story:
      'Imagine eight translucent grids laid on top of each other. At one coordinate, read straight through the stack. The average of the eight numbers describes how strongly the features respond as a group. The maximum records the loudest single response. Repeat at every coordinate and the entire stack becomes two summary maps.',
    reasoning:
      'A learned filter reads a seven-by-seven neighborhood across both summaries. It can pick up arrangements that a single bright point cannot reveal. A sigmoid turns each resulting score into a multiplier between zero and one. This time every channel at the same location shares the multiplier, while neighboring locations can receive different values.',
    takeaway:
      'To distinguish channel attention from spatial attention, ask which cells must share a multiplier when the network scales the feature maps.',
  },
  'segmentation-training': {
    lead: 'A network can get almost every pixel right by calling an entire photograph background. That sounds impressive until you realize it missed the only part worth finding.',
    heading: 'Measure the shape you care about',
    story:
      'During training, a reference outline tells the network which pixels it should learn to recognize. On a separate image, turn its probabilities into a predicted mask by keeping pixels at or above 0.5. Suppose the true part covers 50 pixels and the prediction covers 40. The two outlines could still be far apart.',
    reasoning:
      'Lay the masks over each other. If 30 pixels match in the foreground, the prediction missed 20 and added ten. The Dice score counts each shared pixel twice, once for each mask, then divides by their combined sizes. That gives 60 out of 90, or about 67%. Empty background contributes nothing to the score.',
    takeaway:
      'Compare architectures on the same held-out images with the same training budget and threshold selection rule.',
  },
  recommender: {
    lead: 'Your friend gives five stars to every movie they love. You rarely give more than four. A recommender has to recognize when you still agree.',
    heading: 'A high rating depends on the viewer',
    story:
      'Two viewers rate the same pair of movies. The first gives five stars and three, the second four and two. Their ratings differ on both films. Subtract each person’s average and a pattern appears. Both put the first movie one star above their usual score and the second one star below.',
    reasoning:
      'Treat each pair of differences as an arrow. Cosine similarity measures how closely two arrows point in the same direction. These two line up exactly, giving a similarity of one. That sounds persuasive until you remember that two shared films gave us the entire comparison. One more film could change the picture.',
    takeaway:
      'Check the number of shared ratings alongside similarity, and keep missing ratings separate from ratings that express dislike.',
  },
  'neighbor-scores': {
    lead: 'You have never seen a film, but two people with similar tastes have. One loved it and the other was disappointed. How much should each opinion count?',
    heading: 'Borrow the surprise in a review',
    story:
      'Suppose you usually give three stars. A viewer whose taste closely follows yours gives this movie one star more than their own average. Another viewer gives it one star less than usual. These differences tell us how much the movie stood out to each person, even if they use different rating scales.',
    reasoning:
      'Give the closer match a weight of 0.8 and the weaker match 0.2. Their contributions are positive 0.8 and negative 0.2. Divide the sum by the total absolute weight, which happens to be one here. Adding that adjustment to your usual three stars produces an estimate of 3.6.',
    takeaway:
      'When no similar viewer has rated the film, fall back to a baseline and record how often the system needs that fallback.',
  },
  ranking: {
    lead: 'A recommender finds a film you would love and puts it in second place. Is that a success? It depends on how many recommendations fit on your screen.',
    heading: 'Hide a favorite and try to recover it',
    story:
      'Set aside a movie the viewer actually liked, Film C, before training the recommender. Remove titles already seen in the training history from the list of candidates. Now ask the system to rank what remains. It puts Film B first and Film C second. A single featured slot would miss the favorite.',
    reasoning:
      'With space for two titles, the same list earns a hit. To reward putting the favorite closer to the top, take the reciprocal of its rank. First place earns one, second place earns one half and tenth place earns one tenth. Average across viewers to compare systems on the same set of hidden favorites.',
    takeaway:
      'Match the evaluation cutoff to the number of visible slots and compare personalized results with a simple popularity ranking.',
  },
  'anomaly-detection': {
    lead: 'A motor runs a little warm and vibrates a little less than usual. Neither sensor crosses its warning line. An engineer who knows the machine might still pause.',
    heading: 'Two ordinary readings make an unusual pair',
    story:
      'When the motor works harder, heat and vibration usually rise together. Plot one dot per minute with temperature across the page and vibration up the side. Healthy readings form a narrow band sloping upward. A point below that band represents less vibration than we would expect at its temperature.',
    reasoning:
      'Measure each reading in units of its usual spread, called standard deviations. One unit above average for heat and one below for vibration puts the dot fairly close to the center. Yet very few healthy minutes resemble it. A useful anomaly score should account for the shape of that cloud as well as its center.',
    takeaway:
      'Investigate unusual pairs against the operating conditions and sensor history before concluding that the equipment has failed.',
  },
  mahalanobis: {
    lead: 'A step along a narrow trail is ordinary. The same step sideways might take you over the edge. Mahalanobis distance makes that distinction for a cloud of readings.',
    heading: 'Measure across the band and along it',
    story:
      'First measure heat and vibration relative to their usual values and divide by their individual standard deviations. Now turn the axes to follow the band of healthy readings. One axis measures how much the sensors rise together. The other measures how much they disagree. Each direction has its own typical spread.',
    reasoning:
      'A reading of plus one for heat and minus one for vibration lies entirely along the disagreement axis. Its distance from the center is about 1.41. With a correlation of 0.9, the spread in that direction is only about 0.316. Dividing by that narrow spread turns a modest move into a score of about 4.47.',
    takeaway:
      'Estimate the normal pattern from representative healthy runs and check whether unusually narrow directions make the score too sensitive to measurement noise.',
  },
  'alert-policy': {
    lead: 'Every false alarm costs a technician time. Every missed fault risks a more expensive repair. An anomaly score becomes useful when you decide which readings deserve a call.',
    heading: 'What does a quieter alert queue cost?',
    story:
      'Suppose a false alarm costs $5 and a missed fault costs $30. A sensitive cutoff raises twelve false alarms and misses one fault, for a total of $90. Moving to a medium cutoff removes eight false alarms but misses one additional fault. The team saves $40 and gives back $30.',
    reasoning:
      'The medium cutoff now costs $80. A stricter rule eliminates false alarms but misses four faults, bringing the cost to $120. Choose the medium rule using these validation results, then freeze it. Its cost on fresh test readings can still rise because the cases that helped choose the rule were only a sample.',
    takeaway:
      'Write down the costs and the conditions for revisiting them before using the final test set to estimate the policy’s performance.',
  },
}
