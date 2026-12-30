# Can I tell what I’m supposed to learn?

**After the audit** — The course now opens each chapter with a question and separates the chapter check from optional work. The shared chapters include shorter captions and runnable examples that use the illustrated numbers. The observations below document the earlier version. They are suggestions for teaching, and the final examples vary. Learner outcomes have yet to be measured.

A first reading of Gradient Descent’s curriculum, opening activity and 59 chapters

**Yes, there are real reasons the course feels heavy.** The strongest openings start with something you can picture. The difficulty often arrives a few lines later, when the course changes the example, introduces a formula and asks a new question before you have answered the first one.

## The three changes I’d make first

1. **Say what I’ll be able to explain.** Replace topic lists on the curriculum with a concrete question. Keep the technical name for reference.
2. **Let me finish one problem.** Use the same example in the figure, explanation, calculation and first program. Save a different situation for a clearly labeled challenge.
3. **Tell me when I can move on.** Give the core question its own answer and progress check. Make the derivation, implementation and research easy to return to. Keep the depth available.

## What this looks like in one lesson

### 1.1 · Why do two checkout reports disagree?

> A shop gets 100 visits. On 32 visits, someone starts checkout. On 19 of those visits, someone pays.
>
> The checkout team asks, “What share of the 32 visits that reached checkout ended in a sale?” About 60% (19 ÷ 32).
>
> The owner asks, “What share of all 100 visits ended in a sale?” 19% (19 ÷ 100).
>
> Both counted the same 19 successful visits. They divided by different totals. The total you divide by is called the **denominator**.

**Try it.** Highlight the 32 visits that reached checkout. Now show all 100. Which number stayed the same?

**Ready to move on?** A checkout redesign aims to help people finish once they reach checkout. Which of those two rates would you check first, and why?

**Next, if you’re curious.** Let someone pay without going through checkout. Can you still find all sales by looking only at checkout visits?

The small numbers above are a rounded illustration. For the current diagram, use 1,920 ÷ 3,200 = 60% and 1,920 ÷ 10,000 = 19.2%. Keep the unit as visits with at least one purchase. A person can visit twice and a visit can contain two orders. The current text explicitly teaches that distinction, then asks about “visitors” and counts “buyers” using visit totals. The progress question needs the same correction. Its answer assumes a fixed number of visits and no purchases outside checkout.

## Where the reading gets harder

| Where | What a new reader encounters | What I would change |
| --- | --- | --- |
| Curriculum | “Build intuition for vectors, calculus, dimensionality reduction and optimization.” Four names, with no problem to solve. | “Two sensors usually move together. Can we save one number and use it to estimate both readings?” Keep the topic list below. |
| Lesson list | The PCA subtitle asks readers to compress “two correlated measurements into one coordinate while retaining as much spread as possible.” | Reuse the two-sensor question already inside the chapter. The clearest sentence is one click too late. |
| Opening figure | The first self-attention frame instructs readers to take a query and two keys and use scaled scores. The explanation of what those words mean follows the figure. | Start with “Which earlier word helps you guess what comes after ‘felt’?” Point to the words first, then name the parts. |
| Explanation | PCA goes from a point and a direction to “Completing the square puts the minimum at t = x · u.” The intermediate algebra is missing. | Move a point along the line until the gap is shortest. Show the right angle. Offer the missing algebra as a separate explanation. |
| First program | 14 of the first 17 numbered chapters change setting between the opening and the first coding task. The Python lesson moves from receipts to parcel weights, then returns to receipts. | Run the same receipt example first. Ask what changes if the missing price is really zero. Use parcels later to check understanding. |
| Research question | “Predict what happens to Shared rate when you change Updates completed from 0 to 5.” The rate stays fixed. The plotted quantity is loss. | “Keep the learning rate at 0.1 for both weights. After five updates, is the loss higher or lower than it was at the start, or has it stayed the same?” |
| Results | “First minus second” gives −2 in the checkout comparison. The reader must reconstruct what that difference means. | “With the new mix of visits, the purchase rate is 2 percentage points lower.” Keep the arithmetic underneath. |
| Progress | In the shared chapter format, “Try it unaided” asks for a number and warns that the first attempt is saved. A separate multiple-choice question underneath marks the chapter complete. | Label them “Extra practice · retry anytime” and “Chapter check · counts toward progress.” Explain local saving beside the practice result. |

