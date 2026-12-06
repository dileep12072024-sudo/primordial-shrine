// Run against a served production build or its existing Pages URL.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const [url, out] = process.argv.slice(2)
if (!url || !out) throw Error('Supply a URL and an evidence directory')
fs.mkdirSync(out, { recursive: true })

;(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_BINARY, args: ['--no-sandbox'] })
  try {
    for (const [name, viewport, reducedMotion] of [
      ['desktop', { width: 1440, height: 900 }, 'no-preference'],
      ['mobile', { width: 390, height: 844 }, 'no-preference'],
      ['reduced', { width: 390, height: 844 }, 'reduce'],
    ]) {
      const ctx = await browser.newContext({ viewport, reducedMotion, isMobile: name !== 'desktop', hasTouch: name !== 'desktop' })
      const page = await ctx.newPage()
      const requests = [], errors = []
      page.on('request', req => requests.push([req.url(), req.method()]))
      page.on('pageerror', err => errors.push(err.message))
      await page.goto(url, { waitUntil: 'load' })
      const video = page.locator('video')
      assert.equal(await page.locator('input[type=file]').count(), 0)
      assert.equal(await page.title(), 'Primordial Shrine')
      const bounds = await video.boundingBox()
      assert(Math.abs(bounds.x + bounds.width / 2 - viewport.width / 2) < 2, 'centered subject')
      const time = () => video.evaluate(v => v.currentTime)
      if (name === 'reduced') {
        await page.waitForFunction(() => document.querySelector('.still')?.naturalWidth > 400)
        await page.waitForTimeout(300)
        assert.equal(await time(), 0)
        await page.screenshot({ path: path.join(out, name + '.jpg') })
        await page.getByRole('button', { name: 'Play opening film' }).click()
        await page.waitForFunction(() => document.querySelector('video').currentTime > .15)
      } else {
        await page.waitForFunction(() => document.querySelector('video').currentTime > .2)
        await page.getByRole('button', { name: 'Pause opening film' }).click()
        assert(await video.evaluate(v => v.paused))
        await page.getByRole('button', {name:'Play opening film'}).blur()
        const seek = async p => {
          await page.evaluate(p => {
            dispatchEvent(new WheelEvent('wheel', { deltaY: 1 }))
            scrollTo(0, Math.round((document.documentElement.scrollHeight - innerHeight) * p))
          }, p)
          await page.waitForFunction(p => {
            const v = document.querySelector('video')
            return !v.seeking && v.readyState >= 2 && Math.abs(v.currentTime / v.duration - p) < .007
          }, p)
        }
        await seek(.50)
        const a = await time()
        await page.waitForTimeout(280)
        assert.equal(await time(), a)
        const pixels = () => video.evaluate(v => {
          const c = document.createElement('canvas'); c.width = c.height = 100
          const g = c.getContext('2d'); g.drawImage(v,0,0,100,100)
          const d = g.getImageData(0,0,100,100).data
          return Array.from(d).filter((_,i) => i % 4 === 0)
        })
        const first = await pixels()
        assert(first.filter(x => x > 35).length > 200)
        await seek(.82)
        await page.screenshot({ path: path.join(out, name + '-turn.jpg') })
        await seek(.50)
        assert.deepEqual(await pixels(), first)
        await seek(1)
        await page.screenshot({ path: path.join(out, name + '-final.jpg') })
        await page.getByRole('button',{name:'Replay opening film'}).click()
        await page.waitForFunction(() => { const v=document.querySelector('video'); return v.currentTime > .08 && v.currentTime < 1 && !v.paused })
        await page.reload({waitUntil:'load'})
        await page.waitForFunction(() => document.querySelector('video').currentTime > .1)
        await page.goto(url + '?review=portrait')
        await page.waitForFunction(() => document.querySelector('video')?.currentTime > .08)
        assert.equal(await page.locator('input[type=file]').count(), 0)
      }
      for (const [request, method] of requests) {
        assert.equal(method, 'GET')
        assert.equal(new URL(request).origin, new URL(url).origin)
      }
      assert.deepEqual(errors, [])
      console.log(name, 'PASS', url)
      await ctx.close()
    }
  } finally { await browser.close() }
})().catch(err => { console.error(err); process.exitCode = 1 })
