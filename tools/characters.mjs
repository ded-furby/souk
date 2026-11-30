// Close-up screenshots of the Monkey and the Genie inside the real game, for judging their look.
// usage: node tools/characters.mjs <outDir> [--chapter souk] [--who monkey,genie]
// Needs the site served at http://127.0.0.1:8765 (python3 -m http.server 8765).
import { chromium } from './jewellery/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i < 0 ? d : args[i + 1]; };
const out = path.resolve(args[0] || 'characters');
const chapter = opt('chapter', 'souk');
const who = opt('who', 'monkey,genie').split(',');
fs.mkdirSync(out, { recursive: true });

const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
await p.goto(`http://127.0.0.1:8765/?autoplay&chapter=${chapter}&quality=high`);
await p.waitForFunction(() => window.__souk?.ready && window.__souk?.playing, null, { timeout: 90000 });
await p.evaluate(async () => { const G = window.__souk.G; G.autopilot?.stop?.(); await window.__souk.advance(2, 30); });
// INJECT=<js> runs in the page first (for trying a look before changing the code).
if (process.env.INJECT) await p.evaluate(process.env.INJECT);
// Hide the fade veil, letterbox and HUD so only the 3D view is shot.
await p.addStyleTag({ content: '#veil,#letterbox,#hud{display:none!important}' });

// [name, angle around the subject from its front (deg), distance (m), zoom, aim height (m)]
const SHOTS = {
  monkey: [['front', 0, 1.6, 2.4, 0.32], ['face', 10, 0.9, 2.6, 0.42], ['threeq', 40, 1.6, 2.4, 0.32]],
  genie: [['front', 0, 3.2, 1.3, 1.25], ['face', 0, 1.6, 1.9, 1.75], ['threeq', 35, 3.0, 1.3, 1.25]],
};
for (const w of who) {
  if (w === 'genie')
    await p.evaluate(async () => {
      const G = window.__souk.G, g = G.genie, m = G.monkey, P = G.player.position;
      const at = m.root.position.clone(); at.x += 1.4; at.z -= 1.2;
      g.appear(at.clone().setY(at.y + 0.4)); // her base hovers above the floor, as in the story
      await window.__souk.advance(5, 30);
    });
  for (const [name, deg, dist, zoom, aim] of SHOTS[w]) {
    await p.evaluate(async ([w, deg, dist, zoom, aim]) => {
      const G = window.__souk.G, c = w === 'genie' ? G.genie : G.monkey, pos = c.root.position;
      const stand = () => {
        const a = c.yaw + (deg * Math.PI) / 180, x = pos.x + Math.sin(a) * dist, z = pos.z + Math.cos(a) * dist;
        G.player.teleport(x, z, Math.atan2(-(pos.x - x), -(pos.z - z)));
        G.player.attention = null;
        const eye = G.player.head(pos.clone());
        G.player.pitch = Math.atan2(pos.y + aim - eye.y, Math.hypot(pos.x - eye.x, pos.z - eye.z));
      };
      if (w === 'monkey') G.monkey.walkId++, (G.monkey.moving = false);
      stand(); await window.__souk.advance(1.2, 30); stand();
      G.camera.zoom = zoom; G.camera.updateProjectionMatrix();
      await window.__souk.advance(2 / 30, 30);
    }, [w, deg, dist, zoom, aim]);
    await p.screenshot({ path: path.join(out, `${w}-${name}.png`), clip: { x: 340, y: 60, width: 600, height: 600 } });
  }
  await p.evaluate(() => { const G = window.__souk.G; G.camera.zoom = 1; G.camera.updateProjectionMatrix(); });
}
console.log(errs.length ? 'PAGE ERRORS:\n' + errs.join('\n') : 'no page errors');
await b.close();
