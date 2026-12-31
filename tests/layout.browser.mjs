import test, { before, after } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'

let browser, server, origin
before(async () => {
  // Headless Chromium normally hides the very scrollbar these tests exercise.
  browser = await chromium.launch({
    channel: existsSync(chromium.executablePath()) ? 'chromium' : 'chrome',
    ignoreDefaultArgs: ['--hide-scrollbars'],
  })
  server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
  origin = server.resolvedUrls.local[0]
})
after(async () => {
  // The network interruption tests can leave speculative connections open.
  server?.httpServer.closeAllConnections()
  await browser?.close()
  await server?.close()
})

async function position(page, selector) {
  return page.locator(selector).evaluate((el) => {
    const { x, y, width, height } = el.getBoundingClientRect()
    return { x, y, width, height, scrollY }
  })
}

// Sample after paint as well as after the event. Scroll anchoring and focus can
// move a control a frame later, even when the React update looks stable.
async function pressInPlace(page, selector, touch) {
  const control = page.locator(selector)
  await control.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const before = await position(page, selector)
  if (touch) await control.tap()
  else await control.click()
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  )
  const after = await position(page, selector)
  assert.deepEqual(after, before, selector + ' moved at ' + page.url())
}

test('All NumPy figures respond and preserve their row and column layout',async t=>{
  const {numpyTopics}=await import('../src/numpyPathInfo.ts')
  const page=await browser.newPage({reducedMotion:'reduce'})
  t.after(()=>page.close())
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto(origin+'#path-numpy')
  for (const width of [1366,360]){
    await page.setViewportSize({width,height:840})
    if(width===360){
      await page.evaluate(()=>localStorage.setItem('journal-theme','dark'))
      await page.reload()
    }
    for(const [id,title] of numpyTopics){
      await page.goto(origin+'#path-numpy/'+id)
      await page.locator('.npArticle h1').filter({hasText:title}).waitFor()
      const figure=page.locator('.npFigure')
      await figure.locator('button,input').first().waitFor()
      const button=figure.locator('button').last()
      if(await button.count())await button.click()
      else await figure.locator('input').press('End')
      assert.ok(await figure.locator('figcaption').innerText())
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id)
      assert.ok(await figure.evaluate(el=>el.scrollWidth<=el.clientWidth),id)
      if(id==='matrices'){
        const cells=figure.locator('button[aria-pressed=true] b')
        const [a,b,c,d]=await cells.evaluateAll(els=>els.map(e=>e.getBoundingClientRect().toJSON()))
        assert.ok(a.y===b.y && b.x>a.x,'The selected input is horizontal')
        assert.ok(Math.abs(c.x+c.width/2-d.x-d.width/2)<1 && d.y>c.y,'The selected weights are vertical')
      }
      if(id==='loss'){
        const centers=await figure.locator('.nfRows').evaluate(el=>Array.from(el.children,row=>
          Array.from(row.children,cell=>{const box=cell.getBoundingClientRect();return box.x+box.width/2})))
        for(const row of centers.slice(1))row.forEach((x,i)=>assert.ok(Math.abs(x-centers[0][i])<1))
      }
      if(id==='train')assert.match(await figure.innerText(),/0.00003372/)
      if(id==='epochs')assert.ok(await page.getByLabel('Python exercise').evaluate(box=>box.scrollTop>0),'Start near the blank below the supplied code')
      if(id==='digit-gradients'){
        await page.getByText('Why does the slope equal P − Y?').click()
        assert.match(await page.locator('.npHelp').first().innerText(),/slope of log/)
      }
    }
  }
  assert.deepEqual(errors,[])
})

test('NumPy path saves progress and checks editable programs locally on a phone', async (t) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true, hasTouch: true, reducedMotion: 'reduce',
  })
  t.after(() => page.close())
  const wheels = []
  page.on('response', r => { if (r.url().includes('.whl')) wheels.push([r.url(),r.status()]) })
  await page.goto(origin+'#path-numpy')
  await page.locator('.npHero').waitFor()
  assert.equal(await page.locator('.npOutline a').count(),35)
  await page.getByRole('button',{name:'Switches',exact:true}).click()
  await page.getByRole('button',{name:'Switch B'}).click()
  assert.equal(await page.locator('.npDrawing [role=status]').getAttribute('aria-label'),'Lamp off')
  await page.locator('.npHero .npPrimary').click()
  const code = page.getByLabel('Python exercise')
  const run = page.getByRole('button',{name:'Run & check'})
  await code.fill('print(3 * 2 - 4)')
  await run.click()
  await page.locator('.npSuccess').waitFor({timeout:60000})
  await page.locator('.npLinks .npPrimary').click()
  await page.locator('.npArticle h1').filter({hasText:'Fractions'}).waitFor()
  assert.equal(wheels.length,0)
  await page.goto(origin+'#path-numpy/weights')
  await page.locator('.npArticle h1').filter({hasText:'Weighted'}).waitFor()
  const solution = (await code.inputValue()).replace('...', 'x @ w + bias')
  await code.fill(solution)
  await page.reload()
  assert.equal(await code.inputValue(),solution)
  await run.click()
  await page.locator('.npSuccess').waitFor({timeout:60000})
  assert.ok(wheels.some(([url, status])=>url.startsWith(origin+'python-runtime/numpy-') && status===200))
  assert.equal(await page.locator('.npProgress span').textContent(),'2 of 35 complete')
  await page.goto(origin+'#path-numpy/project')
  await page.locator('.npArticle h1').filter({hasText:'Build a new'}).waitFor()
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390)
})

