// Measure z-fighting / shimmer at fixed viewpoints: hold the camera at a pose, sway it by a couple of millimetres
// each frame (like a head in a headset), and count the pixels whose brightness jumps sharply between frames.
// Real flicker scores high; a still, solid surface scores ~0.
// usage: node tools/zflicker.mjs [base url ...]   (default http://127.0.0.1:8765/)
// NEAR=0.004 node tools/zflicker.mjs …  shrinks the camera's near plane, squeezing depth precision the way a weaker GPU
// or a headset's depth buffer would, so surfaces that are too close together start to fight.
import { chromium } from './jewellery/node_modules/playwright-core/index.mjs';

const bases = process.argv.slice(2).length ? process.argv.slice(2) : ['http://127.0.0.1:8765/'];
// name, chapter, [x, z], yaw, pitch
const POSES = [
  ['entrance rugs (game start)', 'welcome', [0, 12.6], 0, -0.45],
  ['first-room threshold', 'souk', [0, 3.6], 0, -0.5],
  ['first stall rugs (right)', 'souk', [0.2, -0.6], -0.95, -0.45],
  ['first stall rugs (left)', 'souk', [-0.2, -0.6], 0.95, -0.45],
];
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const base of bases) {
  for (const [name, chapter, [x, z], yaw, pitch] of POSES) {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } });
    try {
    await p.goto(`${base}?autoplay&chapter=${chapter}&quality=high&dpr=1`, { timeout: 240000 });
    await p.waitForFunction(() => window.__souk?.ready && window.__souk?.playing, null, { timeout: 240000 });
    const r = await p.evaluate(async ([x, z, yaw, pitch, near]) => {
      const G = window.__souk.G, R = G.renderer, cv = R.domElement;
      G.autopilot?.stop?.(); G.player.frozen = true;
      if (near) { G.camera.near = near; G.camera.updateProjectionMatrix(); }
      const c = document.createElement('canvas'); c.width = 192; c.height = 108;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      let prev = null, flips = [], grab = false;
      const render = R.render.bind(R);
      R.render = (s, cam) => { render(s, cam); if (grab) { grab = false; ctx.drawImage(cv, 0, 0, 192, 108); const d = ctx.getImageData(0, 0, 192, 108).data, y = new Float32Array(192 * 108);
        for (let i = 0; i < y.length; i++) y[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
        if (prev) { let n = 0; for (let i = 0; i < y.length; i++) if (Math.abs(y[i] - prev[i]) > 28) n++; flips.push(n); } prev = y; } };
      const pose = (k) => { G.player.teleport(x, z, yaw); G.player.attention = null; G.player.yaw = yaw; G.player.pitch = pitch; G.camera.position.y = 1.62 + 0.002 * Math.sin(k * 2.1); };
      pose(0); await window.__souk.advance(1.5, 30);
      for (let k = 0; k < 40; k++) { pose(k); grab = true; await window.__souk.advance(1 / 30, 30); }
      flips.sort((a, b) => a - b);
      return { mean: Math.round(flips.reduce((a, b) => a + b, 0) / flips.length), max: flips[flips.length - 1] };
    }, [x, z, yaw, pitch, +(process.env.NEAR || 0)]);
    console.log(`${base.padEnd(24)} ${name.padEnd(30)} flickering pixels per frame: mean ${String(r.mean).padStart(4)}, worst ${r.max}`);
    } catch (e) {
      console.log(`${base.padEnd(24)} ${name.padEnd(30)} could not measure (${e.message.split('\n')[0]})`);
    }
    await p.close();
  }
}
await b.close();
