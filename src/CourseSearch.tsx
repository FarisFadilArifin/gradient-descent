import { useRef, useState } from 'react'
import { ArrowRight, Search } from 'lucide-react'
import { names, type Term } from './terms'
import { studyTopic } from './studyHistory'
import { lessons } from './course'
import { architectures } from './architectures'
import { visuals } from './visuals'
import { studies } from './caseCatalog'
import { modules } from './path'
import { startPath } from './startPath'
import { scratchChapter, flowChapter, chapterNumbers } from './readingOrder'
import { researchLessons } from './researchLessons'
import { paths } from './Paths'
import { numpyRoute, numpyTitle, numpyTopics } from './numpyPathInfo'
import { practicePages } from './PracticeLinks'

type Result = { title: string; kind: string; words: string; address?: string; term?: Term }
const normalized = (v: string) =>
  v
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[-_./]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
const topic = (address: string, words = ''): Result => ({ ...studyTopic(address)!, address, words })
const destination = (address: string, title: string, words = ''): Result => ({
  address,
  title,
  words,
  kind: 'Explore',
})
const glossary = names
  .slice()
  .sort()
  .map((term) => ({ term, title: term, kind: 'Glossary', words: '' }))
const index: Result[] = [
  topic(
    'first-lab',
    startPath[0].short + ' Train your first model neural network beginner decision boundary',
  ),
  destination('curriculum', 'Curriculum', 'learning path modules lessons'),
  destination('architectures', 'Model architectures', 'deep learning model families'),
  destination(
    'cases',
    'Architecture lab',
    'deep learning cases ablation language models computer vision training',
  ),
  destination(
    'study-guide',
    'Study guide',
    'How AI ML and deep learning fit together artificial intelligence supervised unsupervised self-supervised reinforcement learning',
  ),
  destination('projects', 'Course projects'),
  destination('research', 'Research track', 'experiments replication papers design'),
  ...practicePages.map((p) =>
    destination(
      p.id,
      p.name,
      p.title +
        ' practice ' +
        {
          'skill-check': 'diagnostic assessment placement prerequisites fundamentals',
          'compare-methods':
            'decision guides tradeoffs Adam SGD Dropout weight decay normalization fine-tuning CNN ViT',
          'debug-lab': 'debugging troubleshooting training failures loss gradients fixes',
          'design-challenges': 'independent engineering plan baseline evaluation decisions',
        }[p.id],
    ),
  ),
  ...paths.map((path, i) => ({
    ...destination('path-' + (i + 1), path.title, path.intro),
    kind: 'Learning path',
  })),
  {...destination(numpyRoute,numpyTitle,'beginner Python math zero XOR gradient descent build'),kind:'Learning path'},
  ...numpyTopics.map(([id,title])=>({...destination(numpyRoute+'/'+id,title,'NumPy neural network'),kind:'NumPy lesson'})),
  ...researchLessons.map((l) => topic(l.id, [l.subtitle, ...l.terms, l.research.question].join(' '))),
  ...startPath.slice(1).map((item) => topic(item.id, 'fundamentals ' + item.short + ' ' + item.terms)),
  ...lessons.map((l) => topic(l.id, [l.subtitle, ...l.terms].join(' '))),
  topic(
    scratchChapter.id,
    'neural network from scratch build MLP XOR multilayer perceptron ReLU loss chain rule gradient descent backpropagation pure Python weights bias training loop',
  ),
  topic(
    flowChapter.id,
    'vanishing gradient exploding gradient gradient clipping backpropagation deep learning saturation sigmoid dead ReLU initialization Xavier He residual shortcut Jacobian gradient flow',
  ),
  ...architectures.map((a) => topic('model-' + a.id, [a.family, a.problem].join(' '))),
  ...visuals.map((v) => topic('visual-' + v.id, [v.short, ...v.frames.flat()].join(' '))),
  ...studies.map((s) => topic('case-' + s.id, [s.topic, s.area, s.keywords].join(' '))),
  topic('wing-study', 'computer vision edge filter pixels sobel'),
  ...modules.map((m, i) => ({ ...destination('module-' + (i + 1), m.title, m.intro), kind: 'Module' })),
  ...modules.map((m, i) => topic('project-' + (i + 1), m.brief)),
  ...modules[5].ids.map((id) => topic('torch-' + id, 'PyTorch training workshop notebook')),
  ...glossary,
]

