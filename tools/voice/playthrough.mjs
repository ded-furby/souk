// Play the story and log every spoken line: when it starts, its recorded length, the chapter, and any overlap.
// usage: node tools/voice/playthrough.mjs [ff|rt] [chapter] [seconds] [base url]
//   ff = fast-forward the story clock (seconds of story); rt = real time.
// Needs the site served (default http://127.0.0.1:8765, e.g. python3 -m http.server 8765), or pass the live URL.
import { chromium } from '../jewellery/node_modules/playwright-core/index.mjs';

const [mode = 'ff', chapter = 'welcome', secs = '560', base = 'http://127.0.0.1:8765/'] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
await p.goto(`${base}?autoplay&chapter=${chapter}`);
await p.waitForFunction(() => window.__souk?.ready && window.__souk?.playing, null, { timeout: 120000 });
await p.evaluate(() => {
  const G = window.__souk.G, A = G.audio;
  window.__vo = [];
  const say = A.say.bind(A);
  A.say = async (id, text) => {
    const t0 = G.clock.time;
    const d = await say(id, text);
    window.__vo.push({ id, ch: G.director.chapter, t: +t0.toFixed(2), dur: d && +d.toFixed(2) });
    return d;
  };
});
if (mode === 'ff') for (let t = 0; t < +secs; t += 5) await p.evaluate(() => window.__souk.advance(5, 30));
else await p.waitForTimeout(+secs * 1000);
const vo = await p.evaluate(() => window.__vo);
let prevEnd = -1, overlaps = 0;
for (const v of vo) {
  const ov = v.t < prevEnd - 0.05;
  overlaps += ov;
  console.log(`${v.t.toFixed(1).padStart(7)}s  ${v.ch.padEnd(9)} ${v.id.padEnd(24)} ${v.dur ? v.dur.toFixed(2) + 's' : 'NO AUDIO'}${ov ? '  <-- OVERLAP' : ''}`);
  prevEnd = v.t + (v.dur || 0);
}
console.log(`${vo.length} lines spoken, ${vo.filter((v) => !v.dur).length} without audio, ${overlaps} overlaps; page errors: ${errs.length ? errs.join(' | ') : 'none'}`);
await b.close();
