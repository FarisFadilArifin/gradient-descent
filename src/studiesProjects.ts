import type { Investigation } from './investigation.ts'

export default {
  'chess-engine': {
    question: 'Can one forgotten bit create hundreds of phantom paths?',
    bridge:
      'Testing the pinned rook required a temporary board. Now take away the pin and keep the board fixed. White has a king on e1 and a rook on h1. Black has a king on e8. Can you tell from the picture whether White may castle?',
    design:
      'Count legal move sequences from these squares twice, with White to move. Change only the right to castle. A ply is one move by one side. Count paths ending at exactly the selected depth, so two move orders reaching one position still count twice.',
    axis: 'Depth in plies',
    series: ['Right intact', 'Right lost'],
    unit: 'paths',
    code: `def steps(k):
    x, y = k
    for a in range(max(0,x-1), min(8,x+2)):
        for b in range(max(0,y-1), min(8,y+2)):
            if (a,b) != k:
                yield (a,b)
def rays(r, blockers):
    if r is None:
        return
    for dx,dy in [(1,0),(-1,0),(0,1),(0,-1)]:
        x,y = r
        while True:
            x,y = x+dx,y+dy
            if not (0 <= x < 8 and 0 <= y < 8) or (x,y) in blockers:
                break
            yield (x,y)

def count(d, w, r, b, white, right):
    if d == 0:
        return 1
    if white:
        moves = [(q,r) for q in steps(w)
                 if q != r and q != b and q not in steps(b)]
        moves += [(w,q) for q in rays(r, {w,b})]
        # In this endgame only the opposing king can attack the path.
        path = {(4,0),(5,0),(6,0)}
        if right and path.isdisjoint({b, *steps(b)}):
            moves.append(((6,0),(5,0)))
        return sum(count(d-1,k,t,b,False,False) for k,t in moves)
    total = 0
    for q in steps(b):
        rook = None if q == r else r
        if q != w and q not in steps(w) and q not in rays(rook, {w}):
            total += count(d-1,w,rook,q,True,False)
    return total

for depth in range(5):
    start = [(4,0),(7,0),(4,7),True]
    print(depth, count(depth,*start,True), count(depth,*start,False))`,
    trace: [
      'Number files and ranks from zero. A king checks eight neighboring squares. A rook walks each straight ray until an occupied square or the board edge.',
      'Here every White move uses the king or rook, so it clears the right. The path test rejects a castle if the black king occupies or attacks e1, f1 or g1. This shortcut assumes exactly these three pieces and the two White starting squares.',
      'At depth one, White has five king moves and nine rook moves. Castling moves both pieces but adds just one branch. At depth zero the empty sequence counts once.',
    ],
    finding:
      'The right adds just one first move, yet the gap reaches 7,059 − 6,786 = 273 paths at depth four. After castling the rook controls the f-file, leaving just three immediate Black replies. A cache keyed only by the picture would merge the two counts.',
    limit:
      'Move Black’s king from e8 to g2 by replacing (4,7) with (6,1) in start. The king would cross an attacked square on f1, so the two columns should now agree. Remove the path test and rerun. Their first disagreement pinpoints where the generator confused a historical right with permission to castle now.',
    challenge:
      'In a fresh position there are 17 ordinary moves, each with four replies. One legal castle has just two replies. How many two-ply paths are there?',
    answer: 70,
    trap: 72,
    hint: 'The castle changes the reply count. Do not give it the same branching factor as an ordinary move.',
    solution:
      'The ordinary moves contribute 17 × 4 = 68 paths. Add the two continuations after castling to get 70. To debug a discrepancy, split the count by first move.',
    source: [
      'FIDE Laws of Chess · Castling, article 3.8.2',
      'https://handbook.fide.com/chapter/e012023',
    ],
  },
  'chess-evaluation': {
    question: 'Why can searching one move deeper make a score worse?',
    bridge:
      'Our queen took a rook worth five and exposed herself to a pawn. Test a whole exchange on that square. If the search stops after a capture, can the winner of a material count depend on whose turn comes next?',
    design:
      'White commits to the first capture. Thereafter each side may recapture or keep the current material balance. The static search stops at the depth limit. A small quiescence search extends the same line until the exchanges run out. Compare both as changes from White’s starting balance.',
    axis: 'Nominal cutoff in plies',
    series: ['Stop at cutoff', 'Extend captures'],
    unit: 'pawns',
    code: `# Signed changes from White's perspective.
gains = [5, -9, 1, -3, 3]
def static(ply):
    return sum(gains[:ply])

def exchange(ply, limit, extend):
    hold = static(ply)
    if ply == len(gains) or (ply >= limit and not extend):
        return hold
    capture = exchange(ply+1, limit, extend)
    choose = min if ply % 2 else max
    return choose(hold, capture)

for limit in range(1, len(gains)+1):
    print(limit, exchange(1,limit,False), exchange(1,limit,True))`,
    trace: [
      'Each entry prices the piece just lost. The queen capture earns 5. Losing that queen on Black’s next turn changes the total to 5 − 9 = −4.',
      'At an odd ply Black moves next and minimizes White’s balance. White maximizes at even plies. Comparing with hold models declining a bad exchange.',
      'Start at ply one to force the same initial capture in both searches. Otherwise White could simply avoid the experiment and the loss would disappear.',
    ],
    finding:
      'Stopping after White’s first capture gives +5. One reply later the estimate is −4. It reaches the extended score of −3 at depth three, falls back to −4 at depth four, then recovers. A coincidental match at a single cutoff is weak evidence of stability.',
    limit:
      'The exchange assumes a quiet alternative preserves material and that only one capture matters at each turn. A checked king cannot simply decline to respond. Test positions with checks using all legal evasions and compare against a deeper full search.',
    challenge:
      'White must capture a bishop worth 3 with a rook worth 5. Black may take the rook with a pawn. White could then take that pawn worth 1 for free. Under best play what is White’s net change in pawns?',
    answer: -1,
    trap: -2,
    hint: 'You stopped while White still had a profitable reply.',
    solution:
      'White recovers the pawn, so the exchange ends at 3 − 5 + 1 = −1. Black prefers that line to declining and leaving White ahead by 3.',
  },
  minimax: {
    question: 'Can adding five good replies make a move any safer?',
    bridge:
      'The capture had an attractive continuation worth +5 and a refutation worth −4. A refutation is one reply that spoils the plan. Suppose a move generator now finds many more ways for Black to blunder. Should White switch away from a quiet move?',
    design:
      'Keep one bad outcome and add distinct replies worth +5. Compare the capture’s worst case with its average against an opponent choosing uniformly among generated replies. Use a quiet alternative worth +1 against every reply as the decision benchmark.',
    axis: 'Favorable replies to the capture',
    series: ['Careful opponent', 'Uniform opponent'],
    unit: 'pawns',
    code: `from statistics import mean
def replies(count):
    return [-4] + [5]*count

def assess(row):
    worst = min(row)
    average = mean(row)
    assert worst <= average <= max(row)
    return worst, round(average,4)

for n in range(1,9):
    low, avg = assess(replies(n))
    print(n, low, avg)`,
    trace: [
      'Each copy is a distinct move with the same score. The opponent has n + 1 choices because the refutation stays legal.',
      'Minimax asks which result Black can force. An average instead gives each legal reply probability 1/(n + 1). With one favorable reply, (5 − 4)/2 = 0.5.',
      'Compare each column to +1. The decision at the root depends on the model of the opponent, even when the evaluator and all scores agree.',
    ],
    finding:
      'With two favorable replies, the mean reaches (10 − 4)/3 = 2. The uniform model now favors capturing. Even with eight favorable replies, minimax stays at −4. One refutation suffices, regardless of how many inferior options Black has.',
    limit:
      'Uniform play is a hypothesis about behavior. On held-out games, estimate how often opponents actually find the refutation by skill level. If they consistently find it, counting alternatives badly overstates the value of a trap.',
    challenge:
      'A different capture pays +7 unless the opponent finds a reply worth −3. A quiet move guarantees +2. At what percentage chance of finding the refutation are the two moves tied in expectation?',
    answer: 50,
    trap: 70,
    hint: 'The comparison is with the quiet move’s positive return. Solving for zero expected gain sets the wrong benchmark.',
    solution:
      'If p is the refutation probability, the expected return is 7(1 − p) − 3p = 7 − 10p. Set this equal to 2 and obtain p = 0.5, or 50%.',
  },
  'alpha-beta': {
    question: 'When does an apparent tie hide a losing move?',
    bridge:
      'Once White can guarantee six, Black needs just one reply worth six or less to rule out a better alternative. But what exactly has the search proved about that alternative? A cutoff can return a bound that looks just like a complete score.',
    design:
      'Three moves face three replies apiece. A and C genuinely tie for first. B can look equal until a worse reply appears. Hold the tree fixed, vary how many replies are inspected before the refutation in B, and compare pruning with the full nine-leaf search.',
    axis: 'Position of the −2 reply in B',
    series: ['Full search', 'With pruning'],
    unit: 'leaves',
    code: `def tree(pos):
    b = [8, 6]
    b.insert(pos-1, -2)
    return {'A':[8,6,9], 'B':b, 'C':[7,9,6]}

def prune(rows):
    best, chosen, visits = float('-inf'), None, 0
    for name, replies in rows.items():
        bound = float('inf')
        for score in replies:
            visits += 1
            bound = min(bound,score)
            if bound <= best:
                break
        if bound > best:
            best, chosen = bound, name
    exact = {m:min(row) for m,row in rows.items()}
    assert best == max(exact.values()) == exact[chosen]
    return visits

for position in [1,2,3]:
    rows = tree(position)
    print(position, sum(map(len,rows.values())), prune(rows))`,
    trace: [
      'A establishes a guarantee of min(8, 6, 9) = 6. In B, slide −2 among 6 and 8 without changing the exact minimum.',
      'Black can choose the least score seen so far. This gives an upper bound on White’s guarantee. Replace the incumbent only for a strict improvement. The assertion checks the chosen move as well as the value.',
      'Count visited leaves in the search itself. The extra full evaluation is a correctness check and is excluded from that count.',
    ],
    finding:
      'Moving −2 from slot one to slot two raises the count from seven to eight. Moving it to slot three costs nothing extra. The six in slot two now triggers the cutoff. That six is an upper bound on B, whose true value is −2.',
    limit:
      'Replace the strict update with ≥ and put B last, after C. For a late refutation, B’s apparent six can displace the genuine winner. If your assertion only compares returned root values, the bug escapes. Reorder the rows to test that distinction.',
    challenge:
      'A complete move guarantees 4. A new minimizing branch has replies [4, −5, 8] in that order. After cutting off at the first reply, by how many points does the bound exceed the exact branch value?',
    answer: 9,
    trap: 0,
    hint: 'A tie with the current guarantee stops the search. It says nothing about the unseen minimum.',
    solution:
      'The returned bound is 4. The true minimum is −5, so the gap is 4 − (−5) = 9. A cached value needs a tag distinguishing upper bounds from exact evaluations.',
  },
  cbam: {
    question: 'If multiplication commutes, why does the order of attention gates matter?',
    bridge:
      'You just multiplied each inspection-camera feature by a channel weight and a location weight. Swapping those two numbers cannot change the product. A real module computes the second weight from an image that the first gate has already changed.',
    design:
      'Use two channels at three positions. Increase one response while holding every rule fixed. Run channel-first and position-first. Measure the largest absolute difference between outputs, first freezing both masks from the input, then letting the second mask respond to the first. These small gates use hand-chosen weights.',
    axis: 'First cell in channel one',
    series: ['Both masks frozen', 'Recompute second mask'],
    unit: 'response units',
    code: `from math import exp
from statistics import mean
def mask(row):
    logit = (mean(row) + max(row))/2 - 3
    return 1/(1+exp(-logit))
def apply(x, reference, spatial):
    groups = zip(*reference) if spatial else reference
    weights = [mask(row) for row in groups]
    return [[v*weights[j if spatial else i]
             for j,v in enumerate(row)] for i,row in enumerate(x)]

def pair(x, first_spatial, refresh):
    y = apply(x, x, first_spatial)
    return apply(y, y if refresh else x, not first_spatial)
def gap(x, refresh):
    a = pair(x, False, refresh)
    b = pair(x, True, refresh)
    return max(abs(p-q) for r,s in zip(a,b) for p,q in zip(r,s))

for cell in [2,3,4,5,6,7,8,9]:
    image = [[cell,4,2], [1,6,9]]
    print(cell, round(gap(image,False),6), round(gap(image,True),6))`,
    trace: [
      'Rows are channels and columns are locations. For a row [8, 4, 2], the average is 14/3 and the maximum is 8. The gate logit is (14/3 + 8)/2 − 3 ≈ 3.33.',
      'Read the reference to build weights, but multiply the current tensor. This separation lets you freeze a mask without accidentally undoing the first operation.',
      'At input 2 the first row still peaks at 4. Above 4 the moving cell becomes the maximum. Compare all six output cells and keep the largest discrepancy. Rounding removes tiny differences from floating-point multiplication.',
    ],
    finding:
      'At input 5 the frozen gap is zero and the recomputed gap is 0.641113. Channel-first sees the row [5, 4, 2]. Spatial-first scales its entries differently, shifting the largest response from the first cell to the second. The channel gate now receives a different maximum as well as a different mean.',
    limit:
      'This tests dependence on order. It cannot tell which order yields better masks after training. Train both arrangements with matched budgets, images and seeds. If held-out Dice differences change sign across seeds, an ordering advantage remains uncertain.',
    challenge:
      'A response of 10 gets a channel weight of 0.6. Its spatial weight is 0.5 when frozen and 0.2 after recomputation. What is the absolute change in output?',
    answer: 1.8,
    trap: 3,
    hint: 'The spatial gate receives an already scaled response. Using 10 directly overstates the change.',
    solution:
      'The channel leaves 6 units. The two spatial outputs are 3 and 1.2, a difference of 1.8. A small upstream weight can suppress even a large downstream gate change.',
    source: [
      'Woo et al. · CBAM, gate arrangements in Table 3',
      'https://arxiv.org/pdf/1807.06521#page=7',
    ],
  },
  unet: {
    question: 'Can two skip tensors agree in shape yet lose every second edge?',
    bridge:
      'Our decoder enlarged a coarse map and joined it to a sharp skip map. On odd image sizes, the upsampled map can be one pixel too long. Removing a pixel fixes the length. Which end should you trim?',
    design:
      'Scan a single bright pixel along a seven-pixel strip. Add zero on the right, max-pool pairs and duplicate each pooled value. A tiny decoder retains a pixel only when the skip and enlarged maps both fire. Compare cropping the added end with cropping the opposite end.',
    axis: 'Bright pixel index, starting at zero',
    series: ['Crop right', 'Crop left'],
    unit: '% recovered',
    code: `def expand(skip):
    padded = skip + [0]
    pooled = [max(padded[i:i+2]) for i in range(0,len(padded),2)]
    return [v for v in pooled for _ in range(2)]

def recovered(skip, coarse):
    assert len(skip) == len(coarse)
    joined = list(zip(skip,coarse))
    predicted = [int(edge + region >= 2) for edge,region in joined]
    return 100 * sum(predicted) / sum(skip)

for i in range(7):
    fine = [int(j == i) for j in range(7)]
    up = expand(fine)
    print(i, recovered(fine,up[:-1]), recovered(fine,up[1:]))`,
    trace: [
      'At index 3, pooling sends the impulse into pair 1, covering indices 2 and 3. Duplication turns one active cell back into two active cells.',
      'A sum of two requires both inputs to be one. Every predicted positive therefore lies on an original positive. The fraction retained measures foreground recall for this particular decoder.',
      'The two slices both have length seven. Removing the first entry moves the active pair from [2, 3] to [1, 2], so the peak at 3 loses its supporting region.',
    ],
    finding:
      'Cropping on the right recovers all seven impulses. Cropping on the left misses indices 1, 3 and 5, yet every even-index test passes. A single centered test on a different image size could have concealed the bug.',
    limit:
      'This hard agreement rule isolates alignment. A learned convolution can sometimes compensate for a fixed shift. Sweep impulses across both axes, several sizes and pooling phases. If the error follows image content instead of phase, inspect the features too.',
    challenge:
      'A length-nine strip is right-padded to ten. Its only bright cell has zero-based index 7. Pool pairs, duplicate, then mistakenly remove the leftmost entry. What is the largest active index in the enlarged map after cropping?',
    answer: 6,
    trap: 7,
    hint: 'A left crop renumbers every surviving element, even when it removes a zero.',
    solution:
      'Index 7 activates the pair [6, 7]. Removing the first entry moves that pair to [5, 6]. The largest active index is 6, so no coarse support remains at 7.',
  },
  'channel-attention': {
    question: 'Which pixel can move a global gate five times as much?',
    bridge:
      'Average and maximum pooling distinguish a uniform channel from a sharp peak. Now reverse the question. If one cell changes by a tiny amount, how strongly can it influence the common multiplier sent back to every location?',
    design:
      'Keep four cells at mean 2 and vary the unique peak. At each setting, nudge just one cell up and down by 0.001. Divide the resulting change in the sigmoid gate by 0.002. This estimates a derivative, the gate’s local sensitivity to that cell.',
    axis: 'Peak response',
    series: ['Nudge the peak', 'Nudge another cell'],
    unit: 'gate change per unit',
    code: `from math import exp
from statistics import mean
def gate(x):
    score = (mean(x)+max(x))/2 - 4
    return 1/(1+exp(-score))

def slope(x, i, step=0.001):
    plus, minus = x.copy(), x.copy()
    plus[i] += step
    minus[i] -= step
    return round((gate(plus)-gate(minus))/(2*step),6)

for peak in [2.5,3,4,5,6,7,8]:
    row = [peak] + [(8-peak)/3]*3
    print(peak, slope(row,0), slope(row,1))`,
    trace: [
      'This is the earlier shared map g(x) = x/2 − 2 applied to both summaries. When the peak is 6 and the average 2, the logit is zero and the gate is exactly 0.5.',
      'Copies prevent the first perturbation from contaminating the next. A nonpeak changes the mean by one quarter of its nudge. The unique winner changes the maximum by the full nudge too.',
      'The sweep preserves the mean across reference rows. A derivative probe inside one row deliberately changes just one coordinate. Those are two different interventions.',
    ],
    finding:
      'At peak 6 the two slopes are 0.15625 and 0.03125. The sigmoid slope is 0.5 × 0.5 = 0.25. Multiply by 0.5 × (1 + 1/4) for the winner and 0.5 × 1/4 for another cell. The ratio stays five even when both slopes shrink away from zero logit.',
    limit:
      'At a tied maximum, increasing one winner and decreasing it have different effects. Try a flat channel and compare one-sided slopes. Also distinguish the derivative of the gate from the derivative of a gated feature, which includes a direct multiplication path.',
    challenge:
      'An eight-cell map has one clear winner and the same equal-weight mean and max branches. What is the ratio of winner sensitivity to nonwinner sensitivity for the gate alone?',
    answer: 9,
    trap: 8,
    hint: 'The winner affects both summaries. Counting only the maximum branch drops its share of the average.',
    solution:
      'The winner contributes 1 + 1/8 and its neighbor contributes 1/8. Shared factors cancel. The ratio is 9, so a single speck can strongly influence how the channel is scaled.',
    source: ['Woo et al. · CBAM, channel pooling', 'https://arxiv.org/pdf/1807.06521#page=5'],
  },
  'spatial-attention': {
    question: 'Can an image boundary masquerade as a change in texture?',
    bridge:
      'The spatial gate changed when you strengthened the center’s neighbors. Suppose the object is a perfectly uniform strip. Moving the filter near an edge can still change what it sees because some samples now fall outside the image.',
    design:
      'Every pixel has two channels with values 2 and 6. Average and maximum pooling across channels give two constant maps. Apply a seven-position filter along the strip. Outside it, supply either zeros or copies of the nearest valid pixel. Compare gate values at every center.',
    axis: 'Filter center, starting at zero',
    series: ['Zero padding', 'Copy edge'],
    unit: 'gate weight',
    code: `from math import exp
from statistics import mean
image = [[2,6]]*9
maps = [(mean(v), max(v)) for v in image]

def gate(center, copy):
    total = 0
    for j in range(center-3, center+4):
        if copy:
            j = max(0, min(j,len(maps)-1))
        if 0 <= j < len(maps):
            avg, peak = maps[j]
            total += (avg + peak)/2
    logit = total/7 - 5
    return round(1/(1+exp(-logit)),5)

for x in range(len(maps)):
    print(x, gate(x,False), gate(x,True))`,
    trace: [
      'Averaging across channels gives 4. The maximum is 6. This filter weights them equally, so every real position supplies (4 + 6)/2 = 5.',
      'At center zero only four positions are in range. Zero padding leaves the divisor at seven. Copying the boundary makes all seven contributions equal.',
      'Slide the same filter without changing a single feature. The two curves can separate only where a window crosses the image boundary.',
    ],
    finding:
      'At the edge, the zero-padded score is 20/7 − 5 ≈ −2.14 and the multiplier falls to 0.105. Copying the edge leaves it at 0.5. At centers 3 through 5 both see seven real entries and agree exactly.',
    limit:
      'This one-dimensional kernel uses equal positive weights. A trained kernel with negative lobes can reverse the effect. Translate the same patch toward each edge and compare the gate with an interior control before blaming the detector.',
    challenge:
      'A five-position filter sees three real entries of value 4 and two padded zeros. The score is the five-entry mean minus 3. What logit enters the sigmoid?',
    answer: -0.6,
    trap: 1,
    hint: 'Removing out-of-range samples from the denominator implements a different boundary rule.',
    solution:
      'Three contributions total 12. Divide by all five positions, then subtract 3. The resulting −0.6 pushes the multiplier below one half despite each visible response exceeding 3.',
  },
  'segmentation-training': {
    question: 'Can the same masks pick two different winning thresholds?',
    bridge:
      'One image gave us one Dice score. In a production batch, a large part can contain far more pixels than a small part. Whether you total pixels first or average image scores first changes whose mistakes dominate the decision.',
    design:
      'Freeze validation probabilities for one large part, one tiny part and one empty scene. Vary the decision threshold. Compare pooled foreground Dice with the mean of three per-image scores. Count a correctly empty prediction on an empty scene as one and a false alarm there as zero.',
    axis: 'Threshold probability',
    series: ['Pooled Dice', 'Mean image Dice'],
    unit: '%',
    code: `data = [
    ([1]*10+[0]*2, [.85]*4+[.45]*6+[.35]*2),
    ([1,0,0], [.9,.55,.2]),
    ([0,0,0], [.5,.2,.1]),
]
def counts(y,p,t):
    mask = [x >= t for x in p]
    hits = sum(v*b for v,b in zip(y,mask))
    return 2*hits, sum(y)+sum(mask)

def dice(num,den):
    return num/den if den else 1
def compare(t):
    pairs = [counts(y,p,t) for y,p in data]
    pooled = dice(sum(a for a,b in pairs), sum(b for a,b in pairs))
    per_image = sum(dice(a,b) for a,b in pairs)/len(data)
    return round(100*pooled,3), round(100*per_image,3)

for t in [.2,.3,.4,.5,.6,.8,.9,.95]:
    print(t,*compare(t))`,
    trace: [
      'Each row holds the true mask and its fixed probabilities. At threshold 0.4 the large part is perfect. The tiny mask has one hit and one extra pixel. The empty scene has a false alarm.',
      'Pool by adding numerators and denominators before dividing. A correctly empty pair contributes zero to both sums. In the per-image mean it receives an entire vote.',
      'Use ≥ at the threshold, so exactly 0.5 still triggers an alarm at cutoff 0.5. Compare maxima only among these tested cutoffs and break ties by choosing the lower threshold.',
    ],
    finding:
      'At 0.4, pooling gives 22/24 = 91.667%, while averaging images gives (1 + 2/3 + 0)/3 = 55.556%. At 0.6, the large part loses six pixels but the smaller cases become perfect. The image mean peaks at 85.714%, choosing 0.6 instead of 0.4.',
    limit:
      'These are validation choices. Freeze each cutoff before testing on untouched scenes. Repeat the comparison with empty cases reported separately and positive masks grouped by size. A reversal confined to empty scenes points to the scoring convention.',
    challenge:
      'Two images contribute Dice numerators and denominators of 18/20 and 0/4. What is the pooled Dice percentage?',
    answer: 75,
    trap: 45,
    hint: 'Averaging the two percentages gives each image an equal vote. Here you need the combined counts.',
    solution:
      'Add both numerators and denominators to get 18/24 = 75%. A 45% image mean answers a different question, the expected score for a uniformly drawn image.',
  },
  recommender: {
    question: 'Can discounting a perfect match make predictions worse?',
    bridge:
      'Two shared films gave one neighbor a perfect similarity. Another scored 0.8 over twenty. Shrinking uncertain similarities changed their order. Now check whether that change helps the person receiving the recommendations.',
    design:
      'Keep both neighbors and their training similarities fixed. Increase the overlap penalty λ in n/(n + λ). Predict four unseen ratings by averaging the neighbors’ rating deviations with the adjusted weights, then adding a three-star baseline. Compare mean absolute error on two possible sets of held-out tastes.',
    axis: 'Penalty λ in shared films',
    series: ['Prefers short-history picks', 'Prefers long-history picks'],
    unit: 'stars of error',
    code: `from statistics import mean
short = [2,-2,1,-1]
long = [-1,1,-1,1]
def predict(penalty):
    a = 1.0 * 2/(2+penalty)
    b = 0.8 * 20/(20+penalty)
    return [3 + (a*x+b*y)/(a+b) for x,y in zip(short,long)]

def error(predicted, actual):
    return round(mean(abs(p-y) for p,y in zip(predicted,actual)),4)
likes_short = [5,1,4,2]
likes_long = [2,4,2,4]

for penalty in [0,0.5,1,2,5,10,20]:
    scores = predict(penalty)
    print(penalty, error(scores,likes_short), error(scores,likes_long))`,
    trace: [
      'On film one the neighbors disagree by three stars. Without a penalty the prediction is 3 + (2 − 0.8)/1.8 ≈ 3.67. No test ratings enter the weights.',
      'Absolute error measures a miss in stars, whichever way it points. Using two possible endings for the same history lets us isolate the assumption about whom to trust.',
      'Compute predictions once per penalty and score them against both endings. Inspect what happens around the point where the longer match first receives more weight.',
    ],
    finding:
      'Raising λ from 0 to 5 reduces error from 1.3889 to 0.7716 stars for the second viewer but increases it from 1.1111 to 1.7284 for the first. At λ = 5 the two weights become 2/7 and 0.64. The longer history now dominates every disagreement.',
    limit:
      'The held-out ratings were constructed to follow opposite neighbors. In real logs, recent taste changes could favor shorter histories. Tune λ on a chronological validation set and compare errors separately for new and established viewers on later films.',
    challenge:
      'A neighbor scores 0.9 across four films. Another scores 0.6 across sixteen. With λ = 8, what is the second neighbor’s adjusted similarity minus the first’s?',
    answer: 0.1,
    trap: -0.3,
    hint: 'Subtracting the two original scores ignores how much evidence supports each one.',
    solution:
      'The adjusted scores are 0.9 × 4/12 = 0.3 and 0.6 × 16/24 = 0.4. The second leads by 0.1. More shared observations compensate for weaker raw agreement.',
  },
  'neighbor-scores': {
    question: 'Can a repeated rating reverse a recommendation?',
    bridge:
      'A baseline weight softened the influence of one weak match. Now imagine joining ratings to viewing sessions. A fan who replayed a film four times contributes four rows carrying the same review. Does the baseline protect the prediction?',
    design:
      'You usually give three stars. Reviewer A has similarity 0.75 and rates the film one star below their norm. B has similarity 0.125 and rates it two above. Keep the baseline weight at 0.5. Vary only how many copies of B’s rating reach a weighted average. Compare counting all rows with counting each reviewer once.',
    axis: 'Copies of B’s rating',
    series: ['Every joined row', 'One vote per reviewer'],
    unit: 'stars',
    code: `a = ("A", 0.75, -1)
b = ("B", 0.125, 2)
def predict(rows):
    weight = sum(w for user,w,d in rows)
    lift = sum(w*d for user,w,d in rows)
    return round(3 + lift/(weight + 0.5), 5)

def unique(rows):
    votes = {}
    for row in rows:
        user = row[0]
        assert user not in votes or votes[user] == row
        votes[user] = row
    return list(votes.values())

for copies in range(1, 9):
    rows = [a] + [b]*copies
    print(copies, predict(rows), predict(unique(rows)))`,
    trace: [
      'Each row stores reviewer, similarity and deviation from that reviewer’s mean. With one row each the numerator is −0.75 + 0.125 × 2 = −0.5. The denominator is 0.75 + 0.125 + 0.5 = 1.375.',
      'For this one film, store one vote per reviewer. The assertion catches conflicting versions. Test it by adding ("B", 0.125, 1) alongside the original B review.',
      'Repeat only the positive review. A viewer with four sessions still supplied one rating. Check the point where the forecast crosses the three-star baseline.',
    ],
    finding:
      'One vote each gives 2.63636 stars. At three copies B cancels A exactly. Four copies lift the raw prediction to 3.14286. Adding a positive baseline weight changes the denominator, so it can soften a mistake but cannot repair the sign of a corrupted numerator.',
    limit:
      'Repeated views may themselves signal preference. Deduplicate explicit reviews by viewer and film, resolve edits as of the prediction time, then add replay frequency as a separate feature. Compare both models on later ratings. If the feature helps, preserve that signal explicitly.',
    challenge:
      'Your baseline is 3. Two usable neighbors each report a lift of 1.5 with weights 0.1 and 0.2. Add 0.6 baseline weight. What rating do you predict?',
    answer: 3.5,
    trap: 4.5,
    hint: 'Reporting the full lift leaves the baseline out of the denominator.',
    solution:
      'The numerator is 1.5 × 0.3 = 0.45. The total weight is 0.9. A lift of half a star brings the estimate to 3.5.',
  },
  ranking: {
    question: 'Can a perfect first hit hide a mostly useless feed?',
    bridge:
      'Reciprocal rank rewards finding one favorite quickly. A viewer building a watchlist may care just as much about the next three choices. Can moving only the second favorite change the verdict?',
    design:
      'Fix two relevant films and five visible slots. Keep one hit first and slide the second from rank two through eight. Compare reciprocal rank with normalized discounted cumulative gain at five, or NDCG@5. The latter adds credit for each hit, discounting lower positions and dividing by the best achievable total.',
    axis: 'Rank of second relevant film',
    series: ['Reciprocal rank at 5', 'NDCG at 5'],
    unit: '%',
    code: `from math import log2
def gain(ranks, k):
    return sum(1/log2(r+1) for r in ranks if r <= k)

def metrics(ranks, k):
    visible = [r for r in ranks if r <= k]
    rr = 1/min(visible) if visible else 0
    ideal = gain(range(1,len(ranks)+1), k)
    ndcg = gain(ranks,k)/ideal if ideal else 0
    return 100*rr, round(100*ndcg,3)

for second in range(2,9):
    print(second,*metrics([1,second],5))`,
    trace: [
      'A hit at rank one earns 1/log₂(2) = 1. At rank three it earns 1/log₂(4) = 0.5. All ranks beyond the visible cutoff earn zero.',
      'The ideal list puts both known favorites first, giving 1 + 1/log₂(3) ≈ 1.631. Include the second favorite in this denominator even when a particular ranking hides it.',
      'Move a hit one slot beyond the cutoff. If you build the ideal using visible hits alone, the score can perversely improve as the second favorite disappears.',
    ],
    finding:
      'Reciprocal rank stays at 100%. Moving the second hit from rank five to six drops NDCG from 85.034% to 61.315%. Once the item is offscreen, moving it still lower has no additional cost under this metric.',
    limit:
      'The experiment treats the relevance labels as complete. Unexposed films are often unlabeled. Compare identical candidate pools and vary the visible cutoff. If the advantage vanishes at the real screen size, the ranking gain may never reach viewers.',
    challenge:
      'Two lists each contain a relevant film in first place. Only one contains a second hit, at rank three. At cutoff five, how much extra unnormalized discounted gain does that hit add, using 1/log₂(rank + 1)?',
    answer: 0.5,
    trap: 0,
    hint: 'Zero is the change in reciprocal rank. This metric accumulates credit for every relevant item.',
    solution:
      'Rank three contributes 1/log₂(4) = 0.5. The first hit is shared and cancels. Only a normalized score would divide this gain by an ideal total.',
  },
  'anomaly-detection': {
    question: 'How many faulty readings does it take to teach a detector to ignore a fault?',
    bridge:
      'The sensor gap was large compared with its usual spread. A system that learns from the latest readings may change its idea of “usual” while the motor stays in exactly the same state.',
    design:
      'Replay a gap of +2 every minute. Compare a fixed eight-reading healthy window with a rolling window of the same length. Score each observation before adding it to the window. Use sample standard deviation with a 0.1 minimum to model finite measurement precision.',
    axis: 'Minutes since fault began',
    series: ['Frozen reference', 'Rolling reference'],
    unit: 'standard deviations',
    code: `from statistics import mean, stdev
healthy = [-0.5,0.5]*4
rolling = healthy.copy()
def score(value, reference):
    center = mean(reference)
    spread = max(0.1,stdev(reference))
    return round(abs(value-center)/spread,4)

def observe(value):
    fixed = score(value,healthy)
    adaptive = score(value,rolling)
    rolling.pop(0)
    rolling.append(value)
    return fixed,adaptive

for minute in range(1,11):
    print(minute,*observe(2))`,
    trace: [
      'The healthy mean is zero and the sample variance is 8 × 0.25/7. A gap of two initially scores about 3.74. Copy the list so the rolling buffer cannot change the control.',
      'Read both scores first. Only then evict the oldest observation and append the new one. Reversing those operations lets a point help define its own normality.',
      'Keep the fault constant. Once all eight old readings have left, the smallest allowed spread prevents division by zero. The distance to the rolling mean is now exactly zero.',
    ],
    finding:
      'The rolling score falls from 3.7417 to 2.0029 by minute two. One faulty reading already raises the mean and widens the spread enough to evade a cutoff of three. At minute nine the score reaches zero, even though the frozen reference still reports 3.7417.',
    limit:
      'The same trace could represent a genuine change in operating mode. Replay labeled transitions and sustained faults with and without an update freeze after an alarm. If freezing creates many persistent alarms on healthy transitions, condition the baseline on operating mode.',
    challenge:
      'A rolling reference starts with six healthy zeros. Three consecutive fault readings of 4 replace three zeros. For the next reading of 4, what is the absolute gap from the updated mean before scaling?',
    answer: 2,
    trap: 4,
    hint: 'A four-unit gap uses the original healthy mean. The rolling window has already absorbed three faults.',
    solution:
      'The new mean is (3 × 0 + 3 × 4)/6 = 2. The next reading differs by 2. Even a detector with fixed spread would already have lost half its raw signal.',
  },
  mahalanobis: {
    question: 'Can a nearly perfect sensor pair turn tiny noise into a huge anomaly?',
    bridge:
      'Moving across the narrow band cost more than moving along it. Now imagine two sensors so similar that almost every healthy reading lies on one line. What stops a tiny disagreement from outweighing everything else?',
    design:
      'Hold the standardized reading at (+0.1, −0.1). Increase the healthy correlation toward one. Compare the ordinary Mahalanobis distance with a regularized distance that adds 0.01 to both diagonal entries of the covariance matrix. This gives each rotated direction extra variance.',
    axis: 'Healthy correlation ρ',
    series: ['Original covariance', 'With 0.01 added'],
    unit: 'distance',
    code: `from math import sqrt
heat, vibration = 0.1, -0.1
along = (heat + vibration)/sqrt(2)
across = (heat - vibration)/sqrt(2)

def distance(rho, ridge):
    wide = 1 + rho + ridge
    narrow = 1 - rho + ridge
    assert wide > 0 and narrow > 0
    squared = along**2/wide + across**2/narrow
    return round(sqrt(squared),5)

for rho in [0,0.5,0.8,0.9,0.95,0.99,0.999,0.9999]:
    print(rho, distance(rho,0), distance(rho,0.01))`,
    trace: [
      'The two readings cancel along the healthy direction. Across it, the squared coordinate is 0.2²/2 = 0.02. This numerator stays fixed across the sweep.',
      'A diagonal addition gives both directions the same extra variance because a rotation leaves the identity matrix unchanged. At ρ = 0.99 the narrow variance doubles from 0.01 to 0.02.',
      'Stop short of one. At exactly one the unregularized covariance is singular and its ordinary inverse does not exist. An assertion catches this before division.',
    ],
    finding:
      'At ρ = 0.9999 the ordinary distance reaches √(0.02/0.0001) ≈ 14.14214. With the extra variance it is 1.4072. Even as correlation approaches one, the regularized distance stays below √(0.02/0.01) ≈ 1.41421 for this reading.',
    limit:
      'A tiny variance may reflect a genuine physical constraint. Too much regularization could hide a broken coupling. Compare held-out healthy noise and labeled faults at a matched false-alarm rate. Lower fault recall would count against the added variance.',
    challenge:
      'A reading has squared coordinate 0.08 entirely across the narrow direction. Its original variance is 0.01. Add 0.01 variance. What is the resulting distance?',
    answer: 2,
    trap: 4,
    hint: 'Dividing a squared coordinate by variance produces a squared distance. The question asks for distance.',
    solution:
      'The adjusted variance is 0.02. The squared distance is 0.08/0.02 = 4. Taking the square root gives 2.',
  },
  'alert-policy': {
    question: 'Can the highest-scoring alerts waste an entire shift?',
    bridge:
      'A probability above the cost threshold justifies an isolated inspection. But the top two alerts could describe the same motor fault. Once a technician has handled that fault, a second dispatch has no extra benefit.',
    design:
      'Hold capacity at two inspections. Each missed fault costs $30 and each healthy inspection costs $5. Replaying one shift, add duplicate reports from motor A. Compare ranking individual reports with retaining the highest score per motor before ranking. An inspection resolves every report for that motor during the shift.',
    axis: 'Reports for motor A',
    series: ['Rank reports', 'Group by motor'],
    unit: 'dollars lost',
    code: `faults = {'A','B'}
def shortlist(rows, group):
    seen, jobs = set(), []
    for p, motor in sorted(rows, reverse=True):
        if 30*p <= 5*(1-p) or (group and motor in seen):
            continue
        jobs.append(motor)
        seen.add(motor)
        if len(jobs) == 2:
            break
    return jobs

def loss(jobs):
    missed = faults - set(jobs)
    false = sum(m not in faults for m in jobs)
    return 30*len(missed) + 5*false

for count in range(6):
    rows = [(0.9,'A')]*count + [(0.7,'B'),(0.4,'C'),(0.1,'D')]
    print(count,loss(shortlist(rows,False)),loss(shortlist(rows,True)))`,
    trace: [
      'A score p passes if 30p exceeds 5(1 − p), or p > 1/7. The sorted scan uses only prospective scores and motor IDs. It cannot consult the eventual fault labels.',
      'Count each missed motor once, even if it generated no report. Charge every false inspection. A duplicate visit to a faulty motor uses capacity but carries no separate fee in this model.',
      'With zero reports from A, both policies inspect B and C. That leaves one missed fault and one healthy inspection, costing $35. Now add reports without changing the actual faults.',
    ],
    finding:
      'A single A report brings both costs to zero. Two reports fill the ungrouped queue with A twice, missing B and costing $30. Grouping keeps A and B. All dispatched reports in the ungrouped queue are true, yet only half the incidents receive service.',
    limit:
      'The rule assumes one fault per motor per shift. Replay timestamped incidents and vary the grouping interval. If a second independent fault often arrives within that interval, compare response delay and missed incidents before extending it.',
    challenge:
      'A team can inspect three reports. In descending score order they concern A, A, B and C. All pass the threshold and each of the three motors has one real fault. What is the realized saving in dollars from grouping, at $40 per missed fault and no duplicate fee?',
    answer: 40,
    trap: 0,
    hint: 'Every selected report can be genuine even when a separate incident goes unserved.',
    solution:
      'The raw queue checks A twice and B once, leaving C unserved for $40. Grouping checks all three, so the saving is $40.',
  },
} satisfies Record<string, Investigation>
