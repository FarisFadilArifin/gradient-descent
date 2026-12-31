import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'

test('A wrong answer offers a round trip through the relevant experiment', async (t) => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
  t.after(async () => {
    server.httpServer.closeAllConnections()
    await server.close()
  })
  const browser = await chromium.launch({
    channel: existsSync(chromium.executablePath()) ? 'chromium' : 'chrome',
  })
  t.after(() => browser.close())
  for (const width of [390, 1440]) {
    await t.test(width + 'px', async (t) => {
      const touch = width === 390
      const page = await browser.newPage({
        viewport: { width, height: 844 },
        isMobile: touch,
        hasTouch: touch,
        reducedMotion: 'reduce',
      })
      page.setDefaultTimeout(9000)
      t.after(() => page.close())
      const press = (locator) => (touch ? locator.tap() : locator.press('Enter'))
      for (const [route, correct] of [
        ['gradient-descent', 0],
        ['visual-dilation', 1],
        ['visual-normalization', 2],
      ]) {
        const check = route.startsWith('visual-') ? '#visual-check' : '#progress'
        const experiment = route === 'visual-normalization' ? '#norm-practice' : '#experiment'
        await page.goto(server.resolvedUrls.local[0] + '#' + route)
        const summary = page.locator(check + ' > summary')
        await summary.waitFor()
        await press(summary)
        const answers = page.locator(check + ' .readQuiz button')
        const wrong = answers.nth((correct + 1) % 3)
        await press(wrong)
        const back = page.getByRole('button', { name: 'Back to question' })
        assert.equal(await back.count(), 0)
        await press(page.locator(check + ' .revisitModel'))
        await page.waitForSelector(experiment + ':focus')
        await press(page.locator(experiment + ' + .experiment .readingChoices button').last())
        assert.equal(
          await page.locator('#worked .returnToCheck span').innerText(),
          await summary.locator('strong').innerText(),
        )
        await press(back)
        await page.waitForSelector(check + '[open] > summary:focus')
        const position = await summary.boundingBox()
        assert.ok(position.y >= 45 && position.y + position.height <= 844)
        assert.equal(await wrong.getAttribute('aria-pressed'), 'true')
        assert.equal(await back.count(), 0)
        await press(answers.nth(correct))
        assert.equal(await page.locator(check + ' .revisitModel').count(), 0)
        if (check === '#progress') {
          const reminder = page.locator('#progress + .dlJump')
          await press(reminder)
          await page.waitForSelector('#diagnose:focus')
          await press(page.locator('.challengeLab > summary'))
          assert.equal(await page.locator('.challengeLab .predictCase .dlJump').count(), 0)
        }
      }
    })
  }
})