test('NumPy handwriting pad uses the network trained in the final lesson and keeps it after reload',async t=>{
 const {numpyLessons}=await import('../src/numpyLessons.ts')
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 t.after(()=>page.close())
 await page.goto(origin+'#path-numpy/recognizer')
 const pad=page.locator('.digitPad')
 await pad.getByText('Example model').waitFor()
 await pad.locator('.padOutput strong').filter({hasText:'7'}).waitFor()
 await pad.locator('.padChoices button').nth(2).click()
 assert.match(await pad.locator('figcaption').innerText(),/Digit 2 scores .* before softmax/)
 const source=page.getByLabel('Python exercise')
 const run=page.getByRole('button',{name:'Run & check'})
 const project=numpyLessons.at(-1)
 await page.locator('.npHelp > summary').click()
 assert.equal(await page.getByLabel('Project step').inputValue(),'0')
 await page.getByLabel('Project step').selectOption('5')
 await page.getByText('Compare just this step').click()
 const hint=await page.locator('.npHelp pre').innerText()
 assert.match(hint,/def backward/)
 assert.doesNotMatch(hint,/def train/)
 const body=project.solution.split('def initialize(')[1].split('\n\n')[0].split('\n').slice(1).join('\n')
 await source.fill(project.starter.replace('    ...',body))
 await run.click()
 await page.locator('.npContinue').waitFor({timeout:120000})
 assert.equal(await page.locator('.npProgress span').innerText(),'0 of 35 complete')
 await source.fill(project.solution)
 await run.click()
 await page.locator('.npSuccess,.npError').waitFor({timeout:125000})
 assert.match(await page.locator('.npArticle [role=status]').innerText(),/89.0/)
 await page.getByRole('button',{name:'Draw with your model'}).click()
 await pad.getByText('Your trained model').waitFor()
 await pad.getByRole('button',{name:'Clear'}).click()
 const board=pad.locator('.padBoard canvas:last-child')
 const box=await board.boundingBox()
 await page.mouse.move(box.x+box.width*0.55,box.y+box.height*0.14)
 await page.mouse.down()
 await page.mouse.move(box.x+box.width*0.45,box.y+box.height*0.9,{steps:12})
 await page.mouse.up()
 assert.match(await pad.locator('.padOutput strong').textContent(),/^[0-9]$/)
 assert.equal(await pad.locator('.padHidden i').count(),32)
 assert.equal(await pad.locator('.padChoices button').count(),10)
 await page.reload()
 await page.locator('.digitPad .trained').waitFor()
 assert.equal(await page.locator('.npProgress span').innerText(),'1 of 35 complete')
 await page.getByRole('button',{name:/Rebuild from memory/}).click()
 const bare=await source.inputValue()
 assert.ok(bare.includes('images = raw'))
 assert.doesNotMatch(bare,/def |X_train/)
 await source.fill(bare+'\ndef example(x):')
 await source.press('End')
 await source.press('Enter')
 assert.ok((await source.inputValue()).endsWith('\n    '))
 await source.fill(project.solution.split('def initialize(')[0])
 await run.click()
 await page.locator('.npResult').filter({hasText:'Next, write initialize'}).waitFor({timeout:60000})
 await page.reload()
 await page.getByRole('button',{name:'Return to guided draft'}).click()
 assert.equal(await source.inputValue(),project.solution)
 await page.getByRole('button',{name:/Rebuild from memory/}).click()
 assert.equal(await source.inputValue(),project.solution.split('def initialize(')[0])
 await source.fill(project.solution)
 await run.click()
 await page.locator('.npSuccess').filter({hasText:'Independent build complete'}).waitFor({timeout:125000})
 assert.equal(await page.locator('.npProgress span').innerText(),'1 of 35 complete')
})

