import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { architectures } from '../src/architectures.ts'
import { studies } from '../src/caseCatalog.ts'
import { modules } from '../src/path.ts'
import { order } from '../src/readingOrder.ts'
import { visuals } from '../src/visuals.ts'
import { codeWalks } from '../src/codeWalks.ts'
import { decisions } from '../src/decisions.ts'

// Run inside the browser. Compare the same control, even when its content
// changes. Opening a section is allowed to move the content below it.
async function checkControls(walk) {
  const main = document.querySelector('#main-content')
  const failures = []
  const logo = document.querySelector('.topbar a.wordmark[href="#home"]')
  if (logo?.innerText.replace(/\s+/g, ' ').trim() !== 'Gradient Descent')
    failures.push('missing Gradient Descent home link')
  if (!document.title.includes('Gradient Descent')) failures.push('missing brand in page title')
  const controls = [...document.querySelectorAll('.topbar :is(a, button)')]
    .map((el) => el.getBoundingClientRect())
    .filter((box) => box.width > 0)
  if (controls.some((box, i) => i > 0 && box.left < controls[i - 1].right - 0.5))
    failures.push('overlapping header controls')
  if (controls.some((box) => box.left < 0 || box.right > document.documentElement.clientWidth + 1))
    failures.push('header outside the viewport')
  let actions = 0
  async function press(el) {
    if (!el || el.disabled || !el.checkVisibility({ visibilityProperty: true }) || el.closest('[inert]'))
      return
    const name = el.getAttribute('aria-label') || el.innerText.slice(0, 60)
    const before = el.getBoundingClientRect()
    const top = scrollY
    el.click()
    await Promise.resolve()
    const after = el.getBoundingClientRect()
    if (
      !el.isConnected ||
      scrollY !== top ||
      ['x', 'y', 'width', 'height'].some((k) => Math.abs(after[k] - before[k]) > 0.5)
    ) {
      failures.push(
        name +
          ' moved or disappeared ' +
          JSON.stringify({ before, after, top, scrollY, connected: el.isConnected }),
      )
    }
    actions++
  }
  if (walk) {
    const mobileMenu = main.querySelector('.mobileSections [aria-haspopup="dialog"]')
    if (mobileMenu) await press(mobileMenu)
    const nav = main.querySelector('.chapterSections')
    const jumps = [...(nav?.querySelectorAll('[data-jump]') ?? [])]
    const ids = jumps.map((button) => button.dataset.jump)
    if (
      !['top', 'recap', 'recall', 'code-walk', 'decide', 'diagnose', 'defend'].every((id) =>
        ids.includes(id),
      )
    )
      failures.push('missing chapter sections')
    if (new Set(jumps.map((button) => button.textContent)).size !== jumps.length)
      failures.push('duplicate section labels')
    if (ids.some((id) => !main.querySelector('#' + id))) failures.push('broken section target')
    if (walk.chapter && nav?.querySelectorAll('.chapterGoals button').length !== 2)
      failures.push('missing chapter progress')
    if (mobileMenu) {
      main.querySelector('.chapterNavigator dialog [aria-label="Close"]')?.click()
      await Promise.resolve()
      if (main.querySelector('.chapterNavigator dialog')) failures.push('section picker did not close')
    }
    const story = ['.firstGuess', '#walkthrough', '#recap', '#recall', '#code-walk']
    const sequence = [...main.querySelectorAll(story.join(','))]
    if (sequence.length !== story.length || !story.every((sel, i) => sequence[i].matches(sel)))
      failures.push('missing or misplaced prediction, example, recap or recall')
    const prediction = main.querySelector('details.firstGuess')
    if (!prediction || prediction.open) failures.push('prediction should be optional')
    if (prediction) await press(prediction.querySelector('summary'))
    const guesses = [...main.querySelectorAll('.firstGuess button')]
    const explanation = main.querySelector('.firstGuess [role=status]')
    const transfer = main.querySelector('#recap .storyTransfer details')
    if (
      guesses.length !== 2 ||
      !explanation ||
      explanation.textContent ||
      !transfer ||
      transfer.open ||
      main.querySelectorAll('.storyPath button').length !== 3
    )
      failures.push('incomplete prediction or transfer')
    for (const guess of guesses) {
      await press(guess)
      if (guess.getAttribute('aria-pressed') !== 'true' || !explanation?.textContent)
        failures.push('prediction lacks feedback')
    }
    if (walk.chapter && localStorage.getItem('quiz-' + walk.id)) failures.push('a guess earned credit')
    const tabs = [...main.querySelectorAll('#walkthrough :is(.guideTabs, .frameLabels) button')]
    for (const link of main.querySelectorAll('.storyPath button')) {
      const label = link.title.replace('Replay · ', '')
      const tab = tabs.find((button) => button.getAttribute('aria-label')?.split(' · ').at(-1) === label)
      if (!tab) failures.push('missing recap destination ' + label)
    }
    const lesson = main.querySelector('#decide')
    const d = walk.decision
    if (
      !lesson ||
      ![d.why, d.use, d.avoid, d.alternative, d.symptom, d.challenge].every((s) =>
        lesson.textContent.includes(s),
      )
    ) {
      failures.push('missing decision content')
    } else {
      const choices = [...lesson.querySelectorAll('.dlChoices button')]
      const feedback = lesson.querySelector('.dlFeedback')
      for (const key of ['distractor', 'test']) {
        await press(choices.find((b) => b.textContent.includes(d[key])))
        if (
          !feedback.textContent.includes(d.reason) ||
          feedback.textContent.includes(d.fix) !== (key === 'test')
        )
          failures.push('incorrect diagnosis feedback ' + key)
      }
      if (!feedback.textContent.includes(d.result)) failures.push('missing evidence')
      const compare = lesson.querySelector('.dlAction')
      if (!compare.disabled || lesson.querySelector('.dlAnswer')) failures.push('premature comparison')
      const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set
      for (const input of lesson.querySelectorAll('textarea')) {
        setValue.call(input, 'A different test with independent observations.')
        input.dispatchEvent(new Event('input', { bubbles: true }))
        await Promise.resolve()
      }
      await press(compare)
      if (!lesson.querySelector('.dlAnswer')?.textContent.includes(d.answer))
        failures.push('missing worked response')
      await press(lesson.querySelector('.dlAnswer .dlAction'))
      if (!lesson.querySelector('.dlAnswer .dlAction')?.disabled)
        failures.push('case review not recorded')
      for (const el of lesson.querySelectorAll('button,textarea,dd,p')) {
        if (el.scrollWidth > el.clientWidth + 1) failures.push('content overflow ' + el.className)
      }
    }
    const section = main.querySelector('#code-walk')
    if (!section || section.querySelector('#walk-title')?.textContent !== walk.title) {
      failures.push('missing or incorrect walkthrough')
    } else {
      const inputs = [...section.querySelectorAll('.cwSettings button')]
      const lines = [...section.querySelectorAll('.cwLines button')]
      if (inputs.length !== 3 || lines.length !== 6) failures.push('incomplete walkthrough')
      const next = section.querySelector('.cwNext')
      const start = next.getBoundingClientRect()
      const height = section.getBoundingClientRect().height
      for (const [i, input] of inputs.entries()) {
        await press(input)
        if (input.getAttribute('aria-pressed') !== 'true') failures.push('wrong input')
        for (const [step, button] of lines.entries()) {
          await press(button)
          const [code, value, note] = walk.presets[i][step]
          const explanation = section.querySelector('.cwNote .sizedText [aria-hidden=false]')
          if (
            button.getAttribute('aria-pressed') !== 'true' ||
            button.querySelector('code').textContent !== code ||
            section.querySelector('.cwValue').textContent !== value ||
            explanation?.textContent !== note
          )
            failures.push('incorrect line ' + (step + 1))
          if (
            Math.abs(section.getBoundingClientRect().height - height) > 0.5 ||
            Math.abs(next.getBoundingClientRect().y - start.y) > 0.5
          )
            failures.push('walkthrough shifted')
          const svg = section.querySelector('.cwDrawing')
          if (!svg || /NaN|undefined|Infinity/.test(svg.outerHTML)) failures.push('invalid diagram')
          for (const text of svg?.querySelectorAll('text') ?? []) {
            const { x, y, width, height } = text.getBBox()
            if (x < -0.5 || y < -0.5 || x + width > 320.5 || y + height > 196.5)
              failures.push('clipped diagram label ' + text.textContent)
          }
        }
      }
      for (const button of section.querySelectorAll('.cwControls button')) await press(button)
    }
  }
  for (const summary of main.querySelectorAll('details:not([open]) > summary')) {
    if (!summary.closest('.pageMenu, .readerIndex')) await press(summary)
  }
  await new Promise((resolve) => requestAnimationFrame(resolve))
  if (walk?.chapter) {
    if (localStorage.getItem('quiz-' + walk.id)) failures.push('case alone completed chapter')
    const check = main.querySelector(
      '#progress .readQuiz, #progress .predictCase, #challenge .predictCase, #worked .predictCase',
    )
    if (!check) failures.push('missing knowledge check')
    for (const btn of check?.querySelectorAll('button[aria-pressed]') ?? []) {
      await press(btn)
      if (localStorage.getItem('quiz-' + walk.id) === 'yes') break
    }
    if (localStorage.getItem('quiz-' + walk.id) !== 'yes')
      failures.push('two-part completion not recorded')
  }
  for (const button of main.querySelectorAll(
    '.showSwitch button, .signalTransport button, .guideTabs button, .guideTrail button, .trainSteps button, .frameLabels button, .txProgress [role=group] button, .stepLine button, .conceptRings button, .viewMode button',
  ))
    await press(button)
  for (const stage of main.querySelectorAll('.spatialStage')) {
    const view = stage.querySelector('.viewSettings')
    if (!view || !view.checkVisibility()) continue
    await press(view)
    const buttons = stage.querySelectorAll('.spatialTools [role=group] button')
    await press(buttons[1])
    await press(buttons[0])
    await press(view)
  }
  if (document.documentElement.scrollWidth > innerWidth + 1) failures.push('horizontal overflow')
  if (main.querySelector('.loadError')) failures.push('failed to load content')
  return { failures, actions }
}

