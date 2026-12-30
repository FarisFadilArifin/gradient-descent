import { useState } from 'react'
import { ArrowRight, ArrowLeft, ArrowUpRight, ChevronDown } from 'lucide-react'
import { studies } from './modelCases'
import { lessons } from './course'
import { Ablation } from './Ablation'
import { Sweep } from './LiveExperiment'
import './lessonDepth.css'
export default function CaseReader({ id }: { id: string }) {
  const index = studies.findIndex((s) => s.id === id)
  const item = studies[index]
  const [guess, pick] = useState(-1)
  const [open, reveal] = useState(false)
  const base = lessons.find((l) => l.id === item.chapter)!
  const next = studies[index + 1]
  return (
    <div className="axCaseWrap">
      <article className="chapterPage axCase">
        <a className="axLabel" href="#cases">
          <ArrowLeft /> Architecture lab <span>/</span> {String(index + 1).padStart(2, '0')}
        </a>
        <header className="chapterHead">
          <h1>{item.title}</h1>
          <p>{item.setup}</p>
        </header>
        <div className="axGuess">
          <strong>What’s your prediction?</strong>
          {item.choices.map((c, i) => (
            <button
              key={c}
              aria-pressed={guess === i}
              className={open && item.key === i ? 'axCorrect' : ''}
              onClick={() => {
                pick(i)
                reveal(true)
              }}
            >
              <b>{'ABC'[i]}</b>
              {c}
            </button>
          ))}
          {open ? (
            <p role="status">
              <strong>
                {guess === item.key
                  ? 'Exactly. '
                  : guess === -1
                    ? ''
                    : 'Look at ' + 'ABC'[item.key] + '. '}
              </strong>
              {item.reason}
            </p>
          ) : (
            <button className="axSkip" onClick={() => reveal(true)}>
              Show explanation <ChevronDown />
            </button>
          )}
        </div>
        <h2>Run the experiment</h2>
        {item.experiment ? <Sweep spec={item.experiment} /> : <Ablation />}
        <h2>Why it works</h2>
        <div className="paperFormula">{item.formula}</div>
        <p>{item.mechanism}</p>
        {item.id === 'resnet' && (
          <>
            <h2>What did the original study remove?</h2>
            <p>
              Veit, Wilber and Belongie trained a 15-layer VGG with 128 channels per layer so a layer
              could be bypassed. On CIFAR-10, its accuracy fell to about chance in their single-layer
              tests. For the residual network, they removed one residual branch and preserved the
              shortcut, including any downsampling projection. Most individual removals had little
              effect. Blocks that changed resolution mattered more.
            </p>
            <p>
              The comparison did not establish an equal-size rule. A residual branch can contain more
              than one layer. Bypassing a branch, deleting an internal convolution and cutting the
              shortcut are different experiments. Our smaller study changes only the presence of the
              additions and tests sensitivity to that choice.
            </p>
            <h2>What travels through the shortcut?</h2>
            <p>
              With two additive blocks the result is x + F₁(x) + F₂(x + F₁(x)). Removing the first update
              still lets F₂ read x. Its input has changed, so its output can change too. The paths share
              weights and interact. Counting routes alone cannot give an accuracy.
            </p>
            <div className="paperFormula">For a small change Δx, Δy ≈ Δx + Jꜰ(x) Δx</div>
            <p>
              The Jacobian Jꜰ describes how the branch responds to tiny input changes. The first term
              carries the original change straight through. During training the backward pass has a
              similar direct gradient term. During this frozen experiment there are no gradients or
              repairs. What matters is how the remaining blocks respond to the changed features.
            </p>
            <a
              className="paperLink"
              href="https://arxiv.org/abs/1603.05027"
              target="_blank"
              rel="noreferrer"
            >
              He et al. · Identity mappings in deep residual networks <ArrowUpRight />
            </a>
          </>
        )}
        <h2>Where the intuition breaks</h2>
        <p>{item.limit}</p>
        <div className="transferTask">
          <strong>Change one assumption</strong>
          <p>{item.prompt}</p>
          <details>
            <summary>
              Check your reasoning <ChevronDown />
            </summary>
            <p>{item.check}</p>
          </details>
        </div>
        <div className="furtherReading">
          <b>Read further</b>
          <a
            href={
              item.paper.startsWith('https')
                ? item.paper
                : 'https://arxiv.org/' +
                  (item.id === 'resnet' ? 'pdf/1605.06431#page=5' : 'abs/' + item.paper)
            }
            rel="noreferrer"
            target="_blank"
          >
            {item.id === 'resnet'
              ? 'Veit et al. · Figure 3 and experiment 4.1'
              : item.topic + ' · Research paper'}{' '}
            <ArrowUpRight />
          </a>
          <a href={'#' + base.id}>
            Review the foundations · {base.title} <ArrowRight />
          </a>
        </div>
        <nav className="chapterLinks">
          <a href="#cases">
            <small>Architecture lab</small>All questions
          </a>
          {next && (
            <a href={'#case-' + next.id}>
              <small>
                Next experiment <ArrowRight />
              </small>
              {next.topic}
            </a>
          )}
        </nav>
      </article>
      <div className="axSide">
        <h3>More in {item.area.toLowerCase()}</h3>
        {studies
          .filter((s) => s.area === item.area)
          .map((s) => (
            <a key={s.id} href={'#case-' + s.id} aria-current={item === s ? 'page' : undefined}>
              {s.topic}
            </a>
          ))}
        <a href="#cases">
          All experiments <ArrowRight />
        </a>
      </div>
    </div>
  )
}
