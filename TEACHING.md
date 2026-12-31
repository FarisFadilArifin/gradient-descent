# Teaching a chapter through one example

Start with something the reader can picture. A reader who has never studied attention can still complete “We saw a snowstorm and felt ___.” That first guess gives the reader a question to investigate.

## Write the first pass

1. **Give the reader a reason to care.** Introduce a person, an object and a decision. Use a question they can attempt using everyday knowledge. Save unfamiliar notation for the point where it explains what they saw.
2. **Ask for a guess.** Offer two plausible choices. Make the explanation useful even after a wrong guess. If a sentence admits several readings, say what makes one more likely and what remains uncertain.
3. **Change one thing.** Keep the original example recognizable. Put words beside the objects they refer to, or keep the sentence visible during a comparison. Ask what changed and what stayed fixed. Distinguish an invented teaching value from a measured result.
4. **Show the mechanism and give it a name.** Use the same labels in the diagram, description and calculation. Say what a percentage is a share of. For example, the share of information taken from a word and the chance of an ending describe different decisions.
5. **Return to the first question.** Connect the starting situation, the operation and the outcome. Each part of the recap should reopen the relevant view. The reader should be able to change an input, revisit the diagram and see a consistent result.
6. **Change the setting.** Ask for an explanation in a new situation. Reveal the worked answer on demand. Keep the opening guess and this comparison separate from the graded check and case review.

## Maintain coverage

The story lives beside the existing guided example. Add its route to the appropriate content file in `src/storyBasics.ts`, `src/storyDeep.ts`, `src/storyApplied.ts`, `src/storyResearch.ts` or `src/storyModels.ts`. Use the route key from the reader, including the `visual-` or `model-` prefix where applicable. The shape is in `src/storySpec.ts`.

Use short, concrete labels for the three actions in `path`. Set `focus` to the exact name of the intermediate tab that demonstrates the central change. The opening and final actions use the first and last tabs. Check both the default values and a changed setting. Keep fixed examples in the prediction text clearly scoped, since the reader may be returning to saved controls.

Run `npm test`, `npm run test:layout` and `npm run test:routes` after changes. These checks cover content registration, navigation, prompts, replay destinations, practice and progress. They cannot tell whether someone understood a lesson.

## Check understanding with a reader

After the walkthrough, close the page. Ask the reader to explain the original outcome, predict the effect of changing one input, and use the same principle in a new situation. Record which parts they can explain unaided. If the reader guesses the right word but cannot explain why it changed, revisit the transition between the two diagrams.

## Research behind the design

The opening question draws on work on attempting an answer before studying a topic. [Richland, Kornell and Kao, 2009](https://pubmed.ncbi.nlm.nih.gov/19751074/)

The controls let readers revisit one operation at a time. Research on learner-paced animation motivated that choice. [Mayer and Chandler, 2001](https://tecfa.unige.ch/tecfa/teaching/methodo/Mayer_Chandler01.pdf)

The new example asks the learner to explain the idea before seeing a worked answer. This adapts research on self-explanation and moving from examples to independent problem solving. [Atkinson, Renkl and Merrill, 2003](https://asu.elsevierpure.com/en/publications/transitioning-from-studying-examples-to-solving-problems-effects-/)

These studies informed the design. They did not evaluate this course.
