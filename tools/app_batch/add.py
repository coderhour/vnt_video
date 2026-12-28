#!/usr/bin/env python3
"""add.py SLUG QUESTION_ID PARENT|- : claim a slug for a new script in videos.json (locked: many agents run this at once)."""
import fcntl, json, os, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
slug, question, parent = sys.argv[1:]
if not re.fullmatch(r'\d{4}-\d\d-\d\d-[a-z0-9]+(-[a-z0-9]+)*', slug): sys.exit('bad slug')
if not re.fullmatch(r'\w+:c\d+-\d+', question): sys.exit('bad question id')
if parent != '-' and not (ROOT / 'studio/src/videos' / parent).is_dir(): sys.exit(f'no such parent: {parent}')
(ROOT / 'studio/out/app_batch').mkdir(parents=True, exist_ok=True)
with open(ROOT / 'studio/out/app_batch/videos.lock', 'w') as lock:
    fcntl.flock(lock, fcntl.LOCK_EX)
    f = HERE / 'videos.json'
    d = json.loads(f.read_text())
    mine = [s for s, v in d.items() if v['question'] == question]
    if mine: sys.exit(f'question already claimed by {mine[0]}')
    if slug in d or (ROOT / 'videos' / slug).exists() or (ROOT / 'studio/src/videos' / slug).exists(): sys.exit('slug taken: pick another name')
    d[slug] = {'question': question, 'parent': parent}
    tmp = f.with_suffix('.tmp')
    tmp.write_text('{\n' + ',\n'.join(f'{json.dumps(s)}: {json.dumps(v)}' for s, v in d.items()) + '\n}\n')
    os.replace(tmp, f)
print('claimed', slug)