test('Build a network from the switch diagram through hand calculations and runnable Python', async (t) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  t.after(() => page.close())
  await page.goto(origin + '#network-from-scratch')
  const lab = page.locator('#walkthrough')
  await lab.waitFor()
  await page.evaluate(() => document.fonts.ready)
  for (let i = 0; i < 7; i++) await pressInPlace(page, '#walkthrough .guideNext', true)
  assert.match(await lab.innerText(), /All four pairs/)
  await lab.locator('.guideNext').tap()
  await page.locator('#recap:focus').waitFor()
  const recall = page.locator('#recall')
  for (const answer of ['0', 'Up toward 1', 'No, one can get worse']) {
    await recall.getByRole('button', { name: answer, exact: true }).tap()
    assert.match(await recall.getByRole('status').innerText(), /Correct/)
    await recall.locator('.recallActions button').first().tap()
  }
  await page.locator('#math:focus').waitFor()
  await page.locator('.switchMap button').tap()
  assert.match(await page.locator('.switchMap figcaption').innerText(), /second line isolates 01/)
  const math = page.locator('#worked')
  const input = math.locator('input')
  await input.fill('999')
  await input.press('Enter')
  assert.match(await math.getByRole('status').innerText(), /Try again/)
  for (const value of ['1', '0.5', '0.125', '-0.25', '0.53125']) {
    await input.fill(value)
    await input.press('Enter')
    assert.match(await math.getByRole('status').innerText(), /Correct/)
    await math.locator('.scratchActions button').last().tap()
  }
  await page.locator('#code-walk:focus').waitFor()
  await page.locator('.cwLines button').last().tap()
  await page.locator('.walkDone button').tap()
  await page.locator('#code:focus').waitFor()
  const neuron = page.locator('#code textarea')
  const start = await neuron.inputValue()
  assert.ok(start.includes('total = 0'))
  await neuron.fill(start.replace('total = 0', 'total = x[0]*w[0] + x[1]*w[1] + bias'))
  await page.locator('#code .runCode').tap()
  await page
    .locator('#code .codeResult')
    .filter({ hasText: 'All four checks passed.' })
    .waitFor({ timeout: 35000 })
  const full = page.locator('#train-network')
  await full.locator('.runCode').tap()
  await full.locator('.codeResult').filter({ hasText: 'Correct 4 of 4' }).waitFor({ timeout: 35000 })
  assert.match(await full.locator('.codeResult').innerText(), /Step 50 mean loss 0.00003372/)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
})

