#!/usr/bin/env python3
"""Turn finished scripts into app-only explainers (no mp4). How to run a batch: README.md.
batch.py todo [--level 4|5] [--part 1/2] [--limit 20]   scripted videos without a Composition.tsx (part = split between machines)
batch.py show SLUG                                      question id, parent video, voice state
batch.py voice SLUG…  [env PAR=4]                       record + check the voice, name check, words.json
batch.py check SLUG…  [env PAR=4]                       last check: every line's scene renders, verify.py, review, meta.json;
                                                        also renders each Thumb to videos/<slug>/poster.jpg
State and logs: studio/out/app_batch/ (gitignored)."""
import argparse, json, os, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
PUB, SRC, OUT = ROOT / 'studio/public', ROOT / 'studio/src/videos', ROOT / 'studio/out/app_batch'
SCRIPTS = ROOT / '.claude/skills/math-explainer/scripts'
SFX = PUB / '2026-11-19-2a3b4c-by-9/sfx'
CHAPTER = re.compile(r'^\d+:\d\d .+$')
LIST = json.loads((HERE / 'videos.json').read_text())


def load(p): return json.loads(Path(p).read_text())


def run(*cmd, **kw):
    r = subprocess.run([str(c) for c in cmd], cwd=kw.pop('cwd', ROOT), capture_output=True, text=True, **kw)
    return r.returncode, r.stdout + '\n' + r.stderr


def todo(level=None, part='1/1', limit=None):
    s = [x for x in sorted(LIST) if (SRC / x / 'narration.json').exists() and not (SRC / x / 'Composition.tsx').exists()]
    if level: s = [x for x in s if f'(Level {level} of 5)' in load(ROOT / f'videos/{x}/meta.json')['description']]
    i, n = map(int, part.split('/'))
    assert 1 <= i <= n, '--part is 1/2, 2/2, …'
    # split by position in the full list, so the parts stay the same while videos get built
    order = {x: k for k, x in enumerate(sorted(LIST))}
    return [x for x in s if order[x] % n == i - 1][:limit]


def misses(o):
    return [b.split('\n')[0] for b in re.split(r'(?:^|\n)(?:\([^\n]*\)\n)?script: ', o)[1:] if '\nMISMATCH' in b]


def voice(s):
    ok, bad, log = (OUT / f'voice/{s}.{e}' for e in ('ok', 'bad', 'log'))
    if ok.exists(): return s, 'done before (narration changed? delete ' + str(ok) + ')'
    ok.parent.mkdir(parents=True, exist_ok=True)
    d, src = PUB / s, PUB / LIST[s]['parent']
    (d / 'audio').mkdir(parents=True, exist_ok=True)
    if src != PUB / '-':  # lines shared with the parent aren't recorded again, if its clips are on this machine
        for f in (src / 'audio').glob('*.wav'):
            if not (d / 'audio' / f.name).exists(): shutil.copy2(f, d / 'audio')
        if (src / 'checked.json').exists():
            old = load(d / 'checked.json') if (d / 'checked.json').exists() else []
            (d / 'checked.json').write_text(json.dumps(sorted(set(old) | set(load(src / 'checked.json')))))
    if not (d / 'sfx').is_dir(): shutil.copytree(src / 'sfx' if src != PUB / '-' and (src / 'sfx').is_dir() else SFX, d / 'sfx')
    left = ['tts failed']
    for rnd in range(4):
        c, o = run('python3', SCRIPTS / 'tts.py', s, '--check')
        log.write_text(o)
        if c == 0 and 'all lines match' in o: left = []; break
        miss = misses(o)
        left = miss or [o[-400:]]
        if rnd < 3 and miss:  # a repeated mismatch is the clip, not the transcriber: record that line again
            files = {l['text']: l['file'] for q in load(d / 'timeline.json')['scenes'] for l in q['lines']}
            for t in miss:
                if files.get(t, '').startswith(s + '/'): (PUB / files[t]).unlink(missing_ok=True)
    c, o = run('python3', SCRIPTS / 'name_check.py', s)
    if c: left.append('name_check: ' + o[-300:])
    c, w = run('python3', HERE / 'words.py', s)
    if c: left.append('words: ' + w[-300:])
    log.write_text(log.read_text() + '\n=== name_check\n' + o + '\n=== words\n' + w)
    if left:
        bad.write_text(json.dumps(left, indent=1, ensure_ascii=False))
        return s, 'BAD ' + str(left)
    used = {Path(l['file']).name for q in load(d / 'timeline.json')['scenes'] for l in q['lines']}
    for f in (d / 'audio').glob('*.wav'):  # the parent's clips this video doesn't use
        if f.name not in used: f.unlink()
    bad.unlink(missing_ok=True)
    ok.write_text('ok')
    return s, 'ok' + (' (WARNING: no whisper venv, word timings are estimates: README.md)' if 'whisper unavailable' in w else '')


