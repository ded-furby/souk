#!/usr/bin/env python3
"""Word-accurate cut points for tools/voice/split.py, and a check of the finished line files, using Whisper.

Narration takes often have pauses between lines no longer than the pauses inside them, so cutting by silence alone
can slip a sentence. This transcribes the take with word timings, matches the words to the script, and writes for
every line boundary [end of the line's last word, start of the next line's first word] in seconds.

Needs faster-whisper (offline; the model downloads once):
    python3 -m venv /tmp/vo-venv && /tmp/vo-venv/bin/pip install faster-whisper

    /tmp/vo-venv/bin/python tools/voice/align.py cuts storyteller narration/source/storyteller-take2.mp3 narration/source/cuts-storyteller-take2.json --take=2
    python3 tools/voice/split.py storyteller narration/source/storyteller-take2.mp3 --take=2 --cuts=narration/source/cuts-storyteller-take2.json
    /tmp/vo-venv/bin/python tools/voice/align.py check storyteller --take=2      # transcribe each vo_*.m4a and compare
"""
import difflib, json, os, re, subprocess, sys
from faster_whisper import WhisperModel

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
GENIE = ['welcome1', 'welcome2', 'gen_eager', 'welcome3', 'finale1', 'finale2', 'finale3', 'finale4', 'gen_awe', 'finale5', 'finale6']
# spellings Whisper uses for words in this script
SAME = {'souk': {'sook', 'suk', 'sukh', 'souq'}, 'centre': {'center'}, 'mould': {'mold'}, 'traveller': {'traveler'},
        "craftsmen's": {"craftsman's", 'craftsmen', 'craftsmens'}, 'potluri': {'patluri', 'kavyapotluri'},
        'jewellers': {'jewelers'}, 'armour': {'armor'}, 'ahh': {'ah', 'aah'}, 'ha': {'huh', 'hah'}}
CANON = {v: k for k, vs in SAME.items() for v in vs}


def lines_for(voice, take):
    js = ("import('./src/story.js').then(({LINES})=>{const fs=require('fs');const s=fs.readFileSync('src/app.js','utf8');"
          "const un={};for(const m of s.matchAll(/(welcome[1-3]|finale[1-6]): `([^`]+)`/g))un[m[1]]=m[2];"
          "console.log(JSON.stringify({LINES,un}))})")
    d = json.loads(subprocess.check_output(['node', '-e', js], cwd=ROOT))
    if voice == 'storyteller':
        return [(k, v['text']) for k, v in d['LINES'].items() if v['who'] == 'nar' and v.get('take', 1) == take]
    t = {**{k: v['text'] for k, v in d['LINES'].items()}, **d['un']}
    return [(k, t[k]) for k in GENIE]


def words(s):
    return [CANON.get(w, w) for w in re.sub(r"[^a-z']+", ' ', s.lower()).split()]


def cuts(model, voice, src, out, take):
    lines = lines_for(voice, take)
    script, owner = [], []
    for i, (_, text) in enumerate(lines):
        for w in words(text):
            script.append(w), owner.append(i)
    segs, _ = model.transcribe(src, beam_size=5, language='en', word_timestamps=True)
    heard = [(w, x.start, x.end) for s in segs for x in s.words for w in words(x.word)]
    first, last = [None] * len(lines), [None] * len(lines)
    for a, b, n in difflib.SequenceMatcher(None, script, [h[0] for h in heard], autojunk=False).get_matching_blocks():
        for j in range(n):
            li, (_, st, en) = owner[a + j], heard[b + j]
            first[li] = st if first[li] is None else min(first[li], st)
            last[li] = en if last[li] is None else max(last[li], en)
    missing = [lines[i][0] for i in range(len(lines)) if first[i] is None]
    if missing:
        sys.exit(f'No words matched for {missing}: is this the right take, in the script order?')
    bounds = [[last[i], first[i + 1]] for i in range(len(lines) - 1)]
    json.dump({voice: bounds}, open(out, 'w'))
    bad = [lines[i][0] for i, (a, b) in enumerate(bounds) if b < a]
    print(f'{len(lines)} lines aligned, {len(bounds)} cuts written to {out}' + (f'; overlapping: {bad}' if bad else ''))


def check(model, voice, take):
    lines = lines_for(voice, take)
    ok = 0
    for lid, text in lines:
        f = os.path.join(ROOT, 'assets', 'audio', f'vo_{lid}.m4a')
        segs, _ = model.transcribe(f, beam_size=5, language='en')
        heard = ' '.join(s.text.strip() for s in segs)
        r = difflib.SequenceMatcher(None, words(text), words(heard)).ratio()
        ok += r >= 0.8
        print(f'{lid:24s} {r:4.2f}  {heard}' + ('' if r >= 0.8 else '   <-- MISMATCH'))
    print(f'{ok}/{len(lines)} lines match their script.')


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    take = int(next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--take=')), 1))
    model = WhisperModel('base.en', device='cpu', compute_type='int8')
    if args[0] == 'cuts':
        cuts(model, args[1], args[2], args[3], take)
    else:
        check(model, args[1], take)
