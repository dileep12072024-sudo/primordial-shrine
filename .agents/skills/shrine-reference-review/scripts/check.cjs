const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const path = require('node:path')
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const [preview, portrait, out] = process.argv.slice(2)
if (!out || !portrait || !preview) throw Error('Expected preview URL, approved portrait path and private capture directory')
const root = path.resolve(__dirname, '../../../..')
const relativeOutput = path.relative(root, path.resolve(out))
if (!relativeOutput.startsWith('..' + path.sep) && relativeOutput !== '..' && !path.isAbsolute(relativeOutput)) {
  throw Error('Choose a private capture directory outside the project')
}

async function run() {
  await fs.mkdir(out, {recursive:true})
  const browser = await chromium.launch({
    executablePath:process.env.CHROMIUM_BINARY || undefined,
    args:['--enable-unsafe-swiftshader']
  })
  try {
    for (const [device,width,height] of [['desktop',960,640],['mobile',390,844]]) {
      const context = await browser.newContext({viewport:{width,height},deviceScaleFactor:1})
      const p = await context.newPage()
      const issues = []
      p.on('pageerror',e => issues.push(e.message))
      p.on('request',r => {
        if (/^https?:/.test(r.url()) && (new URL(r.url()).origin !== new URL(preview).origin ||
            r.method() !== 'GET' || r.postData() !== null)) issues.push('Unexpected network request: '+r.method())
      })
      p.on('response',r => { if(r.status()>=400) issues.push(String(r.status())+' '+new URL(r.url()).pathname) })
      const url = new URL(preview)
      url.searchParams.set('review','portrait');url.searchParams.set('play','manual')
      await p.goto(url.href)
      await p.getByLabel('Primary portrait').setInputFiles(portrait)
      await p.locator('canvas[data-engine]').waitFor()
      const frames = new Map()
      for (const n of [0,.5,1,.5,0]) {
        await p.evaluate(n=>scrollTo(0, n*(document.documentElement.scrollHeight-innerHeight)),n)
        await p.waitForFunction(n=>Math.abs(Number(document.querySelector('.review-aperture').dataset.position)-n)<.002,n)
        await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
        const shot = await p.locator('.review-aperture').screenshot({style:'.review-tools,.play-gesture{visibility:hidden}'})
        assert.ok(shot.length>12000,'Expected visible portrait texture')
        if (frames.has(n)) assert.ok(shot.equals(frames.get(n)),device+' reverse scroll changed pixels')
        else {
          frames.set(n,shot)
          await fs.writeFile(path.join(out,device+'-'+Math.round(100*n)+'.png'),shot)
        }
      }
      await p.waitForTimeout(350)
      assert.ok((await p.locator('.review-aperture').screenshot({style:'.review-tools,.play-gesture{visibility:hidden}'})).equals(frames.get(0)),device+' stationary frame changed')
      await p.emulateMedia({reducedMotion:'reduce'})
      await p.locator('[data-position="fixed"]').waitFor()
      assert.ok(await p.evaluate(()=>innerHeight===document.documentElement.scrollHeight))
      const reduced = await p.locator('.review-aperture').screenshot({style:'.review-tools,.play-gesture{visibility:hidden}'})
      assert.ok(reduced.equals(frames.get(1)),device+' reduced view differs from whole portrait')
      await p.locator('summary').click()
      await p.getByRole('button',{name:'Close portrait'}).click()
      await p.getByLabel('Primary portrait').waitFor()
      assert.equal(await p.locator('canvas').count(),0)
      assert.deepEqual(issues,[])
      await context.close()
      console.log(device+' passed texture render, 0/50/100/50/0, pixel freeze, fixed reduced-motion frame and browser-local file checks')
    }
  } finally {
    await browser.close()
  }
}
run().catch(e=>{ console.error(e);process.exitCode=1 })
