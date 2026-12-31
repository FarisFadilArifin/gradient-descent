import type { Story } from './storySpec'

export const modelStories: Record<string, Story> = {
  'model-lenet': {
    question:
      'The handwritten 7 slides a little to the right. What happens to the strongest match for its top bar?',
    answer: 'It slides right too',
    other: 'It stays at the old spot',
    why: 'The sorter looks for the same stroke at every spot. Averaging nearby matches can make a small shift matter less to the final reading.',
    focus: 'Filter',
    path: ['Handwritten 7', 'Find the top bar', 'Average nearby matches'],
    transfer: [
      'A stamp moves one pixel. Its strongest match moves within the same group of four. If the four scores only swap places, what happens to their average?',
      'It stays the same. The four scores still add to the same total, even though the strongest match moved.',
    ],
  },
  'model-alexnet': {
    question: 'When the camera checks fewer spots on the parking sign, which detail is easier to miss?',
    answer: 'A thin stroke of the P',
    other: 'The broad white rim',
    why: 'A thin stroke can fall between the places the camera checks most closely. Taking bigger steps saves work but can lose fine detail.',
    focus: 'Stride',
    path: ['Parking sign', 'Take bigger steps', 'Fewer places checked'],
    transfer: [
      'A scanner skips over narrow barcode lines. How would taking smaller steps affect its work?',
      'It would check more positions, giving the narrow lines more chances to register. Each extra check also costs time.',
    ],
  },
  'model-vgg': {
    question:
      'One tiny window sees a vertical line on the hotel sign. What would help it tell H from two separate bars?',
    answer: 'Combine nearby line clues',
    other: 'Strengthen that line alone',
    why: 'The crossbar matters too. Each new layer can combine small clues from the previous layer and see more of the letter.',
    focus: 'Reach',
    path: ['Hotel sign', 'Combine short lines', 'Recognize the H'],
    transfer: [
      'Can two rounds of looking three pixels across see a five-pixel mark?',
      'Yes, if the windows move one pixel at a time. Three neighboring results from the first round together cover five original pixels.',
    ],
  },
  'model-inception': {
    question:
      'The flower has a tiny center and long petals. Which view would preserve clues at both sizes?',
    answer: 'Keep narrow and wide views',
    other: 'Keep just the widest view',
    why: 'A small window can pick out the center while a wider one spans several petals. Keeping the results side by side lets the next layer use either clue.',
    focus: 'Branches',
    path: ['Garden flower', 'Look at several sizes', 'Keep center and petals'],
    transfer: [
      'A coin has fine lettering and a broad rim. If both views produce a score at the same spot, why keep the scores separate?',
      'The next layer can tell which score came from the lettering and which came from the rim. Adding them would hide that distinction.',
    ],
  },
  'model-resnet': {
    question: 'A wing edge already scores 0.8. What should the new path add to reach 1?',
    answer: 'A correction of 0.2',
    other: 'A fresh score of 1',
    why: 'The original 0.8 travels along a shortcut. The new path only needs to supply the missing 0.2 because the two paths add together.',
    focus: 'Add',
    path: ['Wing edge at 0.8', 'Add the missing 0.2', 'Edge strength of 1'],
    transfer: [
      'An outline on a map already has the right strength. What correction would preserve it?',
      'A correction of zero leaves the outline unchanged when the two paths meet. The shortcut carries the original strength through.',
    ],
  },
  'model-densenet': {
    question:
      'A camera has found the shirt outline. When it finds the stripes, how can it keep both clues available separately?',
    answer: 'Stack the two maps',
    other: 'Add them into one map',
    why: 'Each map records where a pattern appeared. Stacking keeps the outline and stripes on separate sheets that later layers can read again.',
    focus: 'Reuse',
    path: ['Shirt outline', 'Stack the stripe map', 'Reuse both clues'],
    transfer: [
      'A detector starts with two maps of a shoe. Three layers each contribute one new map. How many can the next layer read before any compression?',
      'Five. Both original maps stay available alongside the three new ones.',
    ],
  },
  'model-mobilenet': {
    question:
      'Two apple detectors need the same edges in the red, green and blue images. Which work can the phone share?',
    answer: 'Find edges once per color',
    other: 'Repeat all three searches',
    why: 'The phone can find edges in each color once. Different detectors can then mix the same readings in different proportions at each spot.',
    focus: 'Depthwise',
    path: ['Apple photo', 'Filter each color', 'Reuse the edge clues'],
    transfer: [
      'A camera adds a third detector for ripe tomatoes. It needs a different mix of the same color edges. Must it scan for those edges again?',
      'No. It can reuse the existing edge maps and learn a new mix at each location.',
    ],
  },
  'model-efficientnet': {
    question:
      'The garden camera doubles both the width and height of a ladybug photo. How many pixels must it now read?',
    answer: 'Four times as many',
    other: 'Twice as many',
    why: 'Each row doubles in length and there are twice as many rows. A sharper picture can reveal tiny spots, but the camera still needs enough processing power to use them.',
    focus: 'Scale',
    path: ['Tiny ladybug spots', 'Balance pixels and layers', 'Fit the battery budget'],
    transfer: [
      'A bird camera already captures fine feathers, but its small model struggles to combine them into wing shapes. Where else could you spend extra computing power?',
      'Try more layers to combine patterns or more detectors per layer to track different clues. Compare the results within the same power budget.',
    ],
  },
  'model-convnext': {
    question:
      'A close crop of plaid shows one crossing. What would help distinguish a repeating pattern from a single mark?',
    answer: 'See more nearby crossings',
    other: 'Enlarge the same crossing',
    why: 'A wider window sees how neighboring marks repeat. The model can then mix the clues it collected at each spot.',
    focus: 'Neighbors',
    path: ['Plaid fabric', 'Widen the view', 'Spot the repetition'],
    transfer: [
      'One tile in a mosaic looks like a plain square. Would mixing its colors alone reveal a checkerboard?',
      'No. The pattern depends on how the colors alternate across nearby tiles, so the model needs to look around the square too.',
    ],
  },
  'model-cbam': {
    question:
      'A red ribbon hangs among red cherries. After emphasizing red, what could help the picker favor the fruit?',
    answer: 'Focus on fruit locations',
    other: 'Turn up red everywhere',
    why: 'Both objects share the color. The model can first favor useful kinds of clues and then use nearby patterns to give more weight to likely fruit locations.',
    focus: 'What',
    path: ['Cherries in leaves', 'Favor useful clues', 'Focus on fruit regions'],
    transfer: [
      'A photo shows a yellow bus beside a yellow wall. Which adjustment could reduce the wall’s influence while keeping the bus bright?',
      'Reduce the weight at wall locations. Reducing yellow across the whole picture would also weaken the bus clue.',
    ],
  },
  'model-vit': {
    question:
      'Two butterfly wing tips have identical markings. What tells the model which patch came from the left?',
    answer: 'Its place in the picture',
    other: 'Its colors alone',
    why: 'Identical squares give the same color clues. Adding a position to each description lets the model tell the squares apart when it compares distant markings.',
    focus: 'Tokens',
    path: ['Butterfly wings', 'Give patches addresses', 'Compare the tips'],
    transfer: [
      'A photo shows two matching shoes on opposite sides of a shelf. Must the left shoe pass a clue through every patch in between?',
      'No. When every patch can compare itself with every other patch, the left shoe can use a clue from the right in one step.',
    ],
  },
  'model-rnn': {
    question:
      '“I liked it” and “I never liked it” end the same way. Which clue must reach the final word to tell the reviews apart?',
    answer: 'The earlier “never”',
    other: 'The final “it” alone',
    why: 'Each word changes a small memory passed to the next word. If “never” leaves a trace, it can change how the app interprets “liked”.',
    focus: 'Memory',
    path: ['Read “never”', 'Pass the clue along', 'Rate the review'],
    transfer: [
      '“The store is open” and “The store is rarely open” both end with “open”. If the memory is identical just before that word, can the same reader tell them apart?',
      'No. The same ending applied to the same memory gives the same result, so the clue from “rarely” must survive.',
    ],
  },
  'model-lstm': {
    question:
      'The café line is short now. Can the model show a quiet counter and still remember the morning rush?',
    answer: 'Yes, keep the sales in memory',
    other: 'No, a quiet display erases them',
    why: 'The model can control what it shows separately from what it stores. Earlier sales can still help plan tomorrow’s pastry order.',
    focus: 'Write',
    path: ['Morning rush', 'Keep the sales history', 'Show a quiet counter'],
    transfer: [
      'A rain gauge stops ticking at noon. Should a report of zero current rainfall force the model to forget the morning rain?',
      'No. It can show a low current reading while keeping a record of earlier rainfall for a later estimate.',
    ],
  },
  'model-gru': {
    question:
      'A busy airport lounge suddenly looks quiet. If the model keeps most of its old memory, which way will the new memory lean?',
    answer: 'Toward the busy lounge',
    other: 'Toward the quiet moment',
    why: 'The model makes a fresh estimate and blends it with the old one. A larger share of the old estimate makes one quiet observation count less.',
    focus: 'Update',
    path: ['Busy lounge', 'Blend in a quiet moment', 'Updated crowd estimate'],
    transfer: [
      'A shop was busy. A fresh estimate uses only the latest slow minute. Can the old rush still affect the final estimate?',
      'Yes. The old memory can go straight into the final blend, even when it had no role in making the fresh estimate.',
    ],
  },
  'model-wavenet': {
    question:
      'Each sound filter can read just two samples. How could the speaker reach farther back with the same number of layers?',
    answer: 'Space the readings farther apart',
    other: 'Always read adjacent samples',
    why: 'Earlier layers collect nearby details. Later layers can combine those results across wider gaps, reaching farther into the past while predicting the next sound.',
    focus: 'Dilation',
    path: ['Past voice samples', 'Widen the gaps', 'Predict the next sample'],
    transfer: [
      'A drummer repeats a beat every eight ticks. Could a filter use the tick eight places ago without looking ahead?',
      'Yes. A filter can pair the current reading with one eight ticks earlier. Both are already available when predicting the next tick.',
    ],
  },
  'model-mamba': {
    question: 'The order is for Mina. When the barista reads “iced”, what should happen to the name?',
    answer: 'Keep Mina and update the drink',
    other: 'Replace Mina with “iced”',
    why: 'A word can change some parts of a running memory more than others. “Iced” gives a drink detail and offers no replacement name.',
    focus: 'Step size',
    path: ['Order for Mina', 'Update the drink', 'Keep Mina on the cup'],
    transfer: [
      'A delivery note says “Door 6, blue gate, correction, door 9”. Which part should change the door number most?',
      'The correction to 9 should replace the earlier number. “Blue gate” can update the description without overwriting the door number.',
    ],
  },
  'model-word2vec': {
    question: 'Which pattern would help a menu search learn that “coffee” and “tea” are related?',
    answer: 'Both often follow “hot”',
    other: 'Both appear equally often',
    why: 'Words that fit the same surroundings give the model similar prediction tasks. Equal counts alone say little about how the words are used.',
    focus: 'Neighbors',
    path: ['Coffee and tea', 'Predict nearby words', 'Learn similar uses'],
    transfer: [
      'A bakery’s orders often say “fresh bread” and “fresh rolls”. Could the model relate bread and rolls even if they never appear together?',
      'Yes. Across many orders, shared neighbors such as “fresh” can bring their descriptions closer together.',
    ],
  },
  'model-transformer': {
    question:
      'On a menu, “té” means tea and “verde” means green. After writing “green”, which Spanish word should the translator consult?',
    answer: '“Té”, the first word',
    other: '“Verde”, the second word',
    why: 'The order changes in English. The translator can look back at either source word each time it writes a new word, so the first Spanish word can supply the last English one.',
    focus: 'Cross-attention',
    path: ['Read “té verde”', 'Look back at “té”', 'Finish “green tea”'],
    transfer: [
      '“Casa blanca” means “white house”. After writing “white”, why is it useful to look back at “casa”?',
      '“Casa” supplies “house”. The next English word can draw on the first Spanish word even though their positions differ.',
    ],
  },
  'model-bert': {
    question: 'The sentence begins “The bat”. Which ending points more strongly to an animal?',
    answer: '“Flew away”',
    other: '“Broke in half”',
    why: 'The words before “bat” leave both meanings open. A reader that sees the whole sentence can use later words to settle on the more likely meaning.',
    focus: 'Read both ways',
    path: ['Read “the bat”', 'Look ahead to “flew”', 'Favor the animal'],
    transfer: [
      'In “They reached the bank of the river”, could a reader use “river” to interpret “bank”?',
      'Yes. A reader with the whole sentence can use clues on either side, so the later word favors the water’s edge.',
    ],
  },
  'model-gpt': {
    question:
      'While learning to suggest “soon” after “see you”, which words should the keyboard be allowed to read?',
    answer: 'Only “see you”',
    other: 'All of “see you soon”',
    why: 'The keyboard will only have the typed words when someone uses it. Hiding “soon” makes the model practice predicting the answer before it can see it.',
    focus: 'Causal mask',
    path: ['Read “see you”', 'Hide later words', 'Suggest the next word'],
    transfer: [
      'A writer accepts “morning” after “good”. Can the keyboard use “morning” for its next suggestion?',
      'Yes. Once accepted, “morning” joins the visible text. The keyboard can read both words while predicting the one that follows.',
    ],
  },
  'model-llama': {
    question:
      'Four readers look back at a long train chat. If they share saved clues in pairs, how many sets of clues must they store per word?',
    answer: 'Two sets',
    other: 'Four sets',
    why: 'Each pair stores one shared set. The readers can still ask different questions about the same saved information, such as the departure time or the platform.',
    focus: 'Sharing',
    path: ['Long train chat', 'Share saved clues', 'Store fewer copies'],
    transfer: [
      'A travel assistant has eight readers in two groups of four. If the chat doubles in length, does sharing keep the total storage fixed?',
      'No. Each new token still needs two sets of saved clues in that layer. Doubling the token count doubles that storage.',
    ],
  },
  'model-moe': {
    question:
      'A depot has eight stations. If the dispatcher picks the best two for each parcel, how many stations handle this parcel?',
    answer: 'Only the chosen two',
    other: 'All eight before choosing',
    why: 'The dispatcher scores the routes first. Only the selected stations do the main work, and the model combines their results.',
    focus: 'Route',
    path: ['One parcel', 'Choose two stations', 'Combine their results'],
    transfer: [
      'A help desk routes every request to two specialists. Could one specialist still get overwhelmed?',
      'Yes. Many requests may rank the same specialist highly, so selecting only two per request does not guarantee an even workload.',
    ],
  },
  'model-swin': {
    question:
      'Two neighboring pieces of a butterfly wing sit on opposite sides of a window border. What could let them compare markings in the next layer?',
    answer: 'Shift the window borders',
    other: 'Repeat the same windows',
    why: 'A fixed border keeps those pieces in separate groups. Moving the border can put them together without comparing every piece in the photo at once.',
    focus: 'Shift',
    path: ['Butterfly photo', 'Shift window borders', 'Connect nearby patches'],
    transfer: [
      'A road crosses the seam between two regions on a map. Will shifting the windows once connect every part of the whole road?',
      'It can connect nearby pieces across the seam. Farther parts may need more rounds of sharing or larger regions.',
    ],
  },
  'model-yolo': {
    question:
      'A parcel crosses three grid squares on the conveyor. In the original detector, which square takes responsibility for finding it?',
    answer: 'The one holding its center',
    other: 'Every square it touches',
    why: 'The center gives the parcel one home square. A box predicted there can stretch beyond the square to cover the parcel.',
    focus: 'Grid',
    path: ['Parcels on a belt', 'Locate each center', 'Draw the boxes'],
    transfer: [
      'A long surfboard stretches across a beach photo. Can a single small grid square predict a box that covers the whole board?',
      'Yes. The square containing the board’s center can predict a width and height larger than the square itself.',
    ],
  },
  'model-unet': {
    question:
      'After shrinking a map, the inner corner of an L-shaped roof disappears. What could help trace the notch again?',
    answer: 'Bring back an earlier detailed view',
    other: 'Enlarge the blurred shape alone',
    why: 'A large blurry tile can hide the exact spot where roof becomes yard. An earlier, finer map can supply that missing boundary as the outline is rebuilt.',
    focus: 'Skip',
    path: ['L-shaped roof', 'Restore fine details', 'Trace the inner corner'],
    transfer: [
      'A trail map must preserve a narrow bend between two trees. Why combine the broad view with an earlier detailed map?',
      'The broad view helps identify the trail. The detailed map helps place the turn without filling in the gap between the trees.',
    ],
  },
  'model-sam': {
    question:
      'You click the butterfly, then the flower in the same photo. Which work can the sticker tool reuse?',
    answer: 'Its reading of the photo',
    other: 'The butterfly’s exact outline',
    why: 'The picture stays the same while the click changes the request. The tool can use the saved picture details with the new point to trace a different object.',
    focus: 'Prompt',
    path: ['Garden photo', 'Point to the subject', 'Trace a sticker'],
    transfer: [
      'A click on a wheel selects the entire bicycle. How could another click help select just the wheel?',
      'Marking the frame as outside the selection gives the model another clue about the intended boundary. The picture itself can stay unchanged.',
    ],
  },
  'model-vae': {
    question:
      'A worksheet maker draws two versions of a handwritten 7. If the range of possible codes shrinks to a single point, how will the drawings compare?',
    answer: 'They will match',
    other: 'Their slants will differ more',
    why: 'With no spread, both draws give the same code. The drawing rule in this example turns that code into the same shape each time.',
    focus: 'Sample',
    path: ['Handwritten 7', 'Sample a plausible code', 'Draw a variation'],
    transfer: [
      'A designer samples two chair designs on opposite sides of one center. What happens to their codes if she doubles the spread and keeps the same random draws?',
      'Each code moves twice as far from the center. The shapes can change in several ways, so a seat need not become twice as wide.',
    ],
  },
  'model-gan': {
    question:
      'The studio’s judge spots an invented vase. Who should change during the next round if the goal is to draw more convincing vases?',
    answer: 'The designer, using the verdict',
    other: 'The judge, by becoming less strict',
    why: 'The judge learns to spot invented designs. The designer can use feedback from that same judgment to make its drawings look more like the studio collection.',
    focus: 'Judge',
    path: ['Invent a vase', 'Ask the judge', 'Learn from the verdict'],
    transfer: [
      'A fabric designer repeats one convincing pattern for every random starting point. Has it learned the whole collection?',
      'Probably not. One pattern may please the judge while missing the range of patterns in the real collection.',
    ],
  },
  'model-diffusion': {
    question:
      'When training on a mountain postcard, why deliberately add static and keep a record of it?',
    answer: 'To check the noise estimate',
    other: 'To reuse that exact static later',
    why: 'The model can guess what was added and compare its guess with the recorded noise. It can then use that skill repeatedly to turn fresh static into a new scene.',
    focus: 'Predict',
    path: ['Fresh static', 'Estimate noise in steps', 'A mountain postcard'],
    transfer: [
      'A model starts a new beach scene from random noise. Does it need a clean picture of that exact beach at each step?',
      'No. It uses the current picture and the stage of the process to estimate noise, then makes a small update and repeats.',
    ],
  },
  'model-gcn': {
    question:
      'Station A is 10% full. Its two neighbors are at 30% and 80%. If all three count equally, what happens to A’s crowd estimate?',
    answer: 'It rises to 40%',
    other: 'It rises to 55%',
    why: 'The station counts its own reading along with both neighbors. Dividing 120 by three gives 40, while 55 would leave out the quiet station itself.',
    focus: 'Gather',
    path: ['Three linked stops', 'Average all three', 'A new crowd estimate'],
    transfer: [
      'Three linked shops each average the same three stock readings, including their own. Can you still tell which shop started with the most stock from those averages?',
      'No. All three finish with the same average. Sharing information this way has erased the original differences.',
    ],
  },
  'model-gat': {
    question:
      'Two river sensors read 90% and 10%. If the higher reading gets more than half the weight, where will the combined reading land?',
    answer: 'Above 50%',
    other: 'Exactly at 50%',
    why: 'An even split gives 50%. Giving the higher reading a larger share pulls the result toward 90%.',
    focus: 'Combine',
    path: ['Two river sensors', 'Weight each reading', 'One combined signal'],
    transfer: [
      'Two traffic counters read 80 and 20. A nearby junction gives the first counter three quarters of the weight. What signal reaches it?',
      'The first counter contributes 60 and the second contributes 5. Together they give 65, closer to the counter with the larger share.',
    ],
  },
  'model-simclr': {
    question:
      'No one has labeled the wildlife photos. Which pair can you identify as a match before training begins?',
    answer: 'Two crops of one photo',
    other: 'Two photos with similar colors',
    why: 'You know which original produced each crop. Trying to match those views gives the model a reason to find clues that survive changes in framing and color.',
    focus: 'Compare',
    path: ['One wildlife photo', 'Match two views', 'Learn shared features'],
    transfer: [
      'Two separately photographed bicycles happen to be identical. Would the basic matching exercise treat those two photos as a known pair?',
      'No. It pairs views from one original. Similar bicycles in separate photos may compete even though they show the same kind of object.',
    ],
  },
  'model-clip': {
    question:
      'You search for “butterfly” after importing a new photo with no tags. Could that photo appear first?',
    answer: 'Yes, if the picture fits',
    other: 'Only after someone tags it',
    why: 'The model learns from pictures paired with captions. It can compare a new phrase with what it sees in each picture, even when that picture has no tags.',
    focus: 'Directions',
    path: ['Search for “butterfly”', 'Compare text and images', 'Rank matching photos'],
    transfer: [
      'A search for “red bicycle” returns a red car first. Does first place prove that the photo contains a bicycle?',
      'No. First place only means the model scored it above the other candidates. A strong color match could still lead it astray.',
    ],
  },
}