for (const width of [390, 1440]) {
  test(`Chapter ending keeps the check, resources and next chapter distinct at ${width}px`, async (t) => {
    const touch = width === 390
    const page = await browser.newPage({
      viewport: { width, height: 844 },
      isMobile: touch,
      hasTouch: touch,
      reducedMotion: 'reduce',
    })
    t.after(() => page.close())
    await page.goto(origin + '#transformers')
    await page.waitForSelector('.chapterResources')
    await page.evaluate(() => document.fonts.ready)
    const check = '#progress > summary'
    const action = page.locator(check + ' .checkAction')
    assert.equal(await action.innerText(), 'Answer')
    await pressInPlace(page, check, touch)
    assert.equal(await action.innerText(), 'Close')
    assert.ok(await page.locator('#progress .readQuiz button').first().isVisible())
    await page.locator(check).press('Enter')
    assert.equal(await action.innerText(), 'Answer')
    const options = await position(page, '.studyOptions')
    const links = await position(page, '.studyLinks')
    if (touch) assert.ok(links.y >= options.y + options.height)
    else assert.ok(links.x >= options.x + options.width && links.y === options.y)
    assert.equal(await page.locator('.studyLinks a[href="#transformers"]').count(), 0)
    assert.ok(await page.locator('.studyLinks a[href="#visual-normalization"]').isVisible())
    assert.match(await page.locator('.chapterLinks a:last-child').innerText(), /Next chapter 7\.4/)
    await pressInPlace(page, '.chapterExtensions > summary', touch)
    assert.ok(await page.locator('.chapterExtensions .furtherPractice').isVisible())
    assert.equal(
      (await position(page, '.studyOptions')).width,
      (await position(page, '.chapterResources')).width,
    )
  })

  test(`Chapter navigation opens nested sections and follows the reader at ${width}px`, async (t) => {
    const touch = width === 390
    const page = await browser.newPage({
      viewport: { width, height: 844 },
      isMobile: touch,
      hasTouch: touch,
      reducedMotion: 'reduce',
    })
    t.after(() => page.close())
    const press = (selector) => (touch ? page.tap(selector) : page.click(selector))
    await page.goto(origin + '#activations')
    await page.waitForSelector('#decide')
    await page.evaluate(() => document.fonts.ready)
    const menu = '.mobileSections [aria-haspopup="dialog"]'
    const bar = page.locator(touch ? '.sectionStrip' : '.chapterSections')
    assert.ok(await bar.isVisible())
    assert.ok(await bar.locator('[data-section="recap"]').isVisible())
    assert.equal(await page.locator(menu).count(), touch ? 1 : 0)
    const toolbar = await bar.boundingBox()
    const visit = async (id) => {
      if (touch) await press(menu)
      const link = '[data-jump="' + id + '"]'
      const label = await page.locator(link).innerText()
      await press(link)
      await page.waitForFunction(
        ({ id, label, touch }) => {
          const element = document.getElementById(id)
          const location =
            document.querySelector(
              '.chapterNavigator :is(.sectionStrip,.chapterSections) [aria-current]',
            )?.textContent === label
          return (
            location &&
            element.contains(document.activeElement) &&
            element.getBoundingClientRect().top >= (touch ? 54 : 75) &&
            element.getBoundingClientRect().top < innerHeight
          )
        },
        { id, label, touch },
        { timeout: 3500 },
      )
    }
    await visit('code-walk')
    if (touch) {
      await press('.sectionStrip [data-section="decide"]')
      await page.waitForSelector('#decide:focus')
      await press('.sectionStrip [data-section="code-walk"]')
      await page.waitForSelector('#code-walk:focus')
      await press(menu)
      await page.waitForSelector('.chapterNavigator dialog')
      await page.keyboard.press('Escape')
      await page.waitForSelector('.chapterNavigator dialog', { state: 'detached' })
    }
    await visit('math')
    assert.equal(await page.locator('details.advancedPath[open] #math[open]').count(), 1)
    await visit('puzzle')
    const pinned = await bar.boundingBox()
    assert.equal(pinned.width, toolbar.width)
    assert.equal(pinned.height, toolbar.height)
    assert.ok(pinned.y >= 0 && pinned.y <= (touch ? 2 : 32))
    if (touch) await press(menu)
    assert.equal(
      await page.locator('.chapterSections [aria-current]').getAttribute('data-jump'),
      'puzzle',
    )
    if (touch) {
      await page.keyboard.press('Escape')
      await page.waitForSelector('.chapterNavigator dialog', { state: 'detached' })
    }
    await press('[data-section="top"]')
    await page.waitForFunction(() => scrollY === 0)
  })

  test(`Continue restores the last activity and identifies unfinished chapter work at ${width}px`, async (t) => {
    const touch = width === 390
    const page = await browser.newPage({
      viewport: { width, height: 844 },
      isMobile: touch,
      hasTouch: touch,
      reducedMotion: 'reduce',
    })
    t.after(() => page.close())
    page.setDefaultTimeout(9500)
    const route = (hash) => page.goto(origin + '#' + hash)
    const jump = (id) => page.locator('.chapterNavigator [data-section="' + id + '"]').click()
    const resume = page.locator('.showActions .axButton')
    const assertRestored = async (selector) => {
      await page.waitForSelector(selector)
      await page.evaluate(() => document.fonts.ready)
      const { y } = await position(page, selector)
      assert.ok(y >= 45 && y < 470, selector + ' was at ' + y)
    }
    await route('gradient-descent')
    await jump('code-walk')
    await page.locator('.cwSettings button:last-child').click()
    await page.locator('.cwNext').click()
    await route('home')
    await resume.waitFor()
    assert.equal(await resume.getAttribute('href'), '#gradient-descent/code-walk')
    await resume.click()
    await assertRestored('#code-walk:focus')
    assert.equal(await page.locator('.cwSettings button[aria-pressed=true]').innerText(), '1.1')
    assert.equal(
      await page.locator('.cwLines [aria-pressed=true]').getAttribute('aria-label'),
      'Line 2, rate = 1.1',
    )
    await jump('math')
    await route('path-1')
    const path = page.locator('.mapGo a')
    await path.waitFor()
    assert.equal(await path.getAttribute('href'), '#gradient-descent/math')
    await path.click()
    await assertRestored('.advancedPath[open] #math[open] > summary:focus')
    await jump('progress')
    await page.locator('#progress .readQuiz button').first().click()
    await route('home')
    await resume.waitFor()
    assert.equal(await resume.getAttribute('href'), '#gradient-descent/diagnose')
    assert.match(await page.locator('.showLast').innerText(), /Review the case/)
    await resume.click()
    await assertRestored('#diagnose:focus')
    await jump('top')
    await page.locator('.courseProgress').click()
    const recent = page.locator('.shelfRows a[href="#gradient-descent/diagnose"]')
    assert.match(await recent.innerText(), /Review the case/)
    await recent.click()
    await assertRestored('#diagnose:focus')
    await page.keyboard.press('Control+k')
    await page.locator('.courseSearch input').fill('2.5')
    assert.equal(await page.locator('.searchList a').count(), 1)
    assert.match(await page.locator('.searchList a').innerText(), /Gradient descent/i)
    await page.keyboard.press('Escape')
    await route('transformers/recap')
    await assertRestored('#recap:focus')
    await route('transformers')
    await page.waitForFunction(() => scrollY === 0)
    assert.equal(
      await page.locator('.chapterNavigator [aria-current]').getAttribute('data-section'),
      'top',
    )
  })

  test(`Python walkthrough steps, runs and switches inputs in place at ${width}px`, async (t) => {
    const touch = width === 390
    const page = await browser.newPage({
      viewport: { width, height: 844 },
      isMobile: touch,
      hasTouch: touch,
      reducedMotion: 'reduce',
    })
    t.after(() => page.close())
    const press = (selector) => pressInPlace(page, selector, touch)
    await page.goto(origin + '#gradient-descent')
    await page.locator('.chapterNavigator [data-section="code-walk"]').click()
    await page.evaluate(() => document.fonts.ready)
    const value = page.locator('.cwValue')
    const output = page.locator('.cwOutput')
    const line = '.cwLines button:nth-child(5)'
    await press(line)
    assert.equal(await value.innerText(), 'w = -1.2')
    await press('.cwSettings button:last-child')
    assert.equal(await value.innerText(), 'w = -2.4')
    const link = await page.locator('.cwToolbar a').getAttribute('href')
    const code = await page.locator('.cwLines code').allTextContents()
    assert.equal(decodeURIComponent(link.slice(link.indexOf(',') + 1)), code.join('\n') + '\n')
    assert.equal(code[1], 'rate = 1.1')

    // A failed download must not grow the walkthrough or shift the next section.
    const walkHeight = () =>
      page.locator('.codeWalk').evaluate((el) => el.getBoundingClientRect().height)
    const readyHeight = await walkHeight()
    await page.locator('.cwPrediction input').fill('5.760')
    await page.route('**/chapter-python.js', (route) => route.abort(), { times: 1 })
    await press('.cwRun')
    await output.filter({ hasText: 'Retry' }).waitFor()
    assert.equal(await walkHeight(), readyHeight)
    assert.equal(await value.innerText(), 'w = -2.4')
    const resume = await pauseRequest(page, '**/chapter-python.js')
    await press('.cwRun')
    assert.match(await output.innerText(), /Running/)
    await press('.cwRun')
    assert.match(await output.innerText(), /Stopped/)
    resume()
    await press('.cwRun')
    const running = await position(page, '.cwRun')
    await output.filter({ hasText: '5.76' }).waitFor({ timeout: 35000 })
    assert.match(await page.locator('.cwPrediction').innerText(), /Matched the Python output/)
    assert.deepEqual(await position(page, '.cwRun'), running)
    assert.equal(await value.innerText(), 'loss = 5.76')
    assert.match(await output.innerText(), /You guessed 5.760/)
    await page.locator('.cwPrediction input').fill('6')
    assert.match(await output.innerText(), /5\.76/)
    assert.match(await page.locator('.cwPrediction').innerText(), /Different result/)
    assert.match(await page.locator('.cwNote').innerText(), /climbed higher/)
    await press('.cwNext')
    assert.equal(await value.innerText(), 'w = 2')
    await press('.cwNext')
    await press('.cwControls button:first-of-type')
    assert.equal(await value.innerText(), 'w = 2')
    await press('.cwSettings button:first-child')
    assert.doesNotMatch(await output.innerText(), /5\.76/)
    assert.equal(await page.locator('.cwPrediction input').inputValue(), '')
    await page.locator('.cwPrediction input').fill('2.0')
    await press('.cwRun')
    await output.filter({ hasText: '0.00' }).waitFor({ timeout: 35000 })
    assert.match(await page.locator('.cwPrediction').innerText(), /Different result/)
    assert.equal(await value.innerText(), 'loss = 0.00')
    await page.locator('.cwLines button[aria-pressed=true]').press('ArrowUp')
    assert.equal(await value.innerText(), 'w = 0')
    assert.equal(await page.locator(line + ':focus').count(), 1)
    await page.keyboard.press('Home')
    assert.equal(await value.innerText(), 'w = 2')
    await page.keyboard.press('End')
    assert.equal(await value.innerText(), 'loss = 0.00')
  })

  test(`Visuals, workshops and labs stay in place with ${width === 390 ? 'touch' : 'mouse'} input`, async (t) => {
    const touch = width === 390
    const page = await browser.newPage({
      viewport: { width, height: 844 },
      isMobile: touch,
      hasTouch: touch,
      reducedMotion: 'reduce',
    })
    t.after(() => page.close())
    const press = (selector) => pressInPlace(page, selector, touch)
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(origin + '#research')
    await page.waitForSelector('.researchPreview')
    await page.evaluate(() => document.fonts.ready)
    for (let i = 0; i < 4; i++) await press('[aria-label="Next experiment"]')

    await page.goto(origin + '#visual-dilation')
    await page.waitForSelector('.frameLabels', { state: 'attached' })
    await page.locator('.frameLabels').evaluate((el) => {
      for (let p = el.parentElement; p; p = p.parentElement) if (p.matches('details')) p.open = true
    })
    await press('.cinema .viewSettings')
    const view = '.cinema .spatialTools [aria-label="Diagram view"]'
    await press(view + ' button:last-child')
    assert.equal(await page.locator('.cinema .flatView').isVisible(), true)
    await press(view + ' button:first-child')
    assert.equal(await page.locator('.cinema .flatView').isVisible(), false)
    await press('.cinema .viewSettings')
    await press('.frameMath summary')
    for (let i = 1; i <= 3; i++) await press('.cinema .stepAdvance')
    assert.equal(
      await page.locator('.frameLabels button:last-child').getAttribute('aria-current'),
      'step',
    )

    await page.goto(origin + '#torch-neural-networks')
    await page.waitForSelector('.trainSteps')
    // Test both copy outcomes without changing the system clipboard.
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async () => {} },
        configurable: true,
      })
    })
    await press('.cellCode button')
    assert.equal(await page.locator('.cellCode button').innerText(), 'Copied')
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
    await press('.cellCode button')
    assert.match(await page.locator('.cellCode button').innerText(), /Ctrl\+C/)
    for (let i = 1; i <= 5; i++) await press('.trainNavigation .primary')
    assert.equal(
      await page.locator('.trainSteps button:last-child').getAttribute('aria-current'),
      'step',
    )
    await press('.trainNavigation .link')

    await page.goto(origin + '#optimizers')
    await page.waitForSelector('.readingActions', { state: 'attached' })
    await page
      .locator('.readingActions button')
      .first()
      .evaluate((el) => el.click())
    await page.waitForSelector('.work')
    await press('.pinStrip button')
    await press('.pinStrip button')
    await press('.studyTools button:last-child')
    await press('.studyTools button:last-child')
    const expand = '.figure-head button'
    await page.locator(expand).evaluate((el) => el.scrollIntoView({ block: 'center' }))
    const initial = await position(page, expand)
    if (touch) await page.tap(expand)
    else await page.click(expand)
    await page.waitForSelector('dialog.large[open]')
    await page.keyboard.press('Escape')
    await page.waitForSelector('dialog', { state: 'detached' })
    assert.deepEqual(await position(page, expand), initial)
    await press('.lessonModes button:nth-child(2)')
    await press('.panel .bottom .primary')
    await press('.panel .bottom .square')
    assert.deepEqual(errors, [])
  })
}

