import { ArrowRight, BookOpen, Check, Pencil } from 'lucide-react'
import { useSaved } from './memory'
import './designChallenges.css'

const prompts = [
  ['Data and split', 'What goes in, what is the target and what stays unseen?'],
  ['Baseline', 'What is the simplest useful rule to beat?'],
  ['Model design', 'How would your design turn these inputs into the required output?'],
  ['Loss or objective', 'What would you minimize or reward? Why does that fit the task?'],
  ['Evaluation', 'Which metric, comparison and failure case would you report?'],
  ['Trade-off', 'What would you give up? Which result would change your decision?'],
] as const

type Review = [example: string, criterion: string]
type Brief = {
  project: number
  name: string
  title: string
  problem: string
  constraint: string
  review: [Review, Review, Review, Review, Review, Review]
}

const cases: Brief[] = [
  {
    project: 6,
    name: 'Sensor pairs',
    title: 'Will the alarm ring?',
    problem:
      'A workshop recorded 600 pairs of readings and whether an alarm rang. Near the origin the alarm usually rings. Far from it, in any direction, the alarm tends to stay quiet. Some nearby points disagree.',
    constraint:
      'The technician wants a probability for each new pair and a rule that is easy to maintain.',
    review: [
      [
        'Use x and y to predict the binary alarm label. Plot the 450 training points by label. Compare designs on the supplied 150 validation rows and collect a fresh batch before claiming final performance.',
        'I kept the validation labels out of fitting and explained how to get a final estimate.',
      ],
      [
        'Fit logistic regression on x and y. Its straight boundary should struggle to wrap around the center. Compare its probability map with the labeled points.',
        'I predicted a specific failure of my baseline.',
      ],
      [
        'Try logistic regression on squared distance x² + y². A threshold on that feature draws a circle. Compare it with a small network with two hidden ReLU layers that can learn a less regular outline.',
        'My design explains why opposite readings could yield the same alarm probability.',
      ],
      [
        'Minimize binary cross-entropy. It makes a confident wrong prediction costly, so a probability near the noisy boundary can matter even when the final yes-or-no choice stays the same.',
        'My objective distinguishes confident mistakes from uncertain ones.',
      ],
      [
        'Compare validation log loss across several training seeds on identical rows. Plot observed alarm rates against predicted probabilities and inspect errors around the boundary.',
        'I checked probability quality and identified a region to inspect.',
      ],
      [
        'Keep the distance rule if the network’s gain disappears across seeds. If a new sensor shifts the center, compare a recentered distance feature with the network on later batches.',
        'I named evidence that would make a more complex design worth maintaining.',
      ],
    ],
  },
  {
    project: 10,
    name: 'Belt camera',
    title: 'Outline the part on a moving belt',
    problem:
      'A camera sees a bright round part, a rectangular distraction and scratches. You have 256 simulated frames with the correct outline. A downstream tool needs to know exactly which pixels belong to the part.',
    constraint:
      'Small parts matter as much as large ones. A prediction must take under 40 ms on the belt computer.',
    review: [
      [
        'Pair each grayscale image with a binary mask. Keep the supplied 192 training, 32 validation and 32 test scenes separate. For real footage, split by recording session before making crops.',
        'I prevented closely related frames or crops from appearing on both sides of a split.',
      ],
      [
        'Select bright pixels with a cutoff chosen on validation frames. Inspect rectangular distractions and dim edges to learn what brightness alone misses.',
        'My baseline makes an outline and has an explicit failure case.',
      ],
      [
        'Use an encoder to recognize round shapes in context and a decoder to predict one score per pixel. Pass early feature maps to matching decoder stages so fine edges survive.',
        'I explained how my design preserves edge locations and sees the whole part.',
      ],
      [
        'Start with binary cross-entropy on pixel scores. If background dominates, compare a loss that also rewards overlap per image. Keep the split and training budget fixed.',
        'I considered how the many background pixels influence training.',
      ],
      [
        'Check overlap for each image, then average across images so large parts do not dominate. Report small-part results separately. Time the full pipeline on the actual computer and inspect slow frames.',
        'I checked small parts separately and included the 40 ms limit.',
      ],
      [
        'Try attention only after measuring the plain decoder. Keep it if gains on the same difficult scenes repeat across seeds within budget. Otherwise retain the faster model and review mismatched masks.',
        'I proposed a fair test of whether extra complexity earns its cost.',
      ],
    ],
  },
  {
    project: 11,
    name: 'Movie night',
    title: 'Pick two films for each viewer',
    problem:
      'A club has six viewers, eight films and a sparse table of star ratings. One favorite per viewer has been hidden for a final check. The home screen has room for just two films each viewer has yet to rate.',
    constraint:
      'People who have never rated anything still need suggestions. The club cannot collect more ratings this week.',
    review: [
      [
        'Use only observed training stars. A blank means unknown. Exclude the hidden ratings from all averages and comparisons. If tuning is essential, temporarily hide training entries before the final check.',
        'I protected the hidden favorites even when calculating features.',
      ],
      [
        'Rank unseen films by their training average, using the overall mean for a film with no ratings. Apply the same candidate list and tie rule to both approaches.',
        'I supplied a fair comparison and a way to serve a new viewer.',
      ],
      [
        'Compare viewers after subtracting each person’s mean rating. Let similar viewers contribute weighted deviations to a film’s predicted stars. Fall back to the baseline when there is no shared evidence.',
        'I explained how other viewers help and what happens with sparse evidence.',
      ],
      [
        'The neighbor rule needs no fitted loss. If choosing among settings, reward placing a known favorite in the first two slots on temporary validation cases. Star error alone can miss changes in rank.',
        'My objective matches the two available screen positions.',
      ],
      [
        'Count viewers whose hidden favorite appears in the top two. Also record its reciprocal rank, so second place gets half the credit of first. Show all six results because a single hit changes the average by one sixth.',
        'I described both placement and the uncertainty of a tiny sample.',
      ],
      [
        'A personalized list may favor frequent raters. Keep the simple ranking if gains depend on one viewer. Request a later time-based evaluation before claiming an improvement for new members.',
        'I set a condition for preferring the simpler list and named a limitation of this test.',
      ],
    ],
  },
  {
    project: 12,
    name: 'Motor checks',
    title: 'When should the team inspect a motor?',
    problem:
      'A motor usually vibrates more as it heats up. A hot motor running quietly can signal trouble. You have 72 healthy readings followed by two labeled periods of 36 readings each.',
    constraint:
      'Every missed fault costs eight units. Each unnecessary inspection costs one. Make a decision as each reading arrives.',
    review: [
      [
        'Learn the healthy range from the first 72 paired readings only. Use the next 36 to choose a rule and the final 36 for one test. Each prediction uses only observations already available.',
        'I preserved time order and kept faults out of the healthy reference.',
      ],
      [
        'Standardize temperature and vibration using healthy means and spreads. Start by flagging points far from the center using ordinary distance. Opposite movements may still look ordinary.',
        'I accounted for the different sensor units and named what my baseline can overlook.',
      ],
      [
        'Measure distance relative to the tilted cloud of healthy readings. Mahalanobis distance penalizes movement across the usual trend more than movement along it. Stabilize the covariance estimate if the sensors almost duplicate each other.',
        'My design can flag a strange combination of two ordinary readings.',
      ],
      [
        'Choose a cutoff on validation data to minimize eight times the missed faults plus false alarms. Compare both methods on the same cutoff grid and settle any tie rule before testing.',
        'My objective applies the eight-to-one cost ratio without tuning on the test period.',
      ],
      [
        'With the chosen rule frozen, report total cost, misses and false alarms on the final period. For a live trial, also track how long each incident takes to trigger the first alert.',
        'I reported error types separately so the team can see the inspection burden.',
      ],
      [
        'If startup and steady operation form different clusters, one shared healthy range may trigger nuisance alerts. Compare separate baselines on later shifts before expanding the inspection queue.',
        'I named a change in operating conditions that would trigger a new experiment.',
      ],
    ],
  },
]

