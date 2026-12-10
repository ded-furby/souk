// Capture the frames around every visible flicker in a chapter, for diagnosis.
// Plays the chapter on autopilot in real time; whenever the whole-frame brightness jumps by more than --th between two
// consecutive frames, it saves the two frames before, the frame of the jump and the one after, plus a heat-map of
// where the jump happened (bright = changed), with a JSON line of the renderer's state for each.
// usage: node tools/flicker-frames.mjs <outDir> --chapter souk [--secs 25] [--th 2.5] [--max 6] [--dpr 1]
// Needs the site served at http://127.0.0.1:8765 (python3 -m http.server 8765).
import { chromium } from './jewellery/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i < 0 ? d : args[i + 1]; };
const out = path.resolve(args[0] || 'flicker-frames');
const chapter = opt('chapter', 'souk'), secs = +opt('secs', 25), th = +opt('th', 2.5), max = +opt('max', 6), dpr = +opt('dpr', 1);
fs.mkdirSync(out, { recursive: true });

const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: dpr });
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
await p.goto(`http://127.0.0.1:8765/?autoplay&chapter=${chapter}&quality=high&dpr=${dpr}`);
await p.waitForFunction(() => window.__souk?.ready && window.__souk?.playing, null, { timeout: 90000 });
await p.addStyleTag({ content: '#veil,#letterbox,#hud{display:none!important}' });
await p.evaluate(([th, max]) => {
  const G = window.__souk.G, R = G.renderer, cv = R.domElement, W = 480, H = 270;
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const ring = [mk(), mk(), mk()];  // the last three frames, oldest first
  const lum = mk().getContext('2d', { willReadFrequently: true }); lum.canvas.width = 64; lum.canvas.height = 36;
  const st = (window.__ff = { events: [], prevY: null, wait: null, lastAt: -1e9, t0: G.clock.time });
  const Y = (c) => { lum.drawImage(c, 0, 0, 64, 36); const d = lum.getImageData(0, 0, 64, 36).data; let y = 0; for (let i = 0; i < d.length; i += 4) y += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; return y / 2304; };
  const state = () => ({
    t: +(G.clock.time - st.t0).toFixed(3), chapter: G.director.chapter,
    cam: G.camera.getWorldPosition(G.camera.position.clone()).toArray().map((v) => +v.toFixed(3)),
    yaw: +G.player.yaw.toFixed(4), pitch: +G.player.pitch.toFixed(4), exposure: +R.toneMappingExposure.toFixed(3),
    dpr: +R.getPixelRatio().toFixed(2), pool: G.world.pool.map((l) => +l.intensity.toFixed(2)),
    visible: [...(G.world.visible || [])].join(','),
  });
  const diff = (a, b2) => {
    const c = mk(), x = c.getContext('2d'), A = a.getContext('2d').getImageData(0, 0, W, H).data, B = b2.getContext('2d').getImageData(0, 0, W, H).data;
    const img = x.createImageData(W, H);
    for (let i = 0; i < A.length; i += 4) {
      const d = Math.min(255, (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2])) * 3);
      img.data[i] = d; img.data[i + 1] = d * 0.6; img.data[i + 2] = 0; img.data[i + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    return c.toDataURL('image/png');
  };
  const render = R.render.bind(R);
  let pending = false;
  R.render = (s, c) => {
    render(s, c);
    if (pending) return;
    pending = true;
    queueMicrotask(() => {
      pending = false;
      const f = ring.shift(); f.getContext('2d').drawImage(cv, 0, 0, W, H); ring.push(f);
      const y = Y(f), now = state();
      if (st.wait) { // the frame after a jump: finish the event
        st.wait.after = f.toDataURL('image/jpeg', 0.8); st.wait.stateAfter = now; st.wait.yAfter = +y.toFixed(2);
        st.events.push(st.wait); st.wait = null;
      } else if (st.prevY != null && Math.abs(y - st.prevY) > th && st.events.length < max && now.t - st.lastAt > 0.8) {
        st.lastAt = now.t;
        st.wait = { t: now.t, dy: +(y - st.prevY).toFixed(2), y: [+st.prevY.toFixed(2), +y.toFixed(2)], state: now,
          frames: ring.map((r) => r.toDataURL('image/jpeg', 0.8)), heat: diff(ring[1], ring[2]) };
      }
      st.prevY = y;
    });
  };
}, [th, max]);
await p.mouse.move(480, 270);
await p.waitForTimeout(secs * 1000);
const ev = await p.evaluate(() => window.__ff.events);
const log = [];
ev.forEach((e, i) => {
  const n = String(i).padStart(2, '0');
  e.frames.forEach((d, k) => fs.writeFileSync(path.join(out, `${chapter}-${n}-${['a', 'b', 'c'][k]}.jpg`), Buffer.from(d.split(',')[1], 'base64')));
  fs.writeFileSync(path.join(out, `${chapter}-${n}-d.jpg`), Buffer.from(e.after.split(',')[1], 'base64'));
  fs.writeFileSync(path.join(out, `${chapter}-${n}-heat.png`), Buffer.from(e.heat.split(',')[1], 'base64'));
  log.push({ event: `${chapter}-${n}`, t: e.t, dy: e.dy, brightness: [...e.y, e.yAfter], state: e.state, stateAfter: e.stateAfter });
});
fs.writeFileSync(path.join(out, `${chapter}-events.json`), JSON.stringify(log, null, 1));
console.log(`${chapter}: ${ev.length} flicker event(s) saved to ${out}` + (errs.length ? `; page errors: ${errs.join(' | ')}` : ''));
await b.close();
