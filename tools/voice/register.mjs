// Register narration recordings with the game.
//
// Put one file per line in assets/audio, named vo_<line id>.mp3 (or .m4a / .ogg / .wav), e.g. vo_nar_welcome_1.mp3,
// then run:   node tools/voice/register.mjs
// It adds every recording to assets/audio/manifest.json (the game times subtitles and story beats to each file's
// real length), drops entries whose file is gone, and lists the lines that still have no recording.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const dir = path.join(root, 'assets/audio');
const manifestPath = path.join(dir, 'manifest.json');
const { LINES } = await import(path.join(root, 'src/story.js'));

// The Genie's original lines live in src/app.js; they take recordings the same way.
const GENIE = ['welcome1', 'welcome2', 'welcome3', 'finale1', 'finale2', 'finale3', 'finale4', 'finale5', 'finale6'];
const ids = [...Object.keys(LINES), ...GENIE];

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const files = fs.readdirSync(dir).filter((f) => /^vo_.+\.(mp3|m4a|ogg|wav)$/i.test(f));

let added = 0, removed = 0;
for (const key of Object.keys(manifest)) {
  if (key.startsWith('vo_') && !files.includes(manifest[key].file)) delete manifest[key], removed++;
}
const unknown = [];
for (const file of files) {
  const key = file.replace(/\.[^.]+$/, '');
  if (!ids.includes(key.slice(3))) unknown.push(file);
  if (!manifest[key] || manifest[key].file !== file) added++;
  manifest[key] = { file, loop: false, type: 'voice', ...(manifest[key]?.volume ? { volume: manifest[key].volume } : {}) };
}

// Rewrite only when something changed, so a no-op run leaves the file (and git) untouched.
if (added || removed) fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');

const missing = ids.filter((id) => !files.some((f) => f.replace(/\.[^.]+$/, '') === `vo_${id}`));
console.log(`${files.length} recording(s) registered (${added} new or changed, ${removed} removed).`);
if (unknown.length) console.log(`Not a line in the script (check the name): ${unknown.join(', ')}`);
console.log(missing.length ? `Still to record (${missing.length}): ${missing.join(', ')}` : 'Every line has a recording.');