### A bridge that’s missing in the mathematics

In chapter 2.3, let **x** be a point measured from the center and **u** a direction of length one. We can save one number **t** to say how far to travel along the line. Which **t** gets us closest?

1. Call the distance along the line to the nearest point **p**. For a unit direction, this is the dot product **x · u**.
2. Imagine walking one unit past that point. The extra step and the shortest gap form a right triangle. The squared distance grows by 1². Walking two units past it adds 2².
3. So the squared distance at any **t** equals the shortest squared gap plus **(t − p)²**. That extra cost is smallest at **t = p**.

For readers checking the algebra, expand and regroup the same distance.

```text
‖x − tu‖² = ‖x‖² − 2t(x · u) + t²
          = ‖x‖² − p² + (t − p)²
```

The first two terms on the last line stay fixed as you move. Now the formula answers the question the picture raised.

## A small test before rewriting the whole course

Start with 1.1 (counting visits), 2.4 (gradient descent) and 7.1 (attention). They test three different problems. Can a reader tell what is being counted? Can they predict what changes when they move a slider? Can they explain a new technical word using the picture?

For each one, invite a learner to read through the first figure and explain what they expect to happen next. Record the first sentence they have to reread. After the worked example, ask them to change one value and explain the result. Later, try a different setting to see whether the idea transfers. Compare the original and revised versions using different readers or equivalent unseen problems so that remembering an answer does not masquerade as understanding.

## What to keep

- **The first dot example.** It lets you look at two positions and a color before naming features and labels. Keep that order. Let learners find a mistake before introducing logarithms.
- **The Transformer thread.** “Fire” and “felt” stay recognizable through several calculations. A reader can keep asking what changed in the same prediction.
- **The hard questions.** A new setting is useful once the reader has solved the first case. Name the connection and let readers choose when to try it.

## Scope and evidence

I inspected the rendered local course in Chrome, including the curriculum, all 12 module lists, the opening activity and all 59 numbered chapters. I compared the first visible figure, headings, example settings, prompts and checks. I read selected passages closely and checked the code behind prediction prompts and completion. This is an editorial walkthrough of the default reading path. It does not cover every hidden answer, alternate animation frame, notebook or lab tab.

- 58 numbered chapters each have 12 main sections plus an introduction in the chapter guide. The Transformer chapter and opening activity have their own structures. The issue is that readers see several different tasks at the same level of importance.
- The opening activity and 58 numbered chapters all use the same prediction sentence and “First minus second” label. A chart legend sometimes names a method, while the question needs to name a measurement. The wording problem is shared. It does not affect all 59 prompts equally.
- I classified the opening and first program settings by hand across modules 1–4. The three that kept their setting were principal components, gradient descent and sampling. The notes below identify the other 14 changes. A change of setting can be useful. The risk comes from asking the reader to learn the coding technique and translate the example at the same time.
- These are observations from the course and one learner’s feedback. No learner study established which change would help most.

## Chapter notes

Each entry gives one place to intervene. The suggested lines are examples for a future edit. They preserve the technical topic and focus attention on one action at a time.

**0.1 · How machines learn** — The activity moves from sorting dots through gradients and logarithms to nearest-neighbor voting. The final numeric question tests that new voting rule. First ask “Find a dot the line gets wrong. Does the curve fix it?” Keep voting as a separate challenge.

<details>
<summary>1. Data foundations · 4 chapters</summary>

**Suggested curriculum line**

How much did the shop actually sell this week?

| Chapter | Where to look | Suggested change |
| --- | --- | --- |
| 1.1 Frame the right question | Checkout visits turn into subscribers, then store traffic shares. | Use one shop through the first program. Ask which visits count in each rate. |
| 1.2 Cleaning data with Python | Payments turn into parcel weights as a dictionary lookup is introduced. | “Order A arrived twice. What total do we get if we count it once?” Then explain how the ID helps. |
| 1.3 SQL joins and windows | Orders and items become hotel stays and guests. | “Circle the $30 order after the join. How many times can you see its price?” |
| 1.4 Explore a distribution | Deliveries become print jobs. | “One delivery takes an hour. Which estimate still describes a typical trip?” |

