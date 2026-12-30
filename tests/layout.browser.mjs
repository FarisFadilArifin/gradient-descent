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

for (const width of [390, 1440]) {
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
    const sidebar = touch ? null : await page.locator('.chapterSections').boundingBox()
    const visit = async (id) => {
      if (touch) await press(menu)
      const link = '[data-jump="' + id + '"]'
      const label = await page.locator(link).innerText()
      await press(link)
      await page.waitForFunction(
        ({ id, label, touch }) => {
          const element = document.getElementById(id)
          const location = touch
            ? document.querySelector('.sectionLocation strong')?.textContent === label
            : document.querySelector('.chapterSections [aria-current]')?.dataset.jump === id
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
      await press('.sectionMove[aria-label="Next section"]')
      await page.waitForSelector('#decide:focus')
      await press('.sectionMove[aria-label="Previous section"]')
      await page.waitForSelector('#code-walk:focus')
      await press(menu)
      await page.waitForSelector('.chapterNavigator dialog')
      await page.keyboard.press('Escape')
      await page.waitForSelector('.chapterNavigator dialog', { state: 'detached' })
    }
    await visit('math')
    assert.equal(await page.locator('details.advancedPath[open] #math[open]').count(), 1)
    await visit('puzzle')
    if (sidebar) assert.deepEqual(await page.locator('.chapterSections').boundingBox(), sidebar)
    if (touch) await press('.sectionMove[aria-label="Back to top"]')
    else await press('[data-jump="top"]')
    await page.waitForFunction(() => scrollY === 0)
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
    await page.getByRole('button', { name: 'Trace code', exact: true }).click()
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
  await page.getByRole('button', { name: 'Trace code', exact: true }).click()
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