test('A slow Python download does not consume the code execution limit on mobile', async (t) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  t.after(() => page.close())
  await page.clock.install()
  await page.goto(origin + '#activations')
  await page.locator('.chapterNavigator [data-section="code-walk"]').click()
  const resume = await pauseRequest(page, '**/chapter-python.js')
  const starting = page.waitForRequest('**/chapter-python.js')
  await page.tap('.cwRun')
  await starting
  const output = page.locator('.cwOutput')
  const running = await position(page, '.cwRun')
  try {
    await page.clock.fastForward(32000)
    assert.match(await output.innerText(), /Running/)
  } finally {
    resume()
  }
  await output.filter({ hasText: 'True' }).waitFor()
  assert.deepEqual(await position(page, '.cwRun'), running)
})

async function pauseRequest(page, pattern) {
  const { promise, resolve } = Promise.withResolvers()
  await page.route(pattern, async (route) => {
    await promise
    await route.continue()
  })
  return resolve
}

for (const width of [390, 1440]) {
  test(`Loading the butterfly leaves an open convolution check in place at ${width}px`, async (t) => {
    const page = await browser.newPage({
      viewport: { width, height: 844 },
      isMobile: width === 390,
      hasTouch: width === 390,
      reducedMotion: 'reduce',
    })
    t.after(() => page.close())
    const resume = await pauseRequest(page, '**/monarch.png')
    try {
      await page.goto(origin + '#convolution', { waitUntil: 'domcontentloaded' })
      await page.waitForSelector('.wingScanner[aria-busy=true]')
      await page.evaluate(() => document.fonts.ready)
      await page.locator('.scanInspect > summary').click()
      await page.locator('#progress > summary').click()
      const button = '#progress .readQuiz button:first-child'
      await page
        .locator(button)
        .evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }))
      const before = await position(page, button)
      resume()
      await page.waitForSelector('.wingScanner[aria-busy=false]')
      assert.deepEqual(await position(page, button), before)
      await pressInPlace(page, button, width === 390)
    } finally {
      resume()
    }
  })
  test(`Controls stay in place at ${width}px`, async (t) => {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: 'reduce',
    })
    t.after(() => page.close())
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(origin)
    await page.waitForSelector('.showScience')
    await page.evaluate(() => document.fonts.ready)
    const logo = await position(page, '.wordmark')
    const search = await position(page, '.quickfind')
    await page.click('.quickfind')
    assert.deepEqual(await position(page, '.wordmark'), logo)
    const field = await position(page, '.courseSearch input')
    await page.fill('.courseSearch input', 'no-results-expected')
    assert.deepEqual(await position(page, '.courseSearch input'), field)
    await page.click('dialog [aria-label="Close"]')
    assert.equal(await page.evaluate(() => document.activeElement.matches('.quickfind')), true)
    await page.click('.courseProgress')
    const tabs = await position(page, '.shelfTabs')
    for (const label of ['Progress', 'Saved', 'Review', 'Recent']) {
      await page.locator('.shelfTabs').getByText(label).click()
      assert.deepEqual(await position(page, '.shelfTabs'), tabs)
    }
    await page.keyboard.press('Escape')
    await page.waitForSelector('dialog', { state: 'detached' })
    const course = await position(page, '.startSeries')
    const camera = await position(page, '.showArt .cameraStrip')
    const example = page.locator('.showSwitch')
    const release = await pauseRequest(page, '**/IntroFigure-*.js')
    await example.getByText('Prediction').click()
    await page.waitForSelector('.skeleton-figure')
    assert.deepEqual(await position(page, '.startSeries'), course)
    release()
    await page.waitForSelector('.showArt .plotControls')
    for (const label of ['Prediction', 'Training', 'Edges']) {
      await example.getByText(label).click()
      assert.deepEqual(await position(page, '.startSeries'), course)
      assert.deepEqual(await position(page, '.showArt .cameraStrip'), camera)
    }
    await page.goto(origin + '#curriculum')
    await page.waitForSelector('.courseMap')
    assert.deepEqual(await position(page, '.wordmark'), logo)
    await page.goto(origin + '#gradient-descent')
    await page.waitForSelector('.guideTabs')
    const walkthrough = page.locator('#walkthrough')
    const figure = await walkthrough.locator('.guideFrame').boundingBox()
    const notes = await walkthrough.locator('.guideDetail').boundingBox()
    if (width === 390) assert.ok(notes.y >= figure.y + figure.height - 1)
    else assert.ok(notes.x >= figure.x + figure.width - 1)
    const sceneCamera = walkthrough.locator('.sceneCamera')
    const zoom = sceneCamera.getByRole('button', { name: 'Zoom in' })
    assert.equal(await zoom.isVisible(), false)
    await sceneCamera.locator('summary').click()
    await zoom.click()
    assert.equal(await sceneCamera.locator('.zoomReadout').innerText(), '125%')
    await sceneCamera.getByRole('button', { name: 'Reset camera' }).click()
    await sceneCamera.locator('summary').click()
    const badge = await page.locator('.guideTabs button span').first().boundingBox()
    assert.ok(badge.width >= 20 && badge.width === badge.height, 'step number stays circular')
    assert.deepEqual(await position(page, '.quickfind'), search)
    const next = '.guideNav button:last-child'
    await page.locator(next).evaluate((el) => el.scrollIntoView({ block: 'center' }))
    const button = await position(page, next)
    for (let i = 1; i <= 3; i++) {
      await page.click(next)
      assert.equal(await page.locator('.guideTabs button').nth(i).getAttribute('aria-pressed'), 'true')
      assert.deepEqual(await position(page, next), button)
    }
    await page.click('.guideNav button:first-child')
    assert.deepEqual(await position(page, next), button)
    assert.deepEqual(errors, [])
  })
}