test('Check course routes at phone and desktop widths', async (t) => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
  t.after(async () => {
    server.httpServer.closeAllConnections()
    await server.close()
  })
  const origin = server.resolvedUrls.local[0]
  const browser = await chromium.launch({
    channel: existsSync(chromium.executablePath()) ? 'chromium' : 'chrome',
    ignoreDefaultArgs: ['--hide-scrollbars'],
  })
  t.after(() => browser.close())
  await t.test('the home mark and browser icons load', async () => {
    const page = await browser.newPage()
    try {
      await page.goto(origin)
      await page.waitForFunction(() => document.querySelector('.wordmark use')?.getBBox().width > 20)
      assert.equal(
        await page
          .getByRole('link', { name: 'Gradient Descent', exact: true })
          .first()
          .getAttribute('href'),
        '#home',
      )
      const icons = await page
        .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
        .evaluateAll((links) => links.map((link) => link.href))
      assert.equal(icons.length, 3)
      for (const url of icons) {
        const dimensions = await page.evaluate(async (url) => {
          const icon = new Image()
          icon.src = url
          await icon.decode()
          return [icon.naturalWidth, icon.naturalHeight]
        }, url)
        assert.ok(
          dimensions.every((size) => size > 0),
          url,
        )
      }
    } finally {
      await page.close()
    }
  })
  for (const width of [390, 1440]) {
    await t.test(width + 'px', async (t) => {
      const page = await browser.newPage({
        viewport: { width, height: 844 },
        hasTouch: width === 390,
        isMobile: width === 390,
        reducedMotion: 'reduce',
      })
      t.after(() => page.close())
      const issues = []
      page.on('pageerror', (error) => issues.push(page.url() + ' ' + error.message))
      await page.route('**/*', (route) =>
        route.request().url().startsWith(origin) ? route.continue() : route.abort(),
      )
      await page.goto(origin)
      await page.waitForSelector('.showScience')
      const paths = await page
        .locator('a[href^="#path-"]')
        .evaluateAll((links) => links.map((a) => a.hash.slice(1)))
      const families = new Set(architectures.map((model) => model.family))
      const routes = new Set([
        'home',
        'skill-check',
        'compare-methods',
        'debug-lab',
        'design-challenges',
        'curriculum',
        'study-guide',
        'projects',
        'research',
        'wing-study',
        'cases',
        'architectures',
        ...paths,
        ...order,
        ...modules.flatMap((_, i) => ['module-' + (i + 1), 'project-' + (i + 1)]),
        ...Array.from(families, (_, i) => 'architectures-' + i),
        ...architectures.map((m) => 'model-' + m.id),
        ...studies.map((s) => 'case-' + s.id),
        ...visuals.map((v) => 'visual-' + v.id),
        ...modules[5].ids.map((id) => 'torch-' + id),
      ])
      let actions = 0
      for (const hash of routes) {
        await page.evaluate(async (hash) => {
          if (location.hash === '#' + hash) return
          const changed = new Promise((resolve) =>
            window.addEventListener('hashchange', resolve, { once: true }),
          )
          location.hash = hash
          await changed
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        }, hash)
        await page.waitForFunction(
          () =>
            document.querySelector('#main-content')?.children.length &&
            !document.querySelector('#main-content > .skeleton'),
        )
        await page.evaluate(() => document.fonts.ready)
        const walk = codeWalks[hash]
        const result = await page.evaluate(
          checkControls,
          walk && {
            title: walk.title,
            decision: decisions[hash],
            id: hash,
            chapter: order.includes(hash),
            presets: walk.choices.map((_, i) => walk.trace(i).lines),
          },
        )
        actions += result.actions
        issues.push(...result.failures.map((reason) => hash + ' ' + reason))
      }
      t.diagnostic(routes.size + ' routes, ' + actions + ' in-place actions')
      assert.deepEqual(issues, [])
    })
  }
})
