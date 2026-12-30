import { useState, type CSSProperties } from 'react'
import { ArrowRight, CodeXml, Download } from 'lucide-react'
import { modules, dataset } from './path'
import { notebook, practice } from './notebooks'
import { Artwork } from './Art'
import { Plate } from './Field'
import { readSetting, writeSetting } from './memory'

// Small, self-contained cases. Keep the answers to the full dataset separate.
const warmups: Record<string, [string, string]> = {
  framing: [
    'Four receipts arrive. A is 1,200 cents, A repeats at 1,200, B is 800 and C is blank. How many orders are there? How much can you confirm?',
    'Three orders. Count A once, then add B. That gives 2,000 cents, or $20. Leave C unresolved. A missing price could still change the total.',
  ],
  vectors: [
    'Two sensors read 4 and 6. You can send only their average. If the receiver uses that number for both sensors, what comes back?',
    'Send 5. The receiver gets 5 and 5. Each reading is off by 1. The average survived, but which sensor was higher is lost.',
  ],
  bayes: [
    'Out of 100 visitors, the old checkout gets 10 sales and the new one gets 12. One extra sale pays for the change. How far past that mark did this group get?',
    'Matching the old checkout takes 10 sales. Covering the cost takes 11. This group got one more than that. Now check how much that lead could vary across groups.',
  ],
  'linear-regression': [
    'On Friday, 2 of 10 previous subscribers have canceled. You need to predict for a new subscriber. Can you use a support ticket they will file next Monday?',
    'No. Hide everything after Friday. A first rule gives every new subscriber the same 2 in 10 chance. A more detailed rule needs to beat that simple guess on unseen customers.',
  ],
  overfitting: [
    'There are four cases and one review slot. You flag a harmless case and miss the only problem. Did you stay within capacity? What did it cost?',
    'One flag fits the single slot. The false alarm costs $5 and the missed problem costs $30, for $35 total. Meeting the limit alone says little about your choices.',
  ],
  'neural-networks': [
    'The alarm rings at the center of a circle but stays quiet at two equally distant points on opposite sides of it. Can one straight line put the center alone on one side?',
    'No. Draw the segment between the two outside points. If both are on the same side of a line, so is their midpoint. Try using distance from the center instead.',
  ],
  attention: [
    'There are two helpful passages. Search returns a helpful one, an irrelevant one, then the other helpful one. What changes if you read three results instead of one?',
    'You find both helpful passages instead of one. Recall rises from half to all. One result wasted space, so precision falls from 1 out of 1 to 2 out of 3.',
  ],
  clustering: [
    'On Sunday you order 50 loaves. On Monday 54 people want one each. What did the miss cost? What if you had ordered 58?',
    'Four missing loaves cost $12. Four leftovers cost $4. The same size error can have a different price depending on its direction.',
  ],
  'chess-engine': [
    'From the starting board, move the white pawn from e2 to e4. Before exploring another first move, what needs to go back?',
    'Put the pawn on e2 and give White the turn again. Restore the full game state too. In the notebook, board.push_uci("e2e4") makes the move and board.pop() undoes it.',
  ],
  cbam: [
    'A tiny row of pixels has the target 0 1 1 0. The model marks 0 1 0 1. A 1 means part of the object. How much of the object did it find?',
    'Only the second pixel matches the object. It missed the third and added the fourth. Both rows have two marked pixels, so counting alone would hide those mistakes.',
  ],
  recommender: [
    'You have never rated a movie. Two equally similar friends give it 4 and 5 stars. What would a simple average predict for you?',
    'Average the two known ratings to get 4.5. Leave your blank entry out. Treating it as zero would lower your prediction to 3.',
  ],
  'anomaly-detection': [
    'A motor usually runs cool and quiet, or hot and loud. Today it is hot and quiet. Would checking temperature and sound separately catch it?',
    'Each reading looks familiar on its own. Their pairing is unusual. Learn those pairings from healthy runs, then use a separate period to decide when to sound an alarm.',
  ],
}

export default function Project({ index }: { index: number }) {
  const m = modules[index]
  const [question, answer] = warmups[m.ids[0]]
  const [done, set] = useState(() =>
    m.tasks.map((_, j) => readSetting('project-' + index + '-' + j) === 'yes'),
  )
  const csv = dataset(index)
  return (
    <div className="assignment">
      <div className="caseIntro" style={{ '--tint': m.color } as CSSProperties}>
        <div>
          <div className="kicker">
            Project {String(index + 1).padStart(2, '0')} · {m.title}
          </div>
          <h1>{m.project}</h1>
          <p>{m.brief}</p>
        </div>
        {index >= 8 && index <= 10 ? <Plate index={index - 8} /> : <Artwork index={index} />}
      </div>
      <div className="work">
        <section className="paper brief">
          <h2>Start with one small case</h2>
          <p>{question}</p>
          <details>
            <summary>Walk through the answer</summary>
            <p>{answer}</p>
          </details>
          <h2>Your deliverables</h2>
          <p>Work in your own notebook or SQL editor. Check each step as you finish it.</p>
          {m.tasks.map((t, j) => (
            <label key={j}>
              <input
                type="checkbox"
                checked={done[j]}
                onChange={() => {
                  writeSetting('project-' + index + '-' + j, done[j] ? 'no' : 'yes')
                  set((d) => d.map((v, i) => (i === j ? !v : v)))
                }}
              />
              {t}
            </label>
          ))}
          <details>
            <summary>Check your reasoning</summary>
            <p>{m.check}</p>
          </details>
          <details>
            <summary>Reference analysis in Python</summary>
            {practice[index].steps.map((code, j) => (
              <div className="referenceStep" key={j}>
                <p>{m.tasks[j]}</p>
                <pre>
                  <code>{code}</code>
                </pre>
              </div>
            ))}
          </details>
          <h3>Go further</h3>
          <p>{practice[index].extension}</p>
        </section>
        <section className="paper brief">
          <h2>
            <CodeXml />
            Practice data
          </h2>
          <p>{csv.split('\n').length - 1} synthetic rows · CSV</p>
          <code className="csv">{csv.split('\n')[0].split(',').join(' · ')}</code>
          <a
            className="primary"
            href={'data:application/x-ipynb+json;charset=utf-8,' + encodeURIComponent(notebook(index))}
            download={m.ids[0] + '-project.ipynb'}
          >
            <Download />
            Download notebook
          </a>
          <p>
            Open in Jupyter with Python 3, NumPy, pandas and matplotlib
            {index === 8
              ? ', plus chess'
              : index === 9
                ? ', plus PyTorch and Pillow'
                : [3, 5].includes(index)
                  ? ', plus scikit-learn'
                  : ''}
            . The data, exercises and reference code are included.
          </p>
          <a
            className="link"
            href={'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)}
            download={m.ids[0] + '-project.csv'}
          >
            <Download />
            Download CSV
          </a>
          <a className="link" href={'#module-' + (index + 1)}>
            Review lessons <ArrowRight />
          </a>
        </section>
      </div>
      <div className="between foot">
        <span>{done.filter(Boolean).length} of 3 steps checked · Saved in this browser</span>
        <a
          className="link"
          href={index === modules.length - 1 ? '#curriculum' : '#module-' + (index + 2)}
        >
          {index === modules.length - 1 ? 'Curriculum' : 'Next module'} <ArrowRight />
        </a>
      </div>
    </div>
  )
}
