import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { probes } from '../src/placement.ts'
import { decisions } from '../src/decisions.ts'
import { studies } from '../src/caseCatalog.ts'
import { modules } from '../src/path.ts'

const routes = new Set([
  ...Object.keys(decisions),
  ...studies.map((s) => 'case-' + s.id),
  ...modules.map((_, i) => 'project-' + (i + 1)),
])

let browser, server, origin
before(async () => {
  browser = await chromium.launch({
    channel: existsSync(chromium.executablePath()) ? 'chromium' : 'chrome',
    ignoreDefaultArgs: ['--hide-scrollbars'],
  })
  server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
  origin = server.resolvedUrls.local[0]
})
after(async () => {
  await browser?.close()
  server?.httpServer.closeAllConnections()
  await server?.close()
})

for (const width of [390, 1440]) {
  test('Practice, saved work and two-part chapter checks at ' + width + 'px', async (t) => {
    const touch = width < 500
    const page = await browser.newPage({
      viewport: { width, height: 844 },
      hasTouch: touch,
      isMobile: touch,
      reducedMotion: 'reduce',
    })
    t.after(() => page.close())
    page.setDefaultTimeout(9500)
    const issues = []
    page.on('pageerror', (e) => issues.push(e.message))
    const loc = (s) => page.locator(s)
    const frame = () =>
      page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      )
    const dimensions = (control) =>
      control.evaluate((el) => {
        const { x, y, width, height } = el.getBoundingClientRect()
        return [x, y, width, height, scrollY]
      })
    async function press(target, stable = true) {
      const control = typeof target === 'string' ? loc(target) : target
      await control.waitFor()
      await control.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await frame()
      const before = await dimensions(control)
      if (touch) await control.tap()
      else await control.click()
      await frame()
      if (stable) {
        const after = await dimensions(control)
        if (after.some((n, i) => Math.abs(n - before[i]) > 0.5))
          issues.push(page.url() + ' ' + control + ' moved ' + before + ' to ' + after)
      }
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1))
        issues.push(page.url() + ' overflow')
    }
    await page.goto(origin + '#home')
    await loc('.practiceLinks').waitFor()
    await page.evaluate(() => document.fonts.ready)
    if (touch) {
      await press('.journeyMenu', false)
      await press(loc('.mobileDestinations button').filter({ hasText: 'Use dark theme' }), false)
      await page.keyboard.press('Escape')
      await loc('.app.dark').waitFor()
    }
    const jump = (id) => press('.practiceLinks a[href="#' + id + '"]', false)
    await jump('skill-check')
    await loc('.pChoices').waitFor()
    assert.ok(await loc('.pSteps button:last-child').isDisabled())
    for (const [i, p] of probes.entries()) {
      const n = i === 4 ? 3 : p.right
      await press(loc('.pChoices button').nth(n))
      if (i === 2) {
        await page.reload()
        await loc('.pChoices').waitFor()
        assert.equal(await loc('.pChoices button').nth(n).getAttribute('aria-pressed'), 'true')
        await press('.pSteps button:first-child', false)
        await press('.pSteps button:last-child', false)
      }
      await press('.pSteps button:last-child', false)
    }
    await loc('.pPlan').waitFor()
    assert.deepEqual(await loc('.pPlan ol a').evaluateAll((a) => a.map((x) => x.hash)), [
      '#neural-networks',
      '#activations',
    ])
    await press(loc('.pPlan summary').nth(4))
    assert.match(await loc('.pPlan details[open]').innerText(), /Nonlinear activations/)
    await jump('compare-methods')
    const seen = new Set()
    for (let i = 0; i < 6; i++) {
      await press(loc('.dgTopics button').nth(i))
      for (let j = 0; j < 3; j++) {
        await press(loc('.dgCases button').nth(j))
        seen.add(await loc('.dgVerdict h3').innerText())
      }
      for (const a of await loc('.dgMethods a').all())
        assert.ok(routes.has((await a.getAttribute('href')).slice(1)))
    }
    assert.equal(seen.size, 18)
    await jump('debug-lab')
    for (const [i, index] of [1, 4, 2, 3].entries()) {
      await press(loc('.debugCases button').nth(i))
      await loc('.debugSlider input').press('Home')
      assert.equal(await loc('.debugSlider input').inputValue(), '0')
      await press(loc('.debugSwitch button').nth(2))
      await press(loc('.debugSwitch button').nth(3))
      await loc('.debugHypothesis').selectOption({ index })
      await loc('.debugChange').selectOption({ index: (index % 4) + 1 })
      await press('.debugRun')
      assert.match(await loc('.debugResult').innerText(), /failure remains/)
      await loc('.debugChange').selectOption({ index })
      await press('.debugRun')
      assert.match(await loc('.debugResult').innerText(), /loss fell sharply/)
      await press(loc('.debugSwitch button').nth(0))
      await press(loc('.debugSwitch button').nth(1))
      await press('.debugReset')
      assert.ok(await loc('.debugRun').isDisabled())
    }
    await jump('design-challenges')
    for (const [i, project] of [6, 10, 11, 12].entries()) {
      await press(loc('.designPicker button').nth(i))
      assert.ok(await loc('.designCompare').isDisabled())
      for (const [j, a] of (await loc('.designDraft textarea').all()).entries())
        await a.fill('Plan ' + i + ' decision ' + j)
      await press('.designCompare')
      assert.equal(await loc('.designProject').getAttribute('href'), '#project-' + project)
      for (const b of await loc('.designRubric input').all()) await press(b)
      assert.equal(await loc('.designRubric input:checked').count(), 6)
      await press(loc('.designRevise').first(), false)
      await loc('.designDraft textarea').first().fill('Revised plan')
      assert.equal(await loc('.designRubric input:checked').count(), 5)
      await press('.designCompare')
    }
    await page.reload()
    await loc('.designChallenges').waitFor()
    assert.equal(await loc('.designDraft textarea').first().inputValue(), 'Revised plan')
    await jump('skill-check')
    await press('.pRetake', false)
    await loc('.pChoices').waitFor()
    assert.ok(await loc('.pSteps button:last-child').isDisabled())

    for (const [i, slug] of ['activations', 'backpropagation'].entries()) {
      await page.goto(origin + '#' + slug)
      await loc('#decide').waitFor()
      if (touch) await press('.mobileSections [aria-haspopup="dialog"]', false)
      await press(loc('.chapterSections button').filter({ hasText: 'When to use it' }), false)
      const saved = () => page.evaluate((id) => localStorage.getItem('quiz-' + id), slug)
      const check = async () => {
        assert.equal(await loc('.dlProgress .dlJump').count(), 0)
        await press('#progress > summary', false)
        assert.ok(await loc('#progress[open]').isVisible())
        for (const btn of await loc('#progress .readQuiz button').all()) {
          await press(btn)
          if (await btn.evaluate((el) => el.classList.contains('good'))) break
        }
      }
      if (!i) {
        await check()
        assert.equal(await saved(), null)
        assert.ok(await loc('.nextLesson').isHidden())
        await press('#progress + .dlJump', false)
      }
      const d = decisions[slug]
      await press(loc('.dlChoices button').filter({ hasText: d.distractor }))
      await press(loc('.dlChoices button').filter({ hasText: d.test }))
      assert.ok((await loc('.dlFeedback').innerText()).includes(d.fix))
      await loc('.dlDraft textarea').first().fill('Start with a linear baseline.')
      await loc('.dlDraft textarea').last().fill('Compare errors on later observations.')
      await press('.dlTransfer > .dlAction')
      await press('.dlAnswer .dlAction')
      if (i) {
        assert.equal(await saved(), null)
        await check()
      }
      assert.equal(await saved(), 'yes')
      await page.reload()
      await loc('#decide').waitFor()
      assert.equal(await loc('.dlProgress strong').innerText(), 'Chapter complete')
      assert.equal(await loc('.dlDraft textarea').first().inputValue(), 'Start with a linear baseline.')
      assert.ok(await loc('.nextLesson').isVisible())
      if (touch) await press('.mobileSections [aria-haspopup="dialog"]', false)
      assert.equal(await loc('.chapterGoals [data-done="true"]').count(), 2)
      if (touch) await page.keyboard.press('Escape')
    }
    await page.goto(origin + '#features-labels')
    await press('.dlProgress .dlJump', false)
    await loc('#progress[open] > summary:focus').waitFor()
    assert.deepEqual(issues, [])
  })
}