</details>

<details>
<summary>2. Mathematics for ML · 4 chapters</summary>

**Suggested curriculum line**

Can we describe two changing sensor readings with one number?

| Chapter | Where to look | Suggested change |
| --- | --- | --- |
| 2.1 Vectors and matrices | Product ratings become delivery routes. “Geometry of a dot product” arrives early. | “How many quality points make up for one extra dollar?” Add the two weighted contributions before naming the operation. |
| 2.2 Derivatives and the chain rule | Ticket revenue becomes the error of a model with one weight. | “Raise the ticket price a little. How much do we gain on each sale, and how much do we lose from fewer sales?” |
| 2.3 Principal components | The setup is clear. The algebra skips a step. | “Slide along the line. Where is the gap shortest?” Use the right triangle above. |
| 2.4 Gradient descent | The graph shows loss. The prediction prompt names the learning rate. | “Can a step cross zero and still put us closer to it?” Mark the distance before and after. |

</details>

<details>
<summary>3. Probability &amp; statistics · 5 chapters</summary>

**Suggested curriculum line**

How much should you trust a result that could have happened by chance?

| Chapter | Where to look | Suggested change |
| --- | --- | --- |
| 3.1 Conditional probability | A parts scanner becomes an email filter. | “Of the 590 parts flagged, only 95 are faulty. Which count belongs underneath 95?” Connect suspicious emails to flagged parts later. |
| 3.2 Sampling and uncertainty | “Standard error” appears in the first figure. | “Repeat the same poll. How far apart are the answers usually?” Then show the spread across polls. |
| 3.3 Hypothesis tests and power | Route times become graphics speedups. Evidence and usefulness compete for attention. | “Would saving two minutes be enough to change routes?” Separate that decision from whether the saving is real. |
| 3.4 Design an A/B test | A checkout test becomes a tutorial trial. The first frame uses “assigned arm.” | “If someone never opens the new checkout, which group should we count them in?” Use “group they were assigned to.” |
| 3.5 Causal inference | Coupons become school mentoring. | “Would these customers have bought anyway?” Compare similar shoppers before naming the adjustment. |

</details>

<details>
<summary>4. Predictive modeling · 4 chapters</summary>

**Suggested curriculum line**

Can we predict a rent amount or the chance that someone cancels?

| Chapter | Where to look | Suggested change |
| --- | --- | --- |
| 4.1 Linear regression | Rent becomes print time. | “If the flat grows by one square meter, how much does the estimate rise?” Let the same slope appear in the code. |
| 4.2 Logistic regression | Fruit becomes quiz answers. The first frame says “unrestricted logit.” | “Redder fruit gets a higher score. How can we turn a score of 2 into a chance between 0 and 1?” |
| 4.3 Decision trees | Cancellation becomes repair time. The first frame already shows Gini impurity. | “Which group has more cancellations, active or inactive accounts?” Show the counts before the impurity formula. |
| 4.4 Gradient boosting | Café demand becomes a weather forecast. | “We guessed 30 orders and got 50. What should the next tree try to predict?” Mark the leftover 20. |

</details>

<details>
<summary>5. Model evaluation · 4 chapters</summary>

**Suggested curriculum line**

Will yesterday’s best model still work tomorrow?

| Chapter | Where to look | Suggested change |
| --- | --- | --- |
| 5.1 Overfitting | The café, travel-time exercise and training-mode experiment ask different questions. | “Should we expect the bus tour to show up again tomorrow?” Keep the training-mode surprise as an extension. |
| 5.2 Regularization | Lasso, Ridge and a standardized coefficient appear before the stakes are clear. | “If two rental features say almost the same thing, how much should we rely on each?” |
| 5.3 Hyperparameter tuning | The reader must juggle grids, folds and the luck of the winner. | “We can train four times. Which four settings will we try?” Compare them on the same validation examples. Keep the test set for later. |
| 5.4 Evaluation and thresholds | “Threshold” competes with a limited review budget. | “There are two review slots. Which mistakes would cost us most?” Draw the cutoff after selecting the two cases. |

</details>

<details>
<summary>6. Deep learning · 15 chapters</summary>

**Suggested curriculum line**

How does a network turn a signal into a prediction and learn from a mistake?