test('Walkthrough keyboard navigation, input reset and answer feedback stay local', async (t) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  t.after(() => page.close())
  await page.goto(origin + '#transformers')
  const guess = page.locator('.firstGuess')
  await guess.locator('summary').waitFor()
  assert.equal(await guess.locator('button').first().isVisible(), false)
  await guess.locator('summary').click()
  await guess.getByRole('button', { name: 'Warm' }).click()
  assert.equal(await guess.locator('[data-wrong=true] .answerMark svg').count(), 1)
  await guess.getByRole('button', { name: 'Cold' }).click()
  assert.equal(await guess.locator('[data-wrong=true]').count(), 0)
  assert.match(await guess.getByRole('status').innerText(), /right/)
  const tabs = page.locator('.guideTabs button')
  const active = () => page.locator('.guideTabs [aria-pressed=true]').getAttribute('aria-label')
  const next = page.locator('.guideNext')
  const back = page.locator('.guideBack').first()
  const reset = page.locator('.guideReset')
  assert.ok(await back.isDisabled())
  await tabs.first().press('ArrowRight')
  assert.equal(await active(), 'Mask')
  await page.keyboard.press('End')
  assert.equal(await active(), 'Result')
  await page.keyboard.press('Home')
  assert.equal(await active(), 'Situation')
  await page.locator('.storySentence').getByText('snowstorm').click()
  await next.click()
  assert.ok(await reset.isEnabled())
  await reset.click()
  assert.equal(await active(), 'Mask')
  assert.equal(await page.locator('.storySentence [aria-pressed=true]').innerText(), 'fire')
  assert.ok(await reset.isDisabled())
  await back.click()
  assert.equal(await active(), 'Situation')
  await page.goto(origin + '#convolution')
  const film = page.locator('#walkthrough .frameLabels')
  await film.locator('button').first().press('End')
  await film.locator('button:last-child[aria-current=step]').waitFor()
  await page.locator('#walkthrough .guideNext').click()
  await page.waitForSelector('#recap:focus')
})

