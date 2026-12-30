# Gradient Descent learning audit

## Course-wide follow-up

The opening activity and all 58 other chapters now follow the Transformer pilot with adjustable calculations, editable implementations, controlled comparisons and independent practice. See the [chapter experiments](README.md#chapter-experiments) for examples and reproduction steps. The original completion questions still count toward progress separately. The checks below describe the earlier course. Testing the calculations and code establishes reproducibility. Whether learners can transfer these ideas to new problems after a delay remains an open question.

**Original verdict.** Gradient Descent has enough depth for a guided first pass through applied machine learning and several unusually good architecture demonstrations. A learner can still finish without being able to derive an update, debug a changed input or design a fair comparison. The highest-value next investment is to connect those skills across the existing examples.

## Follow-up on the Transformer pilot

The findings below describe the course before the chapter 7.3 pilot. [Transformers](http://127.0.0.1:5863/#transformers) now uses a single three-choice decoder across the figures, worked calculations, lab defaults and browser Python. A separate trainable version supports a five-seed head-removal study. Three fresh attention calculations record first-try success locally and diagnose several distinct mistakes. The normalization route includes an axis check and connects to a worked residual row. The course completion question is still a separate residual-connection check. No delayed learner study has been run.

## Scope and evidence

I compared the two stated goals and completion question for each of the 59 chapters across 12 modules, inspected the introductory activity, and checked the supplemental visuals, workshop design, architecture labs and project references. Three independent reviews took the perspectives of a learner with partial prerequisites, an ML engineer and an instructional designer. These are source-based walkthroughs supported by numerical and browser checks. There was no human learner study. This review does not certify every scientific claim or reproduce every external notebook.

The [chapter-by-chapter review](CHAPTER_CHECKS.md) records one specific skill left untested in each chapter and proposes a new task. A gap in a completion check does not mean the chapter omits the concept. Many good questions live after the check, in the optional lab, or behind a disclosure.

| Learning outcome | Judgment | What the learner actually does |
| --- | --- | --- |
| Follow a calculation | Strong | Read intermediate steps, move a parameter, edit Python and compare against the expected output. |
| Explain a mechanism | Uneven | Some cases make the causal change precise. Other examples change inputs, dimensions or assumptions before the learner can reproduce a result. |
| Debug a new case | Partly supported | The diagnostic prompts offer good questions and suggested tests. They do not require a prediction, an observation and a revised explanation. |
| Build independently | Stronger outside the site | Twelve projects and 15 PyTorch workshops provide substantial practice. The transition from browser snippets to a blank notebook can be abrupt. |
| Demonstrate retention | Unmeasured | The article and lab share one fixed three-choice completion question per chapter. Retries can earn completion immediately. There is no delayed check on a fresh problem. |

## First priority — prevent misleading conclusions

**1. Two projects expose evidence learners should withhold.** In [the project references](src/notebooks.ts), the retrieval exercise evaluates several values of k but drafts from all rows marked relevant. At k = 2, the warranty question retrieves R1 and W1. W1 gives the duration. Only W2 at rank 3 supplies the coverage terms. The reference prints both W1 and W2. Answering with both facts is defensible at k = 3 only. Make the selected budget explicit and filter by rank before drafting. Keep the relevance column for scoring. Test that the k = 2 answer abstains on coverage and the k = 3 answer can cite W2.

The bakery exercise plots all 84 outcomes, including the 14 held out for evaluation. The actual baseline and buffer calculations correctly use days 1–70. Restrict the exploratory plot to those days as well. Changing only the final 14 outcomes should change neither the initial plot nor the chosen policy.

**2. Some topic links change the heading without changing the assessment.** Open [Layer normalization](http://127.0.0.1:5863/#visual-normalization). The lead and animation concern normalization. The parent transformer chapter supplies goals, derivation, cache experiment, Python and quiz. The two extra convolution views and squeeze-and-excitation use this same alternate-title pattern. See [the reader](src/ChapterReader.tsx) and [visual definitions](src/visuals.ts). Either keep the parent title and label the animation as a related figure, or give each named lesson a matching worked example and check. The latter is more useful for normalization. Test whether a learner can name the normalized axes, recompute a row and predict what changes when another row changes.

**3. Two charts hide the effect they ask you to see.** At the default setting of [vision patches](http://127.0.0.1:5863/#case-patches), the labels correctly show about 4× tokens and 16× pairs. On the global linear scale at a 210 px plot height, those bars are only 0.21 and 0.82 px tall. In [CTC](http://127.0.0.1:5863/#case-ctc), one valid alignment is 0.07 px tall. The numbers are sound. Replace these views with a pair of patch grids and a frame-by-frame alignment strip respectively. The learner should be able to see why “boat” fits four frames while “book” needs a fifth without reading the numeric label. See [the plot scale](src/LiveExperiment.tsx) and [case calculations](src/modelCases.ts).

**4. Clarify what varies in the ResNet experiment.** The seed redraws the training and test points, initial weights and minibatch order. Within one run, the plain and residual models receive matched conditions. Across runs, changing accuracy cannot be assigned to initialization alone. Label the control “Run · data and weights” and offer a separate fixed-data sweep if learners should study initialization. See [the generator](scripts/ablate_blocks.py) and [the experiment](src/Ablation.tsx).

## The learner journey most worth rebuilding

A learner arriving at [module 6](http://127.0.0.1:5863/#module-6) sees a prominent PyTorch action. It opens a recorded CPU walkthrough with external setup. The first [browser chapter](http://127.0.0.1:5863/#neural-networks) is one row in the lesson list. Offer both routes together. Explain what runs locally, what is a recording and what requires a notebook. In the SQL chapter, the output comes from Python's Counter. The interpretation mentions that equivalence, but editing the SQL string changes no result. Put that fact before the editor or run the query.

At the transition from module 6 to 7, check dot products, embeddings and softmax before starting attention. Expose query, key and value in the first attention glossary. All three definitions already exist. Then use one set of numbers until the learner has produced a full output.

| Existing stop | What changes |
| --- | --- |
| [Opening](src/examples.ts) | A two-coordinate query is followed by already scaled scores [2, 0]. The keys needed to derive them are absent from this figure. |
| [Derivation](src/principlesDeep.ts) | It uses four dimensions and scaled scores [2, 1]. |
| [Interactive example](src/LiveExperiment.tsx) | Three sources appear in “the red kite.” |
| [Python exercise](src/principlesDeep.ts) | Two sources and new values reappear. |
| [Expanded lab](src/Language.tsx) | A fuller vector example is available separately. The transformer chapter’s two-word output gives “warm” about 88%. The expanded three-word decoder recomputes different logits and gives 59.87%. |

All are useful examples. The missing step is a visible transition between assumptions. Trace one token through embeddings, query and key projections, scaling, masking, softmax, values, residual addition and the output projection. Match the numbers in the diagram, derivation and code. Then change just one variable at a time.

**Proposed independent test.** For one attention head, give q = [1, 0], keys [√2, 0] and [0, 1], and scalar values 0 and 8. With width two, scaled scores are 1 and 0. The first source receives about 73.1% of the weight but contributes zero. The second supplies the entire output of about 2.15. Ask which source matters, what happens when the second source is masked, and whether the explanation still holds if both values become 8. Require the prediction before revealing the arithmetic. In this last case the weighted output stays at 8 whenever at least one source remains visible.

## What to keep and how to measure improvement

- Keep the quick checks and preserve existing progress. Add a separate indicator for successful application on an unfamiliar problem. An explanation after a wrong guess should address that specific mistake.
- Keep [the architecture cases](src/CaseReader.tsx). They ask useful questions, but any choice reveals the answer. The current 20 cases use one measured ablation and 19 mathematically computed plots. Use the right representation for the mechanism before adding more cases.
- Keep the controlled comparisons. The [recorded contrastive run](src/torchRuns.json) reports 93.61% versus 97.5% for the baseline. Ask why a learned representation lost and which measurement could distinguish two hypotheses. In the segmentation project compare retraining without attention against bypassing attention at inference.
- The [workshops](src/TrainingLab.tsx) reuse six question patterns, some with run-specific values. Give each a distinctive failure to diagnose. Begin with a broken mask, an incorrect gradient or an off-by-one convolution window.
- For a pilot, ask a learner to solve a fresh case unaided, explain the mechanism and specify a check that could prove them wrong. Repeat on a different example several days later. Track unaided success and the reasoning error, separately from clicks or topic completion.

## Decision for the next revision

Fix the two project references and clarify lesson boundaries first. Then pilot one complete lesson, preferably attention, before expanding a new assessment format across the course. If hands-on computer vision is the immediate goal, the equivalent pilot is an image-to-prediction trace with a single patch shift and residual bypass. The curriculum proposals in this audit have not been applied.

## Playback changes delivered separately

Chapter diagrams start when they enter view and continuously cycle through all four steps. The player holds the current step while calculations are open and resumes after closing them. The introduction compares trained boundaries automatically and replays each training demonstration. Expanded labs animate a temporary preview. A deliberate edit holds the chosen value, and the learner can resume the demonstration. System reduced-motion preferences take precedence. Predictions, quiz answers, code execution and chapter advancement remain learner actions.

The production build and 75 repository tests passed. In Chrome, a real-time check followed the convolution diagram through a full cycle, both introductory training loops and a supplemental clip. An accelerated browser clock checked all 59 chapter figures and seven supplemental routes at mobile width, eight representative expanded labs for preview behavior, and epoch wraparound and stage switching across 15 recorded workshops. These checks exercised the existing recorded traces. They did not retrain PyTorch models.
