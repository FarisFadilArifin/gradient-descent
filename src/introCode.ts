export const introCode = {
  code: `from math import log

# Each number is the chance assigned to the true color.
for probabilities in [[0.8, 0.8, 0.1], [0.6, 0.6, 0.4]]:
    losses = [-log(p) for p in probabilities]
    correct = sum(p > 0.5 for p in probabilities)
    print(correct, round(sum(losses) / len(losses), 3))`,
  output: '2 0.916\n2 0.646',
  interpretation:
    'Both models get two dots right. The first model is more confident on those two, but its single confident mistake costs enough to push up its average loss. Tracking both accuracy and loss lets you notice this difference.',
  exercise:
    'Change the first model’s 0.1 to 0.4. Before running it, predict which model will have the lower loss. Will the number of correct guesses change?',
  solution:
    'Both still miss the third dot. The first model now matches the second on that dot and gives the true color more probability on the other two. Its mean loss drops to about 0.454.',
}
