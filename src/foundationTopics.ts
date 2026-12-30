import type { Question } from './guideSpec'

export type FoundationTopic = {
  intro: string
  steps: { tab: string; title: string; note: string }[]
  recall: Question[]
  math: { title: string; explanation: string; formula: string; takeaway: string }
  python: string
  experiment: string
  challenge: Question
  transfer: string
}

export const foundationTopics: Record<string, FoundationTopic> = {
  'features-labels': {
    intro:
      'You order a coffee at 09:00. The app needs to say how long you’ll wait. What can it know before the barista even starts?',
    steps: [
      {
        tab: 'Order',
        title: 'One order gives us one example',
        note: 'Follow ticket C. Three drinks are ahead of yours. The café records a snapshot of the queue when you order.',
      },
      {
        tab: 'Input',
        title: 'Count the drinks ahead',
        note: 'A feature is a clue the model can use. We’ll give it just one number, the three drinks ahead. We call that input x.',
      },
      {
        tab: 'Answer',
        title: 'The answer arrives later',
        note: 'You pick up your drink at 09:12. You waited 12 minutes. That measured answer is the label, y. Learning from examples with answers is called supervised learning.',
      },
      {
        tab: 'Leak',
        title: 'Could the app have known that at 09:00?',
        note: 'A finished ticket shows the pickup time. Reading it would give away the answer. This is target leakage. Hide everything that arrived after the order and see which clue survives.',
      },
    ],
    recall: [
      [
        'Which number should the app receive when you order?',
        '3 drinks ahead',
        '12 minutes of waiting',
        'The queue already exists. You can measure the wait only after pickup.',
      ],
      [
        'Three drinks are ahead of you. How many examples does your ticket contribute?',
        'One',
        'Three',
        'The app makes one prediction for your order. The count of three is a value inside that example.',
      ],
    ],
    math: {
      title: 'Turn a ticket into a training example',
      explanation:
        'The two clocks tell us the wait. Subtract the order time from the pickup time. Then pair that answer with the queue length we recorded earlier.',
      formula: 'y = 09:12 − 09:00 = 12 min     (x, y) = (3, 12)',
      takeaway:
        'The model sees x to make its guess. During training we compare the guess with y. Two customers can have the same x and different waits, for example if one ordered a more complicated drink.',
    },
    python: `# The café records each time in minutes after midnight.
ordered = 9 * 60
ahead = 3

# At checkout, the model can read only the queue.
def predict(drinks_ahead):
    return 3 * drinks_ahead

guess = predict(ahead)
print("At checkout, predicted minutes", guess)

# After pickup, we can add the answer to the ticket.
picked_up = 9 * 60 + 12
wait = picked_up - ordered
print("Training pair", (ahead, wait))
print("Minutes longer than predicted", wait - guess)`,
    experiment:
      'Change pickup from 12 to 15 minutes past nine. The label should change while the original guess stays at 9. If the guess changes too, look for a path from the future into the prediction.',
    challenge: [
      'A new column shows whether a customer received a late-order refund. Can we use it to predict their wait at checkout?',
      'No, the refund decision happens later',
      'Yes, it never mentions the pickup time',
      'A refund can reveal that the wait was long without naming a time. Even a perfect score on other finished tickets would miss this problem.',
    ],
    transfer:
      'Try a parcel tracker. Draw a line at the moment the customer asks for an estimate. The last scan before that line is a possible feature. Delivery confirmation belongs on the answer side.',
  },
  'honest-splits': {
    intro:
      'The café has six past orders. You want to know how well its wait estimates will work tomorrow. Which tickets can help you build a rule, and which should you keep sealed?',
    steps: [
      {
        tab: 'Timeline',
        title: 'Keep the six tickets in time order',
        note: 'A came first and F came last. Each ticket pairs the drinks ahead with the actual wait. To imitate tomorrow, let earlier orders teach us and save later orders for checks.',
      },
      {
        tab: 'Train',
        title: 'Use A, B and C to build two rules',
        note: 'The earliest two tickets suggest 3 minutes per drink. The most recent one, C, suggests 4. These are our training examples. Both rules multiply the queue length by their rate.',
      },
      {
        tab: 'Choose',
        title: 'Let D decide between the rules',
        note: 'Two drinks were ahead. The rules predict 6 and 8 minutes. D took 8, so choose 4 minutes per drink. D is a validation example because it helped choose the rule.',
      },
      {
        tab: 'Test',
        title: 'Freeze the rule before opening E and F',
        note: 'E took 14 minutes and we predicted 16. F took 9 and we predicted 8. These test orders show how far our chosen rule missed on new cases. That ability to work on new examples is generalization.',
      },
    ],
    recall: [
      [
        'Why does D count as validation even though neither rule learned its rate from D?',
        'D helped us choose which rule to keep',
        'D was the last ticket we collected',
        'Choosing a rule is part of building the model. Its score on the deciding ticket can look unusually good.',
      ],
      [
        'Why test on later orders when the café wants estimates for tomorrow?',
        'It recreates the direction of time at the café',
        'The last orders always have longer waits',
        'A shuffled split might let a later rush teach the model about an earlier order. Time order tests whether yesterday’s rule still works later.',
      ],
    ],
    math: {
      title: 'How far off was a typical estimate?',
      explanation:
        'An overestimate of 2 minutes and an underestimate of 1 minute both matter. The bars around each difference mean take its size. Average those sizes to get mean absolute error.',
      formula: '(|16 − 14| + |8 − 9|) ÷ 2 = (2 + 1) ÷ 2 = 1.5 min',
      takeaway:
        'Averaging the signed errors would give +0.5 minutes. That answers a different question about the direction of the mistakes. Two tickets give a useful rehearsal and very little certainty about tomorrow.',
    },
    python: `# Each pair is (drinks ahead, minutes waited).
orders = [(1, 3), (2, 6), (3, 12), (2, 8), (4, 14), (2, 9)]
train = orders[:3]
validation = orders[3:4]
test = orders[4:]

early = sum(y for x, y in train[:2]) / sum(x for x, y in train[:2])
recent = train[-1][1] / train[-1][0]

def mean_miss(rate, tickets):
    return sum(abs(rate * x - y) for x, y in tickets) / len(tickets)

rates = [early, recent]
for rate in rates:
    print("Rate", rate, "validation miss", mean_miss(rate, validation))
chosen = min(rates, key=lambda rate: mean_miss(rate, validation))
print("Chosen rate", chosen)
print("Test miss in minutes", mean_miss(chosen, test))`,
    experiment:
      'Imagine a different café where ticket D took 6 minutes. Replace (2, 8) with (2, 6) and predict which rule wins before running again. One validation ticket can flip the decision. In a real café, try several earlier weeks before opening the final week.',
    challenge: [
      'You check E and F, then change the rate to 3.5 because E took 14 minutes. Where can you get a fresh test score?',
      'On later orders untouched by that choice',
      'On E and F again',
      'The test answers now shaped the rule. Keep the old score for the old rule and collect fresh orders to judge the new one.',
    ],
    transfer:
      'Match the split to the promise. To predict next week at this café, hold back later days. To predict at a café you have never seen, keep entire cafés out of training and validation.',
  },
  'learning-from-error': {
    intro:
      'Back at the café, ticket C took 12 minutes. A new rule predicts only 6. How could a machine use that mistake to make a better guess?',
    steps: [
      {
        tab: 'Guess',
        title: 'Give the rule one adjustable number',
        note: 'Three drinks are ahead. Start with 2 minutes per drink. The prediction is 3 × 2 = 6 minutes. The rate we can change is a parameter, written w.',
      },
      {
        tab: 'Error',
        title: 'Keep the direction of the miss',
        note: 'Subtract the actual wait from the guess. The error is 6 − 12 = −6 minutes. Here a negative error means the guess was too short. Raising the rate would make the guess longer.',
      },
      {
        tab: 'Loss',
        title: 'Give the mistake a cost',
        note: 'Multiply the error by itself. The squared loss is (−6) × (−6) = 36. A miss of 6 in either direction costs 36. A miss twice as large costs four times as much.',
      },
      {
        tab: 'Update',
        title: 'Change the rate and try the same ticket again',
        note: 'Increase the rate one step at a time. Watch the prediction pass the actual wait. Where does the loss stop falling? The ticket stays fixed while you adjust the rule.',
      },
    ],
    recall: [
      [
        'What changes when the café trains this rule on ticket C?',
        'The minutes assigned to each drink',
        'The recorded number of drinks ahead',
        'The queue and actual wait describe what happened. The rate is our adjustable explanation.',
      ],
      [
        'The rule predicts 9 minutes and the wait is 12. What is the squared loss?',
        '9',
        '3',
        'The signed error is −3 minutes. Squaring gives 9 square minutes. The absolute error would be 3 minutes.',
      ],
    ],
    math: {
      title: 'Why does the same change help and then hurt?',
      explanation:
        'Each extra minute per drink adds 3 minutes to this prediction. Write the prediction as 3w. Subtract the answer and square the gap to get a loss for each possible rate.',
      formula: 'L(w) = (3w − 12)² = 9(w − 4)²',
      takeaway:
        'At rates 3 and 5, the loss is 9 both times. The best direction flips between them. A gradient measures how loss changes as you move a parameter. Here its value is 18(w − 4), negative below 4 and positive above 4.',
    },
    python: `# Try one small move in each direction and keep the best rate.
def loss(rate):
    prediction = 3 * rate
    return (prediction - 12) ** 2

rate = 2
for turn in range(5):
    print("Rate", rate, "guess", 3 * rate, "loss", loss(rate))
    options = [rate, rate - 1, rate + 1]
    best = min(options, key=loss)
    if best == rate:
        break
    rate = best`,
    experiment:
      'Start the code at 6 instead of 2. Both starts cost 36, yet the first moves go in opposite directions. This little search compares nearby guesses directly. Gradient descent uses the slope to choose a direction.',
    challenge: [
      'One update jumps from 2 to 7 minutes per drink. It moved in the right direction at first. Did it help?',
      'No, the loss rose to 81',
      'Yes, the original guess was too short',
      'The new guess is 21 minutes. Its 9-minute miss costs 81. Even a helpful direction can hurt if the step carries you too far past the best rate.',
    ],
    transfer:
      'Now picture an empty queue. Every rate predicts 0, yet making your own drink still takes time. Add a fixed preparation time to the rule and learn it from several orders. That extra parameter is called an intercept.',
  },
}
