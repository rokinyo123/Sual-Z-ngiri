// node tools/stills.mjs <seconds…>   -> chk/*.png   (SCALE=.5)
import { bundle } from '@remotion/bundler'; import { renderStill, selectComposition, openBrowser } from '@remotion/renderer'; import path from 'path'; import fs from 'fs';
const ts = process.argv.slice(2).map(Number), exe = process.env.CHROME; fs.mkdirSync('chk', { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const browser = await openBrowser('chrome', { browserExecutable: exe });
const composition = await selectComposition({ serveUrl, id: process.env.COMP ?? 'Zaman', puppeteerInstance: browser });
const next = async () => { for (let t; (t = ts.shift()) !== undefined;) await renderStill({ composition, serveUrl, puppeteerInstance: browser, frame: Math.round(t * composition.fps), output: `chk/${t.toFixed(2).padStart(6, '0')}.png`, scale: Number(process.env.SCALE ?? 0.5) }); };
await Promise.all([next(), next(), next()]); await browser.close({ silent: true });
