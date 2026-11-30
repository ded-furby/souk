// Render cost at a few points along the souk lane: triangles and draw calls per frame, plus a souk overview shot.
// usage: node tools/budget.mjs [outDir]   (site served at http://127.0.0.1:8765)
import { chromium } from './jewellery/node_modules/playwright-core/index.mjs';
const out = process.argv[2];
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.goto('http://127.0.0.1:8765/?autoplay&chapter=souk&quality=high');
await p.waitForFunction(() => window.__souk?.ready && window.__souk?.playing, null, { timeout: 90000 });
await p.addStyleTag({ content: '#veil,#letterbox,#hud{display:none!important}' });
const spots = [[0, 0.5, 0], [0, -6, 0], [0, -12, 0], [0, -20, 0], [0, -30, 0], [0, -6, Math.PI / 2], [0, -18, -Math.PI / 2]];
const rows = [];
for (const [i, [x, z, yaw]] of spots.entries()) {
  const r = await p.evaluate(async ([x, z, yaw]) => {
    const G = window.__souk.G, R = G.renderer; G.autopilot?.stop?.();
    G.player.teleport(x, z, yaw); G.player.attention = null; G.player.pitch = -0.02;
    await window.__souk.advance(0.5, 30);
    R.info.autoReset = false; R.info.reset(); await window.__souk.advance(1 / 30, 30);
    const o = { calls: R.info.render.calls, tris: R.info.render.triangles }; R.info.autoReset = true; return o;
  }, [x, z, yaw]);
  rows.push({ at: [x, z, +yaw.toFixed(2)], ...r });
  if (out) await p.screenshot({ path: `${out}/souk-${i}.png` });
}
console.log(JSON.stringify(rows));
await b.close();
