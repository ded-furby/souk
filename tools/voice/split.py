#!/usr/bin/env python3
"""Cut one long narration recording into the game's per-line voice files (macOS: uses the built-in afconvert).

Record every line of one voice in a single take, in script order, with a clear pause between lines (the order is the
one in narration/SCRIPT.md). This finds the longest pauses, cuts there, trims each line, checks every piece's length
against its line's text, and writes assets/audio/vo_<id>.m4a.

    python3 tools/voice/split.py storyteller narration/source/storyteller-full.mp3
    python3 tools/voice/split.py genie narration/source/genie-full.mp3
    python3 tools/voice/split.py storyteller narration/source/storyteller-take2.mp3 --take=2
    node tools/voice/register.mjs && npm run build

--take=2 cuts a recording of only the lines marked `take: 2` in src/story.js (the world explainers), in their order.
--cuts=<file.json> uses word timings from a speech-to-text pass instead of guessing the cut points.

Add --dry to only print the cut list. A piece whose speaking rate is far from the others is flagged: that usually means
a cut landed inside a line (or two lines ran together), so listen to it before shipping.
"""
import array, json, os, subprocess, sys, tempfile, wave

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
GENIE_ORDER = ['welcome1', 'welcome2', 'gen_eager', 'welcome3', 'finale1', 'finale2', 'finale3', 'finale4', 'gen_awe', 'finale5', 'finale6']


