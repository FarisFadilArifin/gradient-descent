import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { createElement as h } from 'react'
import { renderToStaticMarkup as render, renderToReadableStream } from 'react-dom/server'
import { lessons } from '../src/course.ts'
import { deep } from '../src/deep.ts'
import { visuals } from '../src/visuals.ts'
import { examples } from '../src/examples.ts'

test('render every lesson opening, legacy clip, worked figure and new lab tab', async (t) => {
  const server = await createServer({
    cacheDir: 'node_modules/.vite-render-tests',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  globalThis.matchMedia = () => ({ matches: false })
  globalThis.window = { matchMedia: globalThis.matchMedia }
  t.after(() => {
    delete globalThis.window
    delete globalThis.matchMedia
  })
  const { VisualLesson } = await server.ssrLoadModule('/src/VisualLessons.tsx')
  const { ExampleFigure } = await server.ssrLoadModule('/src/ExampleFigure.tsx')
  const { DeepLab } = await server.ssrLoadModule('/src/DeepLab.tsx')
  const { Course } = await server.ssrLoadModule('/src/Lab.tsx')
  const { App } = await server.ssrLoadModule('/src/App.tsx')
  const { plan, visualChecks } = await server.ssrLoadModule('/src/lessonPlan.ts')
  assert.deepEqual(Object.keys(plan).sort(), ['first-lab', ...lessons.map((l) => l.id)].sort())
  assert.deepEqual(Object.keys(visualChecks).sort(), visuals.map((v) => v.id).sort())
  const questions = new Set()
  for (const [id, [question, answers, correct, reason]] of Object.entries({
    ...Object.fromEntries(Object.entries(plan).map(([k, v]) => [k, v.quiz])),
    ...visualChecks,
  })) {
    assert.ok(question && reason && answers[correct], id)
    assert.equal(new Set(answers).size, 3, id)
    assert.ok(!questions.has(question), id)
    questions.add(question)
  }
  for (const [id, entry] of Object.entries(plan)) {
    const [min, max, step, start] = entry.range
    assert.ok(step > 0 && max > min && entry.stops.length >= 2, id)
    for (const x of [start, ...entry.stops.map(([value]) => value)]) {
      const tick = (x - min) / step
      assert.ok(x >= min && x <= max && Math.abs(tick - Math.round(tick)) < 1e-6, id)
    }
    for (let j = 0; j <= Math.round((max - min) / step); j++) {
      const x = +(min + j * step).toFixed(9)
      const result = entry.values(x)
      assert.ok(result.every(Number.isFinite), id)
      const text = entry.explain(x, ...result)
      assert.ok(text.every(Boolean), id)
      assert.doesNotMatch(text.join(' '), /NaN|undefined|Infinity/, id)
    }
  }
  assert.deepEqual(plan.lstm.values(0), [0.78, 0])
  assert.equal(plan['gradient-boosting'].values(1)[0], 38)
  assert.ok(Math.abs(plan.optimizers.values(-1)[1] - 0.584) < 1e-8)
  const storage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const saved = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    value: { getItem: (name) => saved.get(name) ?? null },
    configurable: true,
  })
  globalThis.location = { hash: '' }
  t.after(() => {
    delete globalThis.location
    if (storage) Object.defineProperty(globalThis, 'localStorage', storage)
    else delete globalThis.localStorage
  })
  const route = async (slug) => {
    globalThis.location.hash = '#' + slug
    const stream = await renderToReadableStream(h(App))
    await stream.allReady
    return new Response(stream).text()
  }
  const { CodeDiagram } = await server.ssrLoadModule('/src/CodeDiagram.tsx')
  const { codeWalks } = await import('../src/codeWalks.ts')
  for (const id of [
    'visual-dilation',
    'model-vgg',
    'model-convnext',
    'model-gpt',
    'graph-networks',
    'visual-maps',
  ]) {
    const walk = codeWalks[id]
    for (const i of [0, 1, 2]) {
      const { scene } = walk.trace(i)
      const svg = render(h(CodeDiagram, { scene, step: 4 }))
      const input = Number(walk.choices[i])
      if (id === 'graph-networks') assert.ok(svg.includes('>mean</text>'))
      else if (id === 'visual-maps') assert.ok(svg.includes('>min</text>'))
      else {
        const size = id === 'model-gpt' ? input : input * 2 + 1
        const total =
          id === 'visual-dilation' ? 9 : id === 'model-gpt' ? (size * (size + 1)) / 2 : size ** 2
        assert.equal((svg.match(/<rect /g) ?? []).length, size ** 2, id)
        assert.ok(svg.includes('>' + total + '</text>'), id)
      }
    }
  }
  const { architectures } = await import('../src/architectures.ts')
  const { stories } = await server.ssrLoadModule('/src/LessonStory.tsx')
  const { readingModules, researchTrack, order, quizIds } = await import('../src/readingOrder.ts')
  const expectedStories = [
    ...order,
    ...visuals.map((v) => 'visual-' + v.id),
    ...architectures.map((m) => 'model-' + m.id),
  ]
  assert.deepEqual(Object.keys(stories).sort(), expectedStories.sort())
  const prompts = new Set()
  for (const [id, story] of Object.entries(stories)) {
    assert.notEqual(story.answer, story.other, id)
    assert.equal(new Set(story.path).size, 3, id)
    assert.equal(story.transfer.length, 2, id)
    for (const item of [story.answer, story.other, story.why, ...story.path, ...story.transfer])
      assert.ok(item.trim(), id)
    for (const question of [story.question, story.transfer[0]]) {
      assert.ok(question.includes('?') && !prompts.has(question), id + ' ' + question)
      prompts.add(question)
    }
  }
  const { modelScenes } = await server.ssrLoadModule('/src/modelSceneLibrary.ts')
  assert.deepEqual(Object.keys(modelScenes).sort(), architectures.map((m) => m.id).sort())
  const library = await route('architectures')
  assert.match(library, /href="#model-resnet"/)
  assert.match(await route('module-6'), /href="#architectures"/)
  for (const m of architectures) {
    const html = await route('model-' + m.id)
    assert.match(html, /class="modelViewer"/, m.id)
    assert.match(html, /aria-label="Zoom in"/, m.id)
    assert.match(html, /id="model-research"/, m.id)
    assert.match(html, /class="studyShortcuts"/, m.id)
    assert.match(html, /data-orbit="true"/, m.id)
    assert.match(html, /type="range"/, m.id)
    assert.ok(html.includes(m.source.replaceAll('&', '&amp;')), m.id)
    if (['lstm', 'gru', 'cbam', 'resnet'].includes(m.id)) assert.match(html, /id="mechanism"/, m.id)
  }
  const { Reader } = await server.ssrLoadModule('/src/Reader.tsx')
  const { modules } = await import('../src/path.ts')
  const { notebook, practice } = await import('../src/notebooks.ts')
  for (const [index, m] of modules.entries()) {
    if (index < 8) continue
    for (const slug of m.ids) {
      const id = lessons.findIndex((l) => l.id === slug)
      const html = render(h(Course.Provider, { value: { id } }, h(Reader)))
      assert.match(html, /Reveal the diagnosis/, slug)
      const step = Number(html.match(/Python · Reference step (\d+)/)?.[1]) - 1
      assert.ok(practice[index].steps[step], slug)
      assert.ok(html.includes(encodeURIComponent(notebook(index))), slug)
    }
  }
  const home = await route('home')
  assert.match(home, /href="#first-lab"[^>]*>Start learning/)
  assert.match(home, /Inspect Input layer/)
  assert.match(home, /Backpropagation/)
  const { studies } = await import('../src/modelCases.ts')
  const cases = await route('cases')
  assert.match(home, /href="#case-resnet"/)
  assert.ok(home.indexOf('href="#first-lab"') < home.indexOf('href="#case-resnet"'))
  assert.match(home, /aria-label="Choose a live example"/)
  assert.match(home, /href="#convolution"/)
  const { searchCourse } = await server.ssrLoadModule('/src/CourseSearch.tsx')
  const { recentTopics, reviewTopics, studyTopic } = await server.ssrLoadModule('/src/studyHistory.ts')
  assert.equal(searchCourse('GRU', false, [])[0].address, 'model-gru')
  const indexPage = await route('research')
  assert.match(indexPage, /Record prediction and see results/)
  assert.ok(!indexPage.includes('seed 43'), 'Keep results hidden before the prediction')
  const { pairedResults } = await server.ssrLoadModule('/src/PairedStudy.tsx')
  const firstBlock = pairedResults(1)
  assert.deepEqual(
    firstBlock.map((r) => r.difference),
    [52.375, 34.125, -2.875],
  )
  for (let i = 1; i <= 5; i++) {
    const rows = pairedResults(i)
    assert.deepEqual(
      rows.map((r) => r.seed),
      [7, 19, 43],
    )
    assert.ok(rows.every((r) => r.p - r.r === r.difference))
  }
  saved.set('field-paired-study', JSON.stringify({ first: 1, prediction: 0 }))
  assert.match(await route('research'), /For seed 43/)
  saved.delete('field-paired-study')
  assert.equal(researchTrack.length, 12)
  assert.equal(order.length, 77)
  const scratch = 'network-from-scratch'
  assert.equal(order[order.indexOf('optimizers') + 1], scratch)
  assert.equal(studyTopic(scratch).guide, scratch)
  assert.ok(searchCourse('neural network from scratch', false, []).some((r) => r.address === scratch))
  for (const page of ['curriculum', 'module-6', 'neural-networks', 'optimizers', 'convolution'])
    assert.ok((await route(page)).includes('href="#' + scratch + '"'), page)
  const buildNetwork = await route(scratch)
  for (const section of [
    'walkthrough',
    'recap',
    'recall',
    'worked',
    'code-walk',
    'code',
    'decide',
    'progress',
  ])
    assert.ok(buildNetwork.includes('id="' + section + '"'), section)
  assert.match(buildNetwork, /def batch_gradient/)
  assert.match(buildNetwork, /href="#optimizers"/)
  assert.match(buildNetwork, /href="#convolution"/)
  assert.equal(new Set(order).size, order.length)
  assert.deepEqual(quizIds.toSorted(), order.toSorted())
  assert.match(await route('curriculum'), /href="#research"/)
  for (const [i, study] of researchTrack.entries()) {
    assert.ok(readingModules[i].ids.includes(study.id), study.id)
    assert.ok(indexPage.includes('href="#' + study.id + '"'))
    assert.equal(studyTopic(study.id).guide, study.id)
    assert.ok(
      searchCourse(study.title, false, []).some((r) => r.address === study.id),
      study.id,
    )
    const page = await route(study.id)
    const k = order.indexOf(study.id)
    assert.equal(order[k - 1], study.after)
    assert.ok((await route(study.after)).includes('href="#' + study.id + '"'), study.after)
    assert.ok(page.includes('href="#' + order[k + 1] + '"'), study.id)
    for (const id of ['challenge', 'math', 'study', 'code'])
      assert.ok(page.includes('id="' + id + '"'), study.id + ' ' + id)
    assert.match(page, /class="guideTabs"/, study.id)
    assert.match(page, /Download notes/, study.id)
    assert.ok(study.research.papers.length)
    for (const [title, url] of study.research.papers) {
      assert.ok(title.length > 5 && new URL(url).protocol === 'https:', study.id)
      assert.ok(page.includes(url.replaceAll('&', '&amp;')), study.id)
    }
    assert.ok(study.guide.steps.filter((s) => s.control).length >= 2, study.id)
    assert.ok(study.guide.recall.length >= 2)
    assert.notEqual(study.check[1], study.check[2])
  }
  const flow = 'vanishing-gradients'
  for (const q of ['vanishing gradient', 'exploding gradients', 'clipping', 'saturation', 'Xavier'])
    assert.ok(
      searchCourse(q, false, []).some((row) => row.address === flow),
      q,
    )
  assert.equal(studyTopic(flow)?.guide, flow)
  const flowPage = await route(flow)
  for (const section of ['worked', 'math', 'code', 'study', 'challenge', 'diagnosis'])
    assert.ok(flowPage.includes('id="' + section + '"'))
  assert.match(flowPage, /href="#backpropagation"/)
  assert.match(flowPage, /href="#optimizers"/)
  for (const id of ['activations', 'backpropagation', 'optimizers', 'recurrent', 'lstm']) {
    const page = await route(id)
    assert.match(page, /id="gradient-probe"/)
    assert.match(page, /href="#vanishing-gradients"/)
  }
  assert.match(
    await route('module-6'),
    /href="#backpropagation"[\s\S]*href="#vanishing-gradients"[\s\S]*href="#optimizers"/,
  )
  assert.match(await route('curriculum'), /href="#vanishing-gradients"/)
  saved.set('field-last', JSON.stringify('backpropagation'))
  saved.set('quiz-backpropagation', 'yes')
  assert.match(await route('home'), /href="#vanishing-gradients"[^>]*>Continue learning/)
  saved.delete('field-last')
  saved.delete('quiz-backpropagation')
  const { chapterNumbers } = await server.ssrLoadModule('/src/readingOrder.ts')
  for (const [id, number] of Object.entries(chapterNumbers))
    assert.deepEqual(
      searchCourse(number, false, []).map((result) => result.address),
      [id],
      number,
    )
  for (const [query, expected] of [
    ['2.5', 'gradient-descent'],
    ['chapter 2.5', 'gradient-descent'],
    ['Learn a rule', 'first-lab'],
    ['Choose inputs', 'features-labels'],
    ['cafe queue', 'features-labels'],
    ['Applied AI', 'path-4'],
  ])
    assert.equal(searchCourse(query, false, [])[0]?.address, expected, query)
  saved.set('field-last', JSON.stringify('gradient-descent'))
  saved.set('reviewed-gradient-descent', 'yes')
  assert.match(await route('path-1'), /href="#gradient-descent\/progress"[^>]*>Continue path/)
  assert.match(await route('home'), /Case reviewed .* Take the quiz/)
  assert.match(await route('path-2'), /href="#linear-regression"[^>]*>Start path/)
  saved.set('quiz-gradient-descent', 'yes')
  assert.match(await route('path-1'), /href="#first-lab"[^>]*>Start path/)
  saved.delete('quiz-gradient-descent')
  saved.delete('reviewed-gradient-descent')
  saved.delete('field-last')
  assert.equal(searchCourse('gradient descent', false, [])[0].address, 'gradient-descent')
  assert.ok(searchCourse('data foundations', false, []).some((x) => x.address === 'module-1'))
  assert.ok(searchCourse('project', false, []).some((x) => x.address === 'project-1'))
  assert.ok(searchCourse('gradient', true, []).every((x) => x.term))
  assert.deepEqual(recentTopics(['convolution', 'model-gru', 'removed'], 'model-gru'), [
    'model-gru',
    'convolution',
  ])
  assert.deepEqual(
    reviewTopics([
      'model-gru',
      'model-gru',
      'visual-depthwise',
      'project-1',
      'torch-convolution',
      'convolution',
    ]),
    ['model-gru', 'visual-depthwise', 'convolution'],
  )
  const { chapterWalks: walks } = await server.ssrLoadModule('/src/chapterWalks.ts')
  const { guides: architectureWalks } = await server.ssrLoadModule('/src/guideRegistry.ts')
  const { reviewSteps } = await server.ssrLoadModule('/src/reviewSteps.ts')
  for (const [id, guide] of [
    ...Object.entries(walks),
    ...Object.entries(architectureWalks).map(([model, walk]) => ['model-' + model, walk]),
  ]) {
    if (!guide.steps) continue
    assert.ok(
      guide.steps.slice(1, -1).some((s) => s.tab === stories[id].focus),
      id + ' recap',
    )
    assert.equal(reviewSteps[id]?.length, guide.recall.length, id)
    for (const tab of reviewSteps[id]) {
      assert.ok(
        guide.steps.some((step) => step.tab === tab),
        id + ' · ' + tab,
      )
    }
  }
  for (const id of Object.keys(walks)) assert.equal(studyTopic(id)?.guide, id)
  for (const model of architectures)
    assert.equal(studyTopic('model-' + model.id)?.guide, 'model-' + model.id)
  const curriculum = await route('curriculum')
  for (const lesson of lessons) assert.ok(curriculum.includes('href="#' + lesson.id + '"'), lesson.id)
  saved.set('field-last', JSON.stringify('visual-dilation'))
  assert.match(await route('home'), /href="#visual-dilation"[^>]*>Continue learning/)
  saved.delete('field-last')
  saved.set('field-step-gradient-descent', '2')
  saved.set('field-practice-step-gradient-descent', '1')
  const resumed = await route('gradient-descent')
  assert.ok(resumed.includes('aria-label="Step size" aria-pressed="true"'))
  assert.match(resumed, /aria-current="step"[^>]*aria-label="Step 2/)
  saved.delete('field-step-gradient-descent')
  saved.delete('field-practice-step-gradient-descent')
  for (const study of studies) {
    assert.ok(cases.includes('href="#case-' + study.id + '"'), study.id)
    const page = await route('case-' + study.id)
    assert.match(page, /class="axGuess"/)
    assert.match(page, study.experiment ? /class="experiment"/ : /class="ablation"/)
    assert.match(page, /Change one assumption/)
    assert.ok(page.includes('href="#' + study.chapter + '"'))
  }
  const firstLab = await route('first-lab')
  const { startIds } = await import('../src/startPath.ts')
  const { challenges } = await server.ssrLoadModule('/src/ChallengeLab.tsx')
  assert.deepEqual(
    Object.keys(challenges).sort(),
    [...lessons.map((l) => l.id), ...architectures.map((m) => 'model-' + m.id)].sort(),
  )
  for (const [routeId, c] of Object.entries(challenges)) {
    assert.ok(
      c.setup && c.question.length === 4 && c.question.every(Boolean) && c.test && c.takeaway,
      routeId,
    )
    assert.notEqual(c.question[1], c.question[2], routeId)
    assert.ok(c.python?.includes('print('), routeId)
  }
  const series = [...startIds, 'framing']
  assert.match(await route('path-1'), /href="#first-lab"[^>]*>Start path/)
  for (const [i, s] of startIds.entries()) {
    const markup = await route(s)
    assert.match(markup, /class="guideTabs"/, s)
    assert.ok(markup.includes('data-lesson="' + s + '"'), s)
    assert.ok(markup.includes('href="#' + series[i + 1] + '"'), s)
    assert.ok(markup.includes('id="progress"'), s)
    assert.ok(markup.includes('id="code"'), s)
    assert.ok(markup.includes('id="math"'), s)
    assert.ok(curriculum.includes('href="#' + s + '"'), s)
    assert.ok(home.includes('href="#' + s + '"'), s)
    assert.equal(studyTopic(s)?.guide, s)
  }
  saved.set('field-last', JSON.stringify('first-lab'))
  saved.set('quiz-first-lab', 'yes')
  assert.match(await route('path-1'), /href="#features-labels"[^>]*>Continue path/)
  assert.match(await route('curriculum'), /1 of 4 complete/)
  assert.match(await route('home'), /href="#features-labels"[^>]*>Continue learning/)
  saved.delete('field-last')
  saved.delete('quiz-first-lab')
  const { chapterWalks } = await server.ssrLoadModule('/src/chapterWalks.ts')
  function checkWalkthrough(markup, slug) {
    const { steps, renderer } = chapterWalks[slug]
    const photo = ['convolution', 'visual-dilation', 'visual-depthwise'].includes(slug)
    assert.equal(renderer === 'monarch', photo, slug)
    const opening = photo
      ? [
          'class="workedSheet"',
          'class="cinema" data-paused=',
          'class="frameLabels"',
          'aria-current="step"',
          'aria-label="Step 4 · ',
        ]
      : ['class="guideTabs"', 'aria-label="Situation" aria-pressed="true"', 'class="guideQuestion"']
    let previous = -1
    for (const fragment of [
      'class="chapterIdea"',
      ...opening,
      'data-orbit="true"',
      'id="recall"',
      'id="worked"',
      'class="readQuiz"',
    ]) {
      const pos = markup.indexOf(fragment)
      assert.ok(pos > previous, slug + ' missing or misplaced ' + fragment)
      previous = pos
    }
    if (photo) {
      assert.equal(markup.match(/class="workedSheet"/g)?.length, 1, slug)
      const first = markup.slice(0, markup.indexOf('id="recall"'))
      assert.match(first, /data-wing="true"/, slug)
      assert.doesNotMatch(first, /class="guideTabs"/, slug)
      assert.equal(first.match(/aria-label="Step [1-4] · /g)?.length, 4, slug)
      if (slug === 'convolution') {
        assert.match(first, /class="wingScanner"/)
        assert.match(first, /A filter reads nine butterfly pixels/)
        assert.match(first, /60 × 40/)
        assert.match(first, /58 × 38/)
      } else {
        assert.match(first, /class="inlineAdjust"/, slug)
      }
      return
    }
    // Count the step picker itself. Sentence choices can follow it before the question.
    const start = markup.indexOf('class="guideTabs"')
    const tabs = markup.slice(start, markup.indexOf('</div>', start))
    assert.equal(tabs.match(/<button /g)?.length, steps.length, slug)
  }
  checkWalkthrough(firstLab, 'first-lab')
  function assertInvestigation(markup, slug) {
    const points = [
      'id="trace"',
      'id="python"',
      'id="research"',
      'id="evidence"',
      'id="check"',
      'id="puzzle"',
    ]
    let pos = -1
    for (const point of points) {
      const next = markup.indexOf(point)
      assert.ok(next > pos, slug + ' ' + point)
      pos = next
    }
    assert.match(markup, /class="ixTable"/, slug)
    assert.match(markup, /class="runContrast"/, slug)
    if (slug === 'gradient-descent' || slug === 'optimizers')
      assert.match(markup, /id="stability"/, slug)
    assert.match(markup, /class="ixTest"/, slug)
    assert.match(markup, /class="ixPlot"/, slug)
    const withProbe = ['activations', 'backpropagation', 'optimizers', 'recurrent', 'lstm'].includes(
      slug,
    )
    const examples = slug === 'first-lab' ? 2 : slug === 'gradient-descent' || withProbe ? 4 : 3
    assert.equal(markup.match(/class="codeStudy"/g)?.length, examples, slug)
    if (slug === 'gradient-descent') {
      assert.match(markup, /for step in range\(66\)/)
      assert.match(markup, /weight -= rate \* 2 \* weight/)
    }
    assert.match(markup, /aria-label="Editable Python example"/, slug)
    if (slug !== 'first-lab') assert.match(markup, /aria-label="Edit the illustrated example"/, slug)
    assert.match(markup, /aria-label="Predict the change"/, slug)
    assert.match(markup, /aria-label="Edit research code"/, slug)
  }
  assertInvestigation(firstLab, 'first-lab')
  assert.match(firstLab, /What can a dot tell us/)
  assert.match(firstLab, /class="chapterPage"/)
  assert.match(firstLab, /Why a curve helps/)
  assert.match(firstLab, /Decision boundary/)
  assert.match(firstLab, /Make a prediction/)
  assert.doesNotMatch(firstLab, /All five nearest dots/)
  assert.match(await route('study-guide'), /Where does the feedback come from/)
  const pathModules = []
  for (let i = 1; i <= 4; i++) {
    assert.ok(home.includes('href="#path-' + i + '"'))
    const page = await route('path-' + i)
    assert.match(page, /Start path/)
    pathModules.push(...Array.from(page.matchAll(/href="#module-(\d+)"/g), (match) => Number(match[1])))
  }
  assert.deepEqual(
    pathModules,
    Array.from({ length: 12 }, (_, i) => i + 1),
  )
  for (const number of pathModules) {
    const project = await route('project-' + number)
    assert.match(project, /Start with one small case.*?Walk through the answer/s)
    assert.match(project, /Download notebook/)
    assert.match(project, /Download CSV/)
    assert.match(project, /Your deliverables/)
  }
  saved.set('quiz-linear-regression', 'yes')
  saved.set('field-last', JSON.stringify('linear-regression'))
  assert.match(await route('home'), /href="#correlated-features"[^>]*>Continue learning/)
  assert.match(await route('path-2'), /href="#correlated-features"[^>]*>Continue path/)
  saved.set('quiz-correlated-features', 'yes')
  assert.match(await route('home'), /href="#logistic-regression"[^>]*>Continue learning/)
  saved.delete('field-last')
  assert.match(await route('path-2'), /href="#logistic-regression"[^>]*>Continue path/)
  saved.delete('quiz-linear-regression')
  saved.delete('quiz-correlated-features')
  const deepPage = await route('module-6')
  assert.match(deepPage, /href="#torch-neural-networks"/)
  const { training, trainingNotebook, trainingScript } = await import('../src/training.ts')
  for (const [slug, r] of Object.entries(training)) {
    for (let i = 0; i < 6; i++) {
      saved.set('field-build-step-' + slug, JSON.stringify(i))
      const html = (await route('torch-' + slug)).replaceAll('<!-- -->', '').replaceAll('&#x27;', "'")
      assert.ok(
        html.includes('Before running cell ' + (i + 1)),
        slug + ' ' + i + ' ' + html.match(/Before running cell.{0,28}/)?.[0],
      )
      assert.ok(html.includes('Recorded CPU run'), slug)
      assert.ok(html.includes('Check your reasoning'), slug)
      assert.ok(
        !/NaN|undefined|Infinity/.test(html.match(/<div class="trainFig">[\s\S]*?<\/svg>/)[0]),
        slug,
      )
      if (i === 0) {
        assert.ok(html.includes(encodeURIComponent(trainingNotebook(slug))), slug)
        assert.ok(html.includes(encodeURIComponent(trainingScript(slug))), slug)
      }
      if (i === 4) assert.ok(html.includes('Inspect epoch'))
      if (i === 5) assert.ok(html.includes(r.challenge.split('.')[0].slice(0, 10)))
    }
  }
  for (const d of deep) assert.ok(deepPage.includes('href="#' + d.id + '"'), d.id)
  const replayLessons = new Set([
    'framing',
    'python',
    'sql',
    'exploration',
    'forecast',
    'pipelines',
    'decisions',
    'causality',
    'gradient-boosting',
    'optimizers',
    'activations',
    'vectors',
    'hyperparameter-search',
    'attention',
    'attention-in-context',
    'contrastive',
    'recurrent',
    'lstm',
    'audio-convolution',
    'diffusion',
    'policy-gradient',
    'neighbor-scores',
    'recommender',
    'ranking',
    'retrieval',
    'evaluation',
    'alert-policy',
    'visual-normalization',
    'segmentation-training',
    'linear-regression',
    'logistic-regression',
    'regularization',
    'backpropagation',
  ])
  const { illustrated } = await server.ssrLoadModule('/src/illustrated.ts')
  const { Studio } = await server.ssrLoadModule('/src/sceneKit.ts')
  assert.deepEqual(
    new Set(Object.keys(illustrated).map((k) => (k === 'normalization' ? 'visual-' + k : k))),
    replayLessons,
  )
  // Exercise the same drawing functions as the live timelines, including boundary input values.
  for (const [key, draw] of Object.entries(illustrated)) {
    const spec = deep.find((d) => d.id === key)
    const inputs = spec
      ? [spec.range[0], spec.range[3], spec.range[1]]
      : key === 'normalization'
        ? [1, 7, 25]
        : [0]
    for (const n of inputs)
      for (let step = 0; step < 4; step++) {
        const frames = new Set()
        for (const progress of [0, 0.25, 0.5, 0.75, 1]) {
          const log = []
          const ctx = new Proxy(
            {
              createLinearGradient: () => ({ addColorStop() {} }),
              createRadialGradient: () => ({ addColorStop() {} }),
              measureText: (v) => ({ width: String(v).length * 13 }),
            },
            {
              get(target, k) {
                return k in target
                  ? target[k]
                  : (...args) => {
                      for (const a of args)
                        if (typeof a === 'number') assert.ok(Number.isFinite(a), key + ' ' + k)
                      if (k === 'fillText') {
                        const [value, x, y] = args
                        assert.doesNotMatch(value, /NaN|undefined|Infinity/, key)
                        assert.ok(x >= 0 && x <= 900 && y >= 0 && y <= 458, key + ' ' + value)
                      }
                      log.push([k, ...args])
                    }
              },
              set(target, k, v) {
                target[k] = v
                log.push([k, v])
                return true
              },
            },
          )
          const studio = new Studio(
            { ctx, time: 0, progress, tilt: 0.42, dark: false, compact: false, dt: 0 },
            step,
            n,
            [],
            0,
          )
          const tiles = []
          const board = studio.board.bind(studio)
          studio.board = (...args) => {
            const grid = board(...args)
            const tile = grid.tile
            grid.tile = (...params) => {
              tiles.push(params[3])
              return tile(...params)
            }
            return grid
          }
          draw(studio)
          if (progress === 1 && step === 3) {
            const labels = log.filter(([kind]) => kind === 'fillText').map(([, value]) => value)
            const expect = {
              sql: ['$30', '1 × $30'],
              python: ['$12', '$8', '?', '$12 + $8 = $20'],
              optimizers: ['0.684', '-0.1', '0.584'],
              backpropagation: ['2.6', '5.2', '0.72'],
              regularization: ['L1 = 1.5', 'L2 = 2.25'],
              'logistic-regression': ['70% cutoff', '62%', 'Orange'],
              decisions: ['Loss $100', 'Calls  −$300', 'Sales  +$200'],
              normalization: ['Mean = 8'],
              'segmentation-training': ['20 missed     30 shared     10 extra'],
            }[key]
            for (const label of expect ?? [])
              assert.ok(labels.includes(label), key + ' is missing ' + label)
            if (key === 'segmentation-training') {
              // Count classified pixels once, independent of lighting, side faces and legend swatches.
              const count = (color) => tiles.filter((c) => c === color).length
              assert.deepEqual(['#245fff', '#009f97', '#d77b25'].map(count), [20, 30, 10])
            }
          }
          frames.add(JSON.stringify(log))
        }
        if (n === (spec?.range[3] ?? (key === 'normalization' ? 7 : 0)))
          assert.ok(frames.size > 1, key + ' step ' + step + ' has no operation to replay')
      }
  }
  for (const slug of [...lessons.map((l) => l.id), ...visuals.map((v) => 'visual-' + v.id)]) {
    const markup = await route(slug)
    const parentModule = modules.findIndex((m) => m.ids.includes(slug))
    checkWalkthrough(markup, slug)
    if (slug.startsWith('visual-')) assert.equal(markup.match(/id="visual-check"/g)?.length, 1, slug)
    else {
      assert.match(markup, /class="practiceModel"/, slug)
      assert.match(markup, /id="challenge"/, slug)
      assert.ok(markup.indexOf('class="practiceModel"') < markup.indexOf('class="readQuiz"'), slug)
      assert.ok(markup.indexOf('class="nextLesson"') < markup.indexOf('class="moreStudy"'), slug)
    }
    if (parentModule >= 0) {
      assert.ok(
        markup.includes('class="chapterProject" href="#project-' + (parentModule + 1) + '"'),
        slug,
      )
    }
    if (slug !== 'transformers' && slug !== 'visual-normalization') assertInvestigation(markup, slug)
    assert.match(markup, /class="lessonOpening"/, slug)
    if (['convolution', 'visual-dilation', 'visual-depthwise'].includes(slug)) {
      assert.match(markup, /class="clipChoices"/)
      const related = markup.indexOf('class="clipChoices"')
      assert.match(markup, /id="related-examples"/, slug)
      assert.match(markup, /class="cinema"/, slug)
      assert.ok(
        markup.indexOf('id="decide"') < related && related < markup.indexOf('class="chapterLinks"'),
        slug,
      )
      assert.doesNotMatch(markup, /class="(framePause|scanPlay)"/, slug)
      if (slug === 'visual-dilation') assert.match(markup, /nine blue squares span 5 × 5 pixels/)
    }
    assert.doesNotMatch(markup, /class="(framePause|scanPlay)"|aria-label="Pause animation"/, slug)
    if (slug !== 'convolution' && slug !== 'transformers') {
      assert.match(markup, /class="frameLabels"/, slug)
      assert.match(markup, /aria-label="Step 4 · [^"]+"/, slug)
    }
    assert.match(markup, /class="chapterIdea">[^<]+</, slug)
    assert.ok(markup.indexOf('class="chapterIdea"') < markup.indexOf('class="workedSheet"'), slug)
    if (slug !== 'convolution' && slug !== 'transformers')
      assert.match(markup, /class="stepAdvance"/, slug)
    assert.match(markup, /class="spatialStage" data-flat="false"/, slug)
    if (replayLessons.has(slug)) {
      assert.match(markup, /aria-label="Animation position"/, slug)
      assert.match(markup, /Animation<\/button>/, slug)
      assert.match(markup, /Diagram<\/button>/, slug)
    }
    assert.match(markup, /data-orbit="true"/, slug)
    assert.match(markup, /class="studyShortcuts"/, slug)
    assert.match(markup, /aria-label="Zoom in"/, slug)
    assert.doesNotMatch(markup, /aria-label="Viewing angle"/, slug)
    assert.match(markup, /class="flatView" hidden/, slug)
    assert.match(markup, /class="experiment"/, slug)
    if (slug.startsWith('visual-')) {
      assert.match(markup, /class="practiceView visualPair"/, slug)
      const trial = markup.slice(
        markup.indexOf('class="experiment"'),
        markup.indexOf('id="visual-check"'),
      )
      assert.match(trial, /class="practiceModel".*?<canvas/s, slug)
    }
    if (slug === 'lstm') {
      assert.match(markup, /class="memoryPair"/)
      assert.match(markup, /Keep 95% each day/)
      assert.ok(markup.indexOf('class="memoryPair"') < markup.indexOf('class="livePlot"'))
      assert.doesNotMatch(markup, /Keep 0\.95 \(%\)/)
    }
    assert.match(markup, /class="codeStudy"/, slug)
    assert.match(markup, /class="transferTask"/, slug)
    assert.match(markup, /class="axPuzzle"/, slug)
    assert.match(markup, /id="derivation"/, slug)
    assert.ok(markup.indexOf('id="experiment"') < markup.indexOf('id="python"'), slug)
    assert.match(markup, /class="chapterPage"/, slug)
    assert.match(markup, /aria-label="Course chapters"/, slug)
    assert.match(markup, /aria-label="On this page"/, slug)
    assert.equal(markup.match(/<h1[ >]/g)?.length, 1, slug)
    assert.ok(markup.indexOf('class="chapterHead"') < markup.indexOf('class="workedSheet"'), slug)
    assert.ok(markup.indexOf('class="workedSheet"') < markup.indexOf('class="readQuiz"'), slug)
    assert.doesNotMatch(markup, /Make a prediction|class="guideTrail"/, slug)
    assert.match(markup, /Try the experiment/, slug)
  }
  saved.set('field-lesson-tab-diffusion', '0')
  saved.set('field-illustration-diffusion', '0.5')
  const restored = await route('diffusion')
  assert.match(restored, /Predicted noise/)
  assert.match(restored, /Goal reached/)
  for (const { id: slug } of lessons) {
    const html = render(h(VisualLesson, { slug, initialClip: -1, blocked: false, experiment() {} }))
    assert.match(html, /Try the experiment/, slug)
    assert.match(html, /class="cinema"/, slug)
    assert.match(html, /Read at your own pace/, slug)
    assert.match(html, /Make a prediction/, slug)
    assert.doesNotMatch(html, /class="sceneExplain"/, slug)
    const steps = render(h(VisualLesson, { slug, explaining: true, blocked: false, experiment() {} }))
    assert.match(steps, /class="sceneExplain(?: sceneFocus)?"/, slug)
    if (slug === 'convolution') assert.match(steps, /class="wingScanner"/)
    else assert.match(steps, /class="frameNav"/, slug)
    if (slug === 'autoencoders') assert.match(steps, /class="sensorFlow"/)
    if (['convolution', 'autoencoders', 'gradient-descent', 'neural-networks'].includes(slug)) {
      assert.match(steps, /class="spatialStage" data-flat="false"/, slug)
      assert.match(steps, /data-orbit="true"/, slug)
      assert.match(steps, /class="flatView" hidden/, slug)
    }
    assert.doesNotMatch(steps, /class="sceneTransport"/, slug)
    assert.match(steps, /Next step/, slug)
    assert.match(steps, /data-paused="true"/, slug)
    assert.doesNotMatch(steps, /Make a prediction|NaN|undefined|Infinity/, slug)
    assert.match(html, /<svg|<canvas/, slug)
    assert.doesNotMatch(html, /NaN|undefined|Infinity/, slug)
  }
  for (const [initialClip, v] of visuals.entries()) {
    const html = render(h(VisualLesson, { slug: v.link, initialClip, blocked: false, experiment() {} }))
    assert.ok(html.includes(v.title) && html.includes(v.paper))
  }
  const prediction = (slug) =>
    render(h(VisualLesson, { slug, blocked: false, experiment() {} })).split('class="choiceDeck"')[0]
  assert.doesNotMatch(prediction('optimizers'), /0\.584/)
  assert.doesNotMatch(prediction('neural-networks'), /75%/)
  assert.doesNotMatch(prediction('regularization'), /2\.25/)
  for (const [slug, data] of Object.entries(examples)) {
    for (let s = 0; s < 4; s++) {
      const fig = render(h(ExampleFigure, { slug, data, s }))
      assert.match(fig, /role="img"/)
      assert.doesNotMatch(fig, /NaN|undefined|Infinity/, slug)
    }
  }
  for (const d of deep) {
    const id = lessons.findIndex((l) => l.id === d.id)
    for (let tab = 0; tab < 4; tab++) {
      const html = render(
        h(
          Course.Provider,
          { value: { id, tab, paused: false, preview: { current: false } } },
          h(DeepLab),
        ),
      )
      assert.doesNotMatch(html, /NaN|undefined|Infinity/, d.id)
      assert.ok(
        html.includes([d.control, 'Next step', 'Inside the math', 'class="answers"'][tab]),
        d.id + ' tab ' + tab,
      )
    }
  }
})
