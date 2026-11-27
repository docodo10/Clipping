// Render the illustration mocks into the images / looping videos the page slots expect.
// usage: node render.js <outDir> <lang> [full|preview] [id1,id2,...]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const [, , OUT, LANG = 'fr', MODE = 'full', ONLY = ''] = process.argv;
const only = ONLY ? new Set(ONLY.split(',')) : null;
const STILLS = [
  // id, scale, transparent background
  ['slide-detect', 2, false], ['slide-score', 2, false],
  ['how-wide', 2, false], ['how-m1', 2, false], ['how-m2', 2, false], ['how-m3', 2, false],
  ['editor', 1.5, false],
  ['card-captions', 2, true], ['card-score', 2, true], ['card-spoiler', 2, true],
  ['pk-p1', 2, false], ['pk-p2', 2, false], ['pk-p3', 2, false],
  ['pk-b1', 2, false], ['pk-b2', 2, false], ['pk-b3', 2, false], ['pk-b4', 2, false],
];
const LOOPS = [
  // id, output width, output height (8 s seamless loops)
  ['slide-captions', 1500, 900], ['slide-reframe', 1500, 900],
  ['model-detect', 1168, 792], ['model-reframe', 1168, 792],
];
const FPS = 30, SECONDS = 8;
const want = (id) => !only || only.has(id);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const tmp = path.join(OUT, '_frames');
  const browser = await chromium.launch();
  const open = async (scale) => {
    const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: scale });
    const page = await ctx.newPage();
    await page.goto(`http://127.0.0.1:4190/mocks.html?lang=${LANG}`, { waitUntil: 'load' });
    await page.evaluate(() => window.__ready);
    await page.waitForTimeout(300);
    return { ctx, page };
  };

  if (MODE === 'preview') {
    const { ctx, page } = await open(1);
    await page.evaluate(() => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = 2400; }));
    await page.screenshot({ path: path.join(OUT, `preview-${LANG}.png`), fullPage: true });
    await ctx.close(); await browser.close();
    return;
  }

  // ---- stills
  const byScale = {};
  STILLS.filter((s) => want(s[0])).forEach((s) => { (byScale[s[1]] = byScale[s[1]] || []).push(s); });
  for (const scale of Object.keys(byScale)) {
    const { ctx, page } = await open(Number(scale));
    for (const [id, , transparent] of byScale[scale]) {
      if (transparent) await page.evaluate(() => { document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent'; });
      const png = path.join(OUT, `${id}.png`);
      await page.locator('#' + id).screenshot({ path: png, omitBackground: transparent });
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-c:v', 'libwebp', '-q:v', transparent ? '90' : '84', path.join(OUT, `${id}.webp`)]);
      fs.unlinkSync(png);
      console.log('still', id);
    }
    await ctx.close();
  }

  // ---- loops: step every CSS animation by hand so the 8 s loop is exact and seamless
  for (const [id, w, h] of LOOPS.filter((l) => want(l[0]))) {
    const { ctx, page } = await open(1.5);
    fs.mkdirSync(tmp, { recursive: true });
    const el = page.locator('#' + id);
    await page.evaluate(() => document.getAnimations().forEach((a) => a.pause()));
    const total = FPS * SECONDS;
    for (let f = 0; f < total; f++) {
      await page.evaluate((t) => document.getAnimations().forEach((a) => { a.currentTime = t; }), (f * 1000) / FPS);
      await el.screenshot({ path: path.join(tmp, `f${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 95 });
    }
    await ctx.close();
    const mp4 = path.join(OUT, `${id}.mp4`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(tmp, 'f%04d.jpg'),
      '-vf', `scale=${w}:${h}:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '25',
      '-g', '60', '-an', '-movflags', '+faststart', mp4]);
    // poster = the frame at 2.4 s (captions visible), not the first frame
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(tmp, `f${String(72).padStart(4, '0')}.jpg`), '-vf', `scale=${w}:${h}:flags=lanczos`, '-c:v', 'libwebp', '-q:v', '82', path.join(OUT, `${id}.webp`)]);
    for (const f of fs.readdirSync(tmp)) fs.unlinkSync(path.join(tmp, f));
    console.log('loop', id, Math.round(fs.statSync(mp4).size / 1024) + ' KB');
  }
  if (fs.existsSync(tmp)) fs.rmdirSync(tmp);
  await browser.close();
})();