export function searchCourse(query: string, termsOnly: boolean, recent: string[]): Result[] {
  const q = normalized(query)
  if (!q) {
    if (termsOnly) return glossary
    const latest = recent.slice(0, 3).map((id) => ({ ...topic(id), kind: 'Recent' }))
    return [
      ...latest,
      ...index.slice(0, 6).filter((item) => !latest.some((l) => l.address === item.address)),
    ]
  }
  // Preserve the decimal separator in a chapter reference. Word matching
  // alone would also match the two digits in reverse order.
  const reference = query.trim().match(/^(?:chapter\s+)?(\d+)\.(\d+)$/i)
  if (reference && !termsOnly) {
    const number = Number(reference[1]) + '.' + Number(reference[2])
    return index.filter((item) => item.address && chapterNumbers[item.address] === number)
  }
  const tokens = q.split(' ')
  const scored = (termsOnly ? glossary : index).map((entry: Result) => {
    const title = normalized(entry.title)
    const code = normalized((entry.address ?? '').replace(/^(model|visual|case)-/, ''))
    const number = chapterNumbers[entry.address ?? '']
    const numbered = number ? normalized('chapter ' + number) : ''
    const all = [title, code, numbered, normalized(entry.kind + ' ' + entry.words)].join(' ')
    const score =
      title === q || code === q || (number && (q === normalized(number) || q === numbered))
        ? 0
        : title.startsWith(q)
          ? 1
          : title.includes(q)
            ? 2
            : tokens.every((w) => title.includes(w))
              ? 3
              : tokens.every((w) => all.includes(w))
                ? 4
                : 5
    return { entry, score }
  })
  return scored
    .filter((s) => s.score < 5)
    .sort((a, b) => a.score - b.score)
    .map((s) => s.entry)
}

export function CourseSearch({
  termsOnly,
  recent,
  query,
  setQuery,
  onTerm,
  onRoute,
}: {
  termsOnly: boolean
  recent: string[]
  query: string
  setQuery: (q: string) => void
  onTerm: (term: Term) => void
  onRoute: (address: string) => void
}) {
  const results = searchCourse(query, termsOnly, recent)
  const [active, select] = useState(0)
  const list = useRef<HTMLDivElement>(null)
  const placeholder = termsOnly ? 'Search terms' : 'Search lessons, models and projects'
  // Preserve native links and keyboard focus even while arrowing through suggestions.
  return (
    <div
      className="courseSearch"
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing || !results.length) return
        const fromInput = e.target instanceof HTMLInputElement
        const options = list.current?.querySelectorAll<HTMLElement>('a,button')
        if (!options) return
        if (e.key === 'Enter' && fromInput) {
          e.preventDefault()
          options[active]?.click()
        }
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
        e.preventDefault()
        const next = (active + (e.key === 'ArrowUp' ? -1 : 1) + results.length) % results.length
        select(next)
        if (!fromInput) options[next].focus()
        options[next].scrollIntoView({ block: 'nearest' })
      }}
    >
      <label className="search">
        <Search />
        <input
          type="search"
          aria-label={placeholder}
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            select(0)
            list.current?.scrollTo(0, 0)
          }}
          placeholder={placeholder}
        />
      </label>
      <div className="searchStatus" role="status">
        {query.trim() || termsOnly
          ? results.length + ' result' + (results.length === 1 ? '' : 's')
          : 'Quick links'}{' '}
        <span>↑ ↓ to move · Enter to open</span>
      </div>
      <div className="searchList" ref={list}>
        {results.map(({ address, title, kind, term }, i) => {
          const props = { 'data-highlight': active === i, onFocus: () => select(i) }
          const contents = (
            <>
              <span>{title}</span>
              <small>
                {address && chapterNumbers[address] ? kind + ' ' + chapterNumbers[address] : kind}
              </small>
              <ArrowRight size={14} />
            </>
          )
          return term ? (
            <button key={term} {...props} onClick={() => onTerm(term)}>
              {contents}
            </button>
          ) : (
            <a
              key={address}
              href={'#' + address}
              {...props}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey) onRoute(address!)
              }}
            >
              {contents}
            </a>
          )
        })}
        {!results.length && <p>No matches. Try “gradient” or “attention”.</p>}
      </div>
    </div>
  )
}
