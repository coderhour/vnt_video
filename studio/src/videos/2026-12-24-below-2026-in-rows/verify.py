"""Verify amc_practice_amc8_mock_test_template:c2-753: recomputes the answer, the variant, the traps and every spoken number."""
QID = 'amc_practice_amc8_mock_test_template:c2-753'
import json, os, re, sys
R = '/home/brad/code/vnt_video/'
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
sys.path.insert(0, R + '.claude/skills/math-explainer/scripts')
import tts
bank, qid = QID.split(':')
def find(o):
    if isinstance(o, dict):
        if o.get('id') == qid and 'choices' in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            r = find(x)
            if r: return r
Q = find(json.load(open(f'/home/brad/code/vnt/priv/quiz_banks/{bank}.json')))
CH = [int(re.search(r'\d+', c).group()) for c in Q['choices']]
KEY = CH[Q['correct_index']]
N = json.load(open(HERE + 'narration.json'))
SC = {s['id']: [N['captions'].get(l) or tts.caption(l, True) for l in s['lines']] for s in N['scenes']}
used = {}
def say(sid, k, tpl, *nums):
    "line k (1-based) of scene sid shows this phrase; every {} is a number (or list of numbers) computed here"
    for n in nums: used.setdefault((sid, k), set()).update(n if isinstance(n, (list, tuple)) else [n])
    p = tpl.format(*[', '.join(map(str, n)) if isinstance(n, (list, tuple)) else n for n in nums])
    assert p in SC[sid][k-1], (sid, k, p, SC[sid][k-1])
def done(var):
    "every number of 4 or more on a caption line was computed for THAT line; the variant answer and the answer do not leak"
    for sid, ls in SC.items():
        for k, l in enumerate(ls, 1):
            for x in re.findall(r'\d+', l.replace('AMC 8', '')):
                assert int(x) < 4 or int(x) in used.get((sid, k), ()), (sid, k, x, l)
    ids = list(SC); v = ids.index('variant')
    pre = [l for i in ids[v:] for l in SC[i]]
    hit = [i for i, l in enumerate(pre) if re.search(rf'\b{var}\b', l)]
    assert len(hit) == 1 and re.match(rf'{var}\b', pre[hit[0]]), hit        # said once, on its own line
    first = [(i, l) for i in ids[ids.index('question') + 1:] for l in SC[i] if re.search(rf'\b{KEY}\b', l)][0]
    assert re.match(rf'{KEY}\b', first[1]), first                          # the first time after the choice list = the reveal
    print('OK', QID, 'answer', 'ABCDE'[CH.index(KEY)], KEY, 'variant', var)

rows, x = {}, 1
for r in range(1, 101): rows[r] = list(range(x, x + r)); x += r
pos = {v: (r, i) for r, row in rows.items() for i, v in enumerate(row, 1)}
below = lambda v: rows[pos[v][0] + 1][pos[v][1] - 1]
end = lambda r: rows[r][-1]
assert all(end(r) == r*(r+1)//2 == sum(range(1, r+1)) for r in rows)
assert all(below(v) - v == pos[v][0] for v in pos if pos[v][0] < 100)
assert below(2026) == KEY == 2090 and CH == [2088, 2089, 2090, 2091, 2154]
say('intro', 1, 'under {}', 2026); say('question', 4, 'below {}', 2026); say('question', 5, 'Is it {}, or {}?', CH[:4], CH[4])
say('asked', 1, 'Below {}, for example, sits {}', 5, below(5)); say('asked', 2, 'before {}', 2026)
assert rows[3] == [4, 5, 6]; say('sol1-jump', 1, *['Below {} sits {}. Below {} sits {}. Below {} sits {}'], 4, below(4), 5, below(5), 6, below(6))
say('sol1-jump', 2, 'In row {}, {} goes to {}, and {} goes to {}. That\'s a jump of {}', 4, 7, below(7), 8, below(8), 4)
assert pos[8] == (4, 2) and rows[4][2:] == [9, 10] and rows[5][:2] == [11, 12] and below(8) == 12
say('sol1-jump', 3, 'on {}. 2 numbers are left in row {}: {} and {}', 8, 4, 9, 10); say('sol1-jump', 4, 'row {}: {} and {}. That\'s {} steps', 5, 11, 12, 4)
say('sol1-row', 1, 'holds {}? The rows end at {}.', 2026, [end(r) for r in range(1, 6)])
say('sol1-row', 3, 'Row {} ends at half of {} times {}: {}', 60, 60, 61, end(60)); say('sol1-row', 4, 'Row {} ends at half of {} times {}: {}', 63, 63, 64, end(63))
say('sol1-row', 5, 'Row {} has {} more, so it ends at {}', 64, 64, end(64)); assert pos[2026] == (64, 10)
say('sol1-row', 6, 'jump is {}. {} plus {} is', 64, 2026, 64); say('sol1-row', 7, '{}.', 2026 + 64)
say('sol2', 2, 'Row {} ends at {}. {} is {} more, so it\'s in place {} of row {}', 63, end(63), 2026, 2026 - end(63), pos[2026][1], 64)
say('sol2', 3, 'place {} of row {}', *pos[KEY][::-1]); say('sol2', 4, 'Row {} ends at {}. {} more is {}', 64, end(64), 10, end(64) + 10)
say('traps', 1, 'B, {}, adds {}', 2026 + 63, 63); say('traps', 2, 'D, {}, comes from adding {}', 2026 + 65, 65)
say('traps', 3, '{} is in row 3, and {} plus 3 is {}', 5, 5, below(5)); say('traps', 4, 'E, {}, is what you\'d get if you added {} twice', 2026 + 128, 64)
say('traps', 5, 'Row {} ends at {}', 65, end(65)); assert 2154 > end(65)
assert pos[2088] == (65, 8) and below(2024) == 2088; say('traps', 6, 'A, {}, is', 2088); say('traps', 6, 'below {}', 2024)
VAR = below(1000); r = pos[1000][0]
say('variant', 1, 'below {}', 1000); say('variant-answer', 1, 'Row {} ends at half of {} times {}. That\'s {}', r-1, r-1, r, end(r-1))
say('variant-answer', 2, 'has {} numbers, so it ends at {}. {} is in row {}', r, end(r), 1000, r); say('variant-answer', 3, 'jump is {}', r); say('variant-answer', 4, '{}.', VAR)
done(VAR)