def script_lines(voice, take=1):
    """[(id, text)] in recording order for 'storyteller' or 'genie', for one recording take."""
    js = (
        "import('./src/story.js').then(({LINES})=>{const fs=require('fs');const s=fs.readFileSync('src/app.js','utf8');"
        "const un={};for(const m of s.matchAll(/(welcome[1-3]|finale[1-6]): `([^`]+)`/g))un[m[1]]=m[2];"
        "console.log(JSON.stringify({LINES,un}))})"
    )
    d = json.loads(subprocess.check_output(['node', '-e', js], cwd=ROOT))
    if voice == 'storyteller':
        return [(k, v['text']) for k, v in d['LINES'].items() if v['who'] == 'nar' and v.get('take', 1) == take]
    text = {**{k: v['text'] for k, v in d['LINES'].items()}, **d['un']}
    return [(k, text[k]) for k in GENIE_ORDER]


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    dry = '--dry' in sys.argv
    voice, src = args[0], args[1]
    take = int(next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--take=')), 1))
    lines = script_lines(voice, take)
    tmp = tempfile.mkdtemp(prefix='souk-vo-')
    wav = os.path.join(tmp, 'full.wav')
    subprocess.check_call(['afconvert', '-f', 'WAVE', '-d', 'LEI16@24000', '-c', '1', src, wav])
    with wave.open(wav) as w:
        sr = w.getframerate()
        pcm = array.array('h', w.readframes(w.getnframes()))

    # loudness per 10 ms frame
    hop = sr // 100
    rms = []
    for i in range(0, len(pcm) - hop, hop):
        seg = pcm[i:i + hop]
        rms.append((sum(x * x for x in seg) / hop) ** 0.5)
    loud = sorted(rms)[int(len(rms) * 0.95)]
    th = max(loud * 0.045, 60)  # ~ -27 dB under the loud parts
    quiet = [r < th for r in rms]

    # quiet runs inside the speech, longest first
    first = quiet.index(False)
    last = len(quiet) - 1 - quiet[::-1].index(False)
    runs, i = [], first
    while i <= last:
        if quiet[i]:
            j = i
            while j <= last and quiet[j]:
                j += 1
            runs.append((j - i, i, j))
            i = j
        else:
            i += 1
    need = len(lines) - 1
    runs = [r for r in runs if r[0] >= 12]  # pauses of at least 0.12 s can separate lines
    if len(runs) < need:
        sys.exit(f'Only {len(runs)} pauses found for {len(lines)} lines — record with clearer pauses between lines.')

    # Pick the cut points by matching the script, not just by pause length: a line's length should follow its text
    # (a steady speaking pace), and a longer pause is a likelier line break. Dynamic programming over the ordered
    # pauses finds the set of cuts that fits every line best; it copes with recordings where the gaps between lines
    # are no longer than the pauses inside them.
    import math
    cand = sorted(runs, key=lambda r: r[1])
    pos = [first] + [(s + e) // 2 for _, s, e in cand] + [last + 1]
    plen = [0] + [n for n, _, _ in cand] + [0]
    chars = [max(8, len(t)) for _, t in lines]
    per_char = (last + 1 - first) / sum(chars)
    exp = [c * per_char for c in chars]
    M, INF = len(pos), float('inf')

    def seg_cost(k, a, b):
        return math.log(max(1, pos[b] - pos[a]) / exp[k]) ** 2

    def cut_bonus(j):
        return -0.35 * math.log(plen[j] / 25) if 0 < j < M - 1 else 0

    best = [[INF] * M for _ in range(len(lines) + 1)]
    back = [[-1] * M for _ in range(len(lines) + 1)]
    best[0][0] = 0
    for k in range(len(lines)):
        for a in range(M):
            if best[k][a] == INF:
                continue
            for b in range(a + 1, M):
                if (k == len(lines) - 1) != (b == M - 1):
                    continue
                c = best[k][a] + seg_cost(k, a, b) + cut_bonus(b)
                if c < best[k + 1][b]:
                    best[k + 1][b], back[k + 1][b] = c, a
    idx, b = [], M - 1
    for k in range(len(lines), 0, -1):
        idx.append(b)
        b = back[k][b]
    idx = idx[::-1][:-1]
    used = [plen[j] for j in idx]
    weakest = min(used) / 100
    next_longest = max([plen[j] for j in range(1, M - 1) if j not in idx] or [0]) / 100
    bounds = [first] + [pos[j] for j in idx] + [last + 1]

    # --cuts <file.json>: word timings from a speech-to-text pass ({voice: [[end of line, start of next line], ...]},
    # seconds) override the guess above. Each cut goes in the quietest stretch between those two words.
    cut_file = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--cuts=')), None)
    if cut_file:
        pairs = json.load(open(cut_file))[voice]
        if len(pairs) != need:
            sys.exit(f'{cut_file} has {len(pairs)} cuts for {voice}; expected {need}.')
        cuts = []
        for end, start in pairs:
            a, b = int(end * 100) - 8, int(start * 100) + 8
            span = [(rms[i], i) for i in range(max(first, a), min(last, b))] or [(0, (a + b) // 2)]
            lo = min(r for r, _ in span)
            calm = [i for r, i in span if r <= lo * 1.5 + 1]
            cuts.append((calm[0] + calm[-1]) // 2)
        bounds = [first] + cuts + [last + 1]
        weakest = min(p[1] - p[0] for p in pairs)
        next_longest = 0

    pieces = []
    for k, (lid, text) in enumerate(lines):
        a, b = bounds[k], bounds[k + 1]
        while a < b and quiet[a]:
            a += 1
        while b > a and quiet[b - 1]:
            b -= 1
        a, b = max(0, a - 12), min(len(rms), b + 25)  # keep a breath before, a little air after
        pieces.append((lid, text, a, b))
    rates = [len(t) / ((b - a) / 100) for _, t, a, b in pieces]
    med = sorted(rates)[len(rates) // 2]

    print(f'{voice}: {len(lines)} lines, {len(pcm) / sr:.1f}s; shortest pause used {weakest:.2f}s, longest pause not used {next_longest:.2f}s')
    flagged = 0
    for (lid, text, a, b), rate in zip(pieces, rates):
        off = rate / med
        flag = '  <-- check' if off < 0.6 or off > 1.6 else ''
        flagged += bool(flag)
        print(f'  {lid:24s} {(b - a) / 100:5.2f}s  {off:4.2f}x  {text[:60]}{flag}')
    if dry:
        return
    out = os.path.join(ROOT, 'assets', 'audio')
    for lid, _, a, b in pieces:
        part = os.path.join(tmp, lid + '.wav')
        with wave.open(part, 'wb') as w:
            w.setnchannels(1), w.setsampwidth(2), w.setframerate(sr)
            w.writeframes(pcm[a * hop:b * hop].tobytes())
        for old in ('mp3', 'wav', 'ogg', 'm4a'):
            p = os.path.join(out, f'vo_{lid}.{old}')
            os.path.exists(p) and os.remove(p)
        subprocess.check_call(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '64000', part, os.path.join(out, f'vo_{lid}.m4a')])
    print(f'Wrote {len(pieces)} files to assets/audio' + (f' — {flagged} flagged, listen to those.' if flagged else '.'))


if __name__ == '__main__':
    main()