def check(s):
    issues, d = [], OUT / 'check' / s
    if not (SRC / s / 'Composition.tsx').exists(): return s, ['no Composition.tsx']
    shutil.rmtree(d, ignore_errors=True)
    tl, meta = load(PUB / s / 'timeline.json'), load(ROOT / f'videos/{s}/meta.json')
    lines = [l for x in tl['scenes'] for l in x['lines']]
    _, o = run(HERE / 'st.sh', s, '--out', d, '--lines', '--at', '0.5', '--scale', '0.25')
    got = len(list(d.glob('l*.jpg')))
    if 'FAILED' in o or got != len(lines): issues.append(f'stills {got}/{len(lines)}: {o[-300:]}')
    if run('python3', 'verify.py', cwd=SRC / s, timeout=300)[0]: issues.append('verify.py fails')
    rv = SRC / s / 'review.md'
    if not rv.exists() or '## Fixed' not in rv.read_text(): issues.append('review.md has no "## Fixed"')
    want = [f"{int(t // 60)}:{int(t % 60):02d} {x['chapter']}" for x in tl['scenes'] if x.get('chapter') for t in [x['from'] / tl['fps']]]
    if [l for l in meta['description'].split('\n') if CHAPTER.match(l)] != want: issues.append(f'chapters in meta.json should be {want}')
    if tl['durationInFrames'] / tl['fps'] > 420: issues.append('longer than 7:00')
    if len(meta['title']) > 60: issues.append('title over 60 characters')
    if meta.get('mp4') != 'pending' or meta['posts']: issues.append('meta.json needs "mp4": "pending" and "posts": []')
    gone = [l['file'] for l in lines if not (PUB / l['file']).exists()]
    if gone: issues.append(f'{len(gone)} audio files missing, e.g. {gone[0]}')
    return s, issues


def posters(slugs):
    """Render each video's Thumb to videos/<slug>/poster.jpg (/v/<slug>'s preview image; render.sh makes it only for mp4s).
    Always rendered again, so it matches the Composition. -> {slug: why} of the failed ones."""
    slugs = [s for s in dict.fromkeys(slugs) if (SRC / s / 'Composition.tsx').exists()]
    d = OUT / 'covers'
    for s in slugs: (d / f'{s}.jpg').unlink(missing_ok=True)  # thumbs.mjs skips a cover that is already there
    groups = [slugs[i:i + 20] for i in range(0, len(slugs), 20)]
    with ThreadPoolExecutor(int(os.environ.get('PAR', '4'))) as ex:
        logs = '\n'.join(o for _, o in ex.map(lambda g: run('node', ROOT / 'studio/thumbs.mjs', '--out', d, *g), groups))
    bad = {}
    for s in slugs:
        if (d / f'{s}.jpg').exists(): shutil.copyfile(d / f'{s}.jpg', ROOT / f'videos/{s}/poster.jpg')
        else: bad[s] = next((l for l in logs.split('\n') if l.startswith(f'FAILED {s}:')), logs[-300:])
    return bad


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('cmd', choices=['todo', 'show', 'voice', 'check'])
    ap.add_argument('slugs', nargs='*')
    ap.add_argument('--level', type=int)
    ap.add_argument('--part', default='1/1')
    ap.add_argument('--limit', type=int)
    a = ap.parse_args()
    if a.cmd == 'todo':
        print('\n'.join(todo(a.level, a.part, a.limit)))
        return
    if not a.slugs or [s for s in a.slugs if s not in LIST]: ap.error('give slugs from videos.json')
    if a.cmd == 'show':
        for s in a.slugs:
            st = next((e for e in ('ok', 'bad') if (OUT / f'voice/{s}.{e}').exists()), 'not finished')
            print(f"{s} | question {LIST[s]['question']} | parent {LIST[s]['parent']} | voice: {st}")
        return
    failed = False
    no_poster = posters(a.slugs) if a.cmd == 'check' else {}
    with ThreadPoolExecutor(int(os.environ.get('PAR', '4'))) as ex:
        for s, r in ex.map(voice if a.cmd == 'voice' else check, a.slugs):
            if s in no_poster: r = r + ['no poster: ' + no_poster[s]]
            bad = bool(r) if a.cmd == 'check' else r.startswith('BAD')
            failed |= bad
            print(f"{'BAD' if bad else 'OK'} {s} {r or ''}", flush=True)
    sys.exit(failed)


assert misses('x\n\nscript: A\nheard: A\n\nscript: B\nheard: C\nMISMATCH: b\n\n(noise)\nscript: D\nheard: D\n') == ['B']
if __name__ == '__main__':
    main()