test('Word swaps update the explanation, the result and the practice example', async (t) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  t.after(() => page.close())
  const tab = (name) => page.locator('.guideTabs').getByRole('button', { name, exact: true }).click()
  const word = (name) =>
    page.locator('.storySentence').getByRole('button', { name, exact: true }).click()
  const note = () => page.locator('.guideNote:not([inert]) p').innerText()
  await page.goto(origin + '#attention-in-context')
  await tab('Compete')
  assert.match(await note(), /ice 88%/)
  await word('shattered')
  assert.match(await note(), /ice 12%/)
  await tab('Result')
  assert.match(await note(), /shattered.*12%/)
  await word('melted')
  assert.match(await note(), /melted.*88%/)
  await page.goto(origin + '#transformers')
  await page.waitForSelector('[data-lesson="transformers"] #walkthrough')
  await tab('Heads')
  assert.match(await note(), /31.7%.*“fire”/)
  await word('snowstorm')
  assert.match(await note(), /31.7%.*“snowstorm”/)
  await tab('Result')
  assert.match(await note(), /cold 59.9%/)
  await page.locator('.guideNav button:last-child').click()
  await page.waitForSelector('#recap:focus')
  await page.locator('.storyTransfer summary').click()
  assert.match(await page.locator('.storyTransfer details p').innerText(), /sour or sweet/)
  await page.locator('.storyPath button').nth(1).click()
  await page.waitForSelector('#walkthrough:focus')
  assert.equal(await page.locator('.guideTabs [aria-pressed=true]').getAttribute('aria-label'), 'Heads')
  await page.locator('#worked > summary').click()
  assert.match(await page.locator('.trSentence button').innerText(), /snowstorm/)
  await page.locator('.trSentence button').click()
  await tab('Result')
  assert.match(await note(), /Warm gets 59.9%/)
  assert.equal(await page.evaluate(() => localStorage.getItem('quiz-transformers')), null)
})