| Chapter | Where to look | Suggested change |
| --- | --- | --- |
| 6.1 Neural networks | The list mentions fruit or email, the opening contrasts a fruit with a light, and the code scores packages. | “A camera sees red. What else would help it tell an apple from an orange?” Keep one choice throughout the first pass. |
| 6.2 Activation functions | The lesson jumps from ramps to ReLU to a fan controller. | “The fan stays off until the room warms up. Where does the line bend?” Label the bend before describing its slope. |
| 6.3 Backpropagation | A weight, error and shared calibration factor arrive in quick succession. | “If we turn this weight up a little, does the mistake grow or shrink?” Follow one arrow backward. |
| 6.4 Optimizer race | The race promises five update rules at once. | Compare two first. “What happens if the next example tells us to step back the way we came?” |
| 6.5 Convolution | The opening includes alternative filter types alongside the basic operation. | “Slide this square one pixel. Where does it cross the bright edge?” Introduce other filters after one full calculation. |
| 6.6 Learning embeddings | An ocean search turns into a question about rotating a query. | “Why might a book about waves appear when you search for ocean?” Let the reader move the search point toward one book. |
| 6.7 Recurrent neural networks | The first frame introduces state and tanh together. | “Both stores sold the same amount this hour. Which store had the earlier rush?” Show the number carried forward. |
| 6.8 LSTM memory gates | The list uses a shipping address, the opening uses a closure, and the first frame mentions sigmoid gates. | “The shop will close next Friday. Which part of that message should survive a week of ordinary sales?” |
| 6.9 Audio and temporal convolution | “Onset” and “waveform” obscure a sound most readers already recognize. | “When does the drum hit begin?” Compare the signal just before and after the hit. |
| 6.10 Autoencoders | “Latent coordinate” precedes the act of compressing the readings. | “Your readings are 4 and 6. If you save only their average, what can’t you recover?” |
| 6.11 Variational autoencoders | The chart introduces posterior, μ and σ together. | “Play the same note twice. How could we make a slightly different version of it each time?” Show the center first, then the spread. |
| 6.12 Denoising diffusion | The story starts with sound and the calculation switches to pixels. | Use one sound sample. “We added a known amount of noise. What happens if the model guesses too little?” |
| 6.13 Graph neural networks | The story predicts crowds, the calculation passes delay minutes. | “A is 12 minutes late. Can C hear about it before B passes on the message?” Animate one round at a time. |
| 6.14 Contrastive learning | Spoken words become product photos as temperature is introduced. | “Which recording says the same word?” Compare matches first, then show how sharply the model chooses. |
| 6.15 Deep reinforcement learning | The list says “single rollout” and the figure starts with logits. | “Turning left earned three points. Is that good if the robot expected five?” Explain the comparison before showing the update. |

</details>

<details>
<summary>7. Language models · 4 chapters</summary>

**Suggested curriculum line**

How can one earlier word change what a model says next?

| Chapter | Where to look | Suggested change |
| --- | --- | --- |
| 7.1 Self-attention | The first instruction assumes query, keys and scaling. | “What clue does ‘fire’ give us about what comes after ‘felt’?” Name the vectors after drawing the connection. |
| 7.2 What does “it” mean? | The pronoun puzzle gives way to masking and future information. | “Cover ‘melted.’ What clues can the model still use?” State whether the model is reading the whole sentence or predicting the next word. |
| 7.3 Transformers | The continuing sentence works well. Several percentages compete on screen. | “Switch fire to snow. Watch the chance of ‘warm’ first.” Then distinguish a word’s attention share from the probability of the next word. |
| 7.4 Retrieval and grounded answers | “Grounded answers” and a token budget turn a return question into a packing task. | “Which sentence in the policy supports this answer?” Then remove that sentence and ask what the assistant should withhold. |

</details>

<details>
<summary>8. Data science in practice · 4 chapters</summary>

**Suggested curriculum line**

What decision should we make when the data changes?

