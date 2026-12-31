import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { chromium } from 'playwright'
import { preview } from 'vite'

test('Quick check explains misses, retries only those prompts and keeps chapter credit separate', async (t) => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
  t.after(async () => {
    server.httpServer.closeAllConnections()
    await server.close()
  })
  const browser = await chromium.launch({
    channel: existsSync(chromium.executablePath()) ? 'chromium' : 'chrome',
  })
  t.after(() => browser.close())
  for (const width of [320, 1440]) {
    const touch = width === 320
    const page = await browser.newPage({
      viewport: { width, height: 800 },
      hasTouch: touch,
      isMobile: touch,
      reducedMotion: 'reduce',
    })
    await page.goto(server.resolvedUrls.local[0] + '#gradient-descent')
    const check = page.locator('#recall')
    const button = (name) => check.getByRole('button', { name, exact: true })
    const press = (name) => (touch ? button(name).tap() : button(name).press('Enter'))
    const question = check.locator('#recall-question')
    await page.locator('[data-section="recall"]').click()
    await press('Time and loss')
    assert.match(await check.getByRole('status').innerText(), /Two model weights.*Height tells you/)
    assert.ok(await button('Two model weights').isDisabled())
    assert.ok(await button('Time and loss').isDisabled())
    if (!touch) {
      await page.keyboard.press('Tab')
      assert.ok(await button('Next question').evaluate((el) => el === document.activeElement))
    }
    await press('Next question')
    await check.locator('#recall-question:focus').waitFor()
    assert.match(await question.innerText(), /another gradient/)
    assert.equal(await check.getByRole('status').innerText(), '')
    await press('The slope can turn')
    assert.ok(await button('Open practice').isVisible())
    await press('Retry missed')
    assert.match(await question.innerText(), /ground directions/)
    assert.match(await check.locator('#recall-count').innerText(), /1 of 1/)
    await press('Two model weights')
    assert.equal(await button('Retry missed').count(), 0)
    assert.ok(await button('Review again').isVisible())
    assert.equal(await page.evaluate(() => localStorage.getItem('quiz-gradient-descent')), null)
    assert.ok(await check.evaluate((el) => el.scrollWidth <= el.clientWidth))
    await press('Open practice')
    await page.locator('#worked[open] > summary:focus').waitFor()
    await page.close()
  }
})