function DesignPlan({ brief }: { brief: Brief }) {
  const [draft, save] = useSaved('design-plan-' + brief.project, {
    notes: prompts.map(() => ''),
    checked: prompts.map(() => false),
    open: false,
  })
  const filled = draft.notes.filter((note) => note.trim()).length
  const reviewed = draft.checked.filter(Boolean).length
  const complete = filled === prompts.length
  const next = draft.checked.indexOf(false)
  const fieldId = (index: number) => 'design-plan-' + brief.project + '-' + index

  return (
    <>
      <section className="designBrief" aria-labelledby="design-goal">
        <h2 id="design-goal">{brief.title}</h2>
        <p>{brief.problem}</p>
        <p>
          <strong>Constraint</strong> {brief.constraint}
        </p>
      </section>
      <div className="designDraft">
        <h2>Your plan</h2>
        <p>
          Write a short answer for each decision. This browser keeps a separate draft for every case.
        </p>
        <div className="designFields">
          {prompts.map(([title, question], index) => (
            <div key={title}>
              <label htmlFor={fieldId(index)}>
                {index + 1}. {title}
              </label>
              <p id={fieldId(index) + '-hint'}>{question}</p>
              <textarea
                id={fieldId(index)}
                aria-describedby={fieldId(index) + '-hint'}
                rows={3}
                value={draft.notes[index]}
                onChange={(event) => {
                  const text = event.currentTarget.value
                  save((previous) => ({
                    ...previous,
                    notes: previous.notes.map((note, i) => (i === index ? text : note)),
                    checked: previous.checked.map((check, i) => (i === index ? false : check)),
                  }))
                }}
              />
            </div>
          ))}
        </div>
        <div className="designActions">
          <button
            type="button"
            className="designCompare"
            aria-controls="design-feedback"
            aria-expanded={draft.open}
            disabled={!complete && !draft.open}
            onClick={() => save({ ...draft, open: !draft.open })}
          >
            <BookOpen aria-hidden="true" />
            {draft.open ? 'Hide comparison' : 'Compare my plan'}
          </button>
          <span role="status">
            {filled} of {prompts.length} answered
          </span>
        </div>
      </div>
      <div id="design-feedback">
        {draft.open && (
          <section className="designReference" aria-labelledby="design-review-title">
            <h2 id="design-review-title">Review your decisions</h2>
            <p>
              Compare your reasoning with one expert approach. Other designs can work. Check each
              statement you can defend, then revise any gaps.
            </p>
            <div className="designRubric">
              {brief.review.map(([example, criterion], index) => (
                <div className="designRow" key={prompts[index][0]}>
                  <h3>
                    {index + 1}. {prompts[index][0]}
                  </h3>
                  <div className="designPair">
                    <div>
                      <strong>Your plan</strong>
                      <p>{draft.notes[index].trim() || 'Add your reasoning above.'}</p>
                      <button
                        type="button"
                        className="designRevise"
                        aria-label={'Revise ' + prompts[index][0]}
                        onClick={() => document.getElementById(fieldId(index))?.focus()}
                      >
                        <Pencil aria-hidden="true" /> Revise
                      </button>
                    </div>
                    <div>
                      <strong>Expert approach</strong>
                      <p>{example}</p>
                    </div>
                  </div>
                  <label>
                    <input
                      type="checkbox"
                      checked={draft.checked[index]}
                      disabled={!draft.notes[index].trim()}
                      onChange={() =>
                        save((previous) => ({
                          ...previous,
                          checked: previous.checked.map((check, i) => (i === index ? !check : check)),
                        }))
                      }
                    />
                    {criterion}
                  </label>
                </div>
              ))}
            </div>
            <p className="designStatus" role="status">
              {reviewed} of {prompts.length} reviewed.{' '}
              {next < 0
                ? 'Test your plan against the practice data.'
                : 'Revisit your reasoning for ' + prompts[next][0].toLowerCase() + '.'}
            </p>
            <a className="designProject" href={'#project-' + brief.project}>
              Open project {brief.project} data and notebook <ArrowRight aria-hidden="true" />
            </a>
          </section>
        )}
      </div>
    </>
  )
}

export default function DesignChallenges() {
  const [project, select] = useSaved('design-case', cases[0].project)
  const current = cases.find((brief) => brief.project === project) ?? cases[0]
  return (
    <div className="designChallenges">
      <div className="designPicker" role="group" aria-label="Choose a design challenge">
        {cases.map((brief) => (
          <button
            type="button"
            key={brief.project}
            aria-pressed={brief === current}
            onClick={() => select(brief.project)}
          >
            <Check aria-hidden="true" />
            {brief.name}
          </button>
        ))}
      </div>
      <DesignPlan key={current.project} brief={current} />
    </div>
  )
}
