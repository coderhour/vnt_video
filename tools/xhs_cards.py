#!/usr/bin/env python3
"""Xiaohongshu image-note cards (studio/src/XhsCards.tsx) -> xhs/<note>/NN.png.

  python3 tools/xhs_cards.py [note-id]

1. For each formula video in the note, grabs its 总结 frame (the last summary line, captions off) into
   studio/public/xhs/<slug>.png (skipped if it exists; delete it to redo).
2. Renders every `xhs-<note>-NN` composition (CN brand; a `-en` note keeps the full logo) into xhs/<note>/NN.png.
"""
import json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STUDIO = ROOT / 'studio'


def still(comp, out, frame=0, props=None):
    cmd = ['npx', 'remotion', 'still', 'src/index.ts', comp, str(out), f'--frame={frame}',
           '--props=' + json.dumps({'cn': True, **(props or {})})]
    subprocess.run(cmd, cwd=STUDIO, check=True, stdout=subprocess.DEVNULL)


def summary_frame(slug):
    t = json.loads((STUDIO / 'public' / slug / 'timeline.json').read_text())
    s = next(s for s in t['scenes'] if s['id'] == 'summary')
    return s['from'] + s['lines'][-1]['from'] - 5  # everything on screen, before the outro


def main():
    want = sys.argv[1] if len(sys.argv) > 1 else None
    src = (STUDIO / 'src' / 'XhsCards.tsx').read_text()
    for slug in sorted(set(re.findall(r"slug: '([^']+)'", src))):  # ponytail: all notes' slugs, cached anyway
        out = STUDIO / 'public' / 'xhs' / f'{slug}.png'
        if not out.exists():
            out.parent.mkdir(parents=True, exist_ok=True)
            print('summary', slug)
            still(slug, out, summary_frame(slug), {'nocap': True})
    comps = subprocess.run(['npx', 'remotion', 'compositions', 'src/index.ts'], cwd=STUDIO, check=True,
                           capture_output=True, text=True).stdout
    for note, nn in re.findall(r'^xhs-(.+)-(\d\d)\s', comps, re.M):
        if want and note != want:
            continue
        out = ROOT / 'xhs' / note / f'{nn}.png'
        out.parent.mkdir(parents=True, exist_ok=True)
        print('card', note, nn)
        still(f'xhs-{note}-{nn}', out, props={'cn': False} if note.endswith('-en') else None)  # -en notes: Instagram / Facebook, full logo


if __name__ == '__main__':
    main()