| Chapter | Where to look | Suggested change |
| --- | --- | --- |
| 8.1 Clustering customers | Customer groups turn into locations along a street. | “Where would you put two pickup stops?” Explain that grouping nearby homes is the same operation as grouping similar shoppers. |
| 8.2 Time series forecasting | A baker’s Sunday decision becomes Friday lunch sales. | “What sales numbers were actually available when you mixed the dough?” Mark the decision time first. |
| 8.3 Pipelines and monitoring | The opening moves from checkout errors to urgent support tickets. | “Did we make more mistakes on the same kinds of tickets, or did we get more hard tickets?” Keep one queue. |
| 8.4 Communicate a decision | Retention estimates, reminders and cost compete for attention. | “Would this customer have stayed without a call?” Count only the extra customers who stay before subtracting cost. |

</details>

<details>
<summary>9. Build a chess engine · 4 chapters</summary>

**Suggested curriculum line**

How can a chess engine avoid a tempting move that loses on the next turn?

| Chapter | Where to look | Suggested change |
| --- | --- | --- |
| 9.1 Build a chess engine | The pinned rook becomes a counting game and then a castling-rights puzzle. | “Move the rook sideways. Which king can be attacked now?” Keep the board visible while explaining undo. |
| 9.2 Score a chess position | “Material and activity” compress two different reasons for a score. | “After the opponent takes back, which pieces did each side lose?” Add their values before considering position. |
| 9.3 Minimax and negamax | “One ply” assumes chess search vocabulary. The program changes to doors and prizes. | “You can win a piece now. What is the strongest reply?” Name one player’s move a ply. |
| 9.4 Alpha–beta pruning | Upper and lower bounds are easy to reverse. | “You already have a move worth at least four. If the opponent can hold this one to two, do we need to check the other replies?” |

</details>

<details>
<summary>10. Image segmentation with CBAM · 5 chapters</summary>

**Suggested curriculum line**

Which pixels belong to the part, and which are just scratches?

| Chapter | Where to look | Suggested change |
| --- | --- | --- |
| 10.1 Image segmentation with CBAM | The module overview assumes U-Net, masks and two kinds of attention. | “Mark the part in this image. Which clues tell you what it is, and where do you see them?” |
| 10.2 Build the U-Net path | The list puts encoder, pooled bridge and skip connection in one instruction. | “Shrink this image and enlarge it again. Which edges went missing?” Then reveal the saved detail. |
| 10.3 CBAM channel attention | An image lesson switches to a hum and a click. | “One spot is very bright. The others are dim. What does the average miss?” Compare two image maps before switching to sound. |
| 10.4 CBAM spatial attention | “Shared spatial multiplier” hides what changes on screen. | “Choose one pixel. Which measurements at that spot get turned down together?” |
| 10.5 Train and evaluate masks | Curves, thresholds and a baseline appear in one subtitle. | “What happens if we call every pixel background?” Count the missed part before introducing a score. |

</details>

<details>
<summary>11. Build a movie recommender · 3 chapters</summary>

**Suggested curriculum line**

Which friends’ ratings should we trust for a movie we haven’t seen?

| Chapter | Where to look | Suggested change |
| --- | --- | --- |
| 11.1 Build a movie recommender | A sparse matrix and useful neighbors appear before the first comparison. | “You and a friend both liked two films. What do we know about the films neither of you rated?” Keep blank cells distinct from zero stars. |
| 11.2 Predict unseen ratings | The program switches from films to soup. | “Your friend gives nearly everything five stars. How surprising is a four from them?” Compare with their usual rating. |
| 11.3 Evaluate the ranked list | The setup moves from films to playlists and the calculation uses MRR. | “If you can see only the first three films, does a favorite in fourth place help?” Then compare how different measures treat it. |

</details>

<details>
<summary>12. Detect equipment anomalies · 3 chapters</summary>

**Suggested curriculum line**

When should an unusual motor reading trigger an inspection?

| Chapter | Where to look | Suggested change |
| --- | --- | --- |
| 12.1 Detect equipment anomalies | The wording asks readers to parse “plausible” and “implausible” in the same line. | “The motor is warm but unusually quiet for that temperature. Would either reading worry you on its own?” |
| 12.2 Score correlated signals | “Covariance-aware score” hides a visual comparison. | “Move the dot along the band, then the same distance across it. Which move looks unusual?” |
| 12.3 Set an alert policy | A false-alarm budget and validation threshold arrive before the trade-off. | “You can check two motors today. Would you use both visits on two reports from the same motor?” Count incidents before ranking alerts. |

</details>
