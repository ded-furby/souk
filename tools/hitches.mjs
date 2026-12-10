// Find stalls: play the story in real time and log every frame slower than --ms (default 80), with the chapter,
// player position, the areas shown, and whether a new area or object had just become visible.
// usage: node tools/hitches.mjs [--chapter welcome] [--secs 150] [--ms 80]   (site served at http://127.0.0.1:8765)
import { chromium } from './jewellery/node_modules/playwright-core/index.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i < 0 ? d : args[i + 1]; };
const chapter = opt('chapter', 'welcome'), secs = +opt('secs', 150), ms = +opt('ms', 80);
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
await p.goto(`http://127.0.0.1:8765/?autoplay&chapter=${chapter}&quality=high`, { timeout: 240000 });
await p.waitForFunction(() => window.__souk?.ready && window.__souk?.playing, null, { timeout: 240000 });
await p.evaluate((ms) => {
  const G = window.__souk.G, R = G.renderer;
  const st = (window.__h = { slow: [], frames: 0, t0: performance.now(), last: performance.now(), vis: '', genie: false });
  const tick = () => {
    const now = performance.now(), dt = now - st.last;
    st.last = now; st.frames++;
    const vis = [...(G.world.visible || [])].join(','), genie = G.genie.root.visible;
    if (dt > ms) st.slow.push({ at: +((now - st.t0) / 1000).toFixed(1), ms: Math.round(dt), chapter: G.director.chapter,
      z: +G.player.position.z.toFixed(1), areas: vis, newAreas: vis !== st.vis, genieAppeared: genie && !st.genie,
      programs: R.info.programs?.length, textures: R.info.memory.textures, geometries: R.info.memory.geometries });
    st.vis = vis; st.genie = genie;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}, ms);
await p.mouse.move(640, 360);
await p.waitForTimeout(secs * 1000);
const h = await p.evaluate(() => window.__h);
for (const s of h.slow) console.log(JSON.stringify(s));
console.log(`${h.frames} frames in ${secs}s; ${h.slow.length} slower than ${ms} ms; page errors: ${errs.length ? errs.join(' | ') : 'none'}`);
await b.close();