test('Startup and chapter skeletons respect theme and motion preferences', async (t) => {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  t.after(() => page.close())
  await page.addInitScript(() => localStorage.setItem('journal-theme', 'dark'))
  const startApp = await pauseRequest(page, '**/index-*.js')
  const startChapter = await pauseRequest(page, '**/ChapterReader-*.js')
  await page.goto(origin + '#first-lab', { waitUntil: 'commit' })
  await page.waitForSelector('.boot.dark')
  assert.equal(
    await page.locator('.boot').evaluate((el) => el.getAnimations({ subtree: true }).length),
    0,
  )
  startApp()
  await page.waitForSelector('.dark .skeleton-reader')
  const logo = await position(page, '.wordmark')
  startChapter()
  await page.waitForSelector('.guideTabs')
  assert.deepEqual(await position(page, '.wordmark'), logo)
  assert.equal(await page.locator('.skeleton:visible').count(), 0)
})

test('Project progress works within a tab when storage is blocked', async (t) => {
  const page = await browser.newPage()
  t.after(() => page.close())
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Blocked', 'SecurityError')
      },
    })
  })
  await page.goto(origin + '#project-1')
  const firstTask = page.locator('.assignment input[type=checkbox]').first()
  await firstTask.check()
  await page.click('.back[href="#projects"]')
  await page.click('a[href="#project-1"]')
  assert.equal(await firstTask.isChecked(), true)
})

test('A missing route chunk leaves navigation and reload available', async (t) => {
  const page = await browser.newPage()
  t.after(() => page.close())
  await page.route('**/Guide-*.js', (route) => route.abort())
  await page.goto(origin + '#study-guide')
  await page.waitForSelector('.loadError')
  assert.equal(await page.getByRole('button', { name: 'Reload page' }).isVisible(), true)
  await page.click('.wordmark')
  await page.waitForSelector('.showScience')
})
