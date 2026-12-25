"""Verify amc_practice_amc8_geometry_template:c1-216: recomputes the answer, the variant, the traps and every spoken number."""
QID = 'amc_practice_amc8_geometry_template:c1-216'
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

def outline(n):
    "perimeter of the row on a unit grid: edges with a filled cell on exactly one side"
    cells, x = set(), 0
    for s in range(1, n + 1):
        cells |= {(x + i, j) for i in range(s) for j in range(s)}; x += s
    return sum((a + dx, b + dy) not in cells for a, b in cells for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)))
P = {n: outline(n) for n in range(1, 21)}
assert all(P[n] == n*(n+1) + 2*n == n*(n+3) == 2*sum(range(1, n+1)) + 2*n for n in P)
assert all(P[n] < P[n+1] for n in range(1, 20))
assert [n for n in P if P[n] == 130] == [KEY] == [10] and CH == [8, 9, 10, 11, 13]
say('question', 4, 'is {}.', P[KEY]); say('question', 5, 'Is it {}, or {}?', CH[:4], CH[4])
say('sol1-find', 1, 'must be {}. Try {}: {} times {} is {}, plus {} is {}.', 130, 8, 8, 9, 8*9, 2*8, P[8])
say('sol1-find', 2, 'Try {} the same way: {} plus {} is {}.', 9, 9*10, 2*9, P[9])
say('sol1-find', 3, 'gives {} plus {}. That\'s {}', 10*11, 20, P[10]); say('sol1-find', 4, '{} squares!', KEY)
# growing: bottom +k, tops +k, walls +2
add = {k: P[k] - P[k-1] for k in range(2, 11)}
assert all(add[k] == k + k + 2 for k in add)
say('sol2', 1, 'perimeter {}', P[1]); say('sol2', 3, 'we add {}', add[2]); say('sol2', 4, 'add {}, then {}', add[3], add[4])
say('sol2', 5, '{}.', [P[k] for k in range(1, 11)]); say('sol2', 6, '{} again', len([k for k in range(1, 11)]))
# traps
assert KEY + 3 == 13 and all(P[n] == n*(n + 3) for n in P); say('traps', 1, 'Choice E, {}.', 13); say('traps', 2, '{} columns of {} make {}. {} is', KEY, KEY + 3, KEY*(KEY + 3), KEY + 3)
assert min(range(1, 21), key=lambda n: abs(n*(n+1) - 130)) == 11
say('traps', 3, 'D, {}, is', 11); say('traps', 3, '{} times {} is {}', 11, 12, 132)
say('traps', 4, '{} squares, with their walls, make {}', 11, P[11])
tops = [s for s in range(1, KEY + 1)]; touch = len(list(zip(tops, tops[1:]))); assert touch == 9 == CH[1]
say('traps', 5, 'B, {}, is', touch); say('traps', 5, 'There are {}', touch); say('traps', 6, 'A, {}, is', 8); say('traps', 6, 'only {}', P[8])
VAR = [n for n in P if P[n] == 180]; assert VAR == [12]; VAR = 12
say('variant', 1, 'is {}', 180); say('variant-answer', 1, 'need {}', 180)
say('variant-answer', 2, '{} squares gave {}', 10, P[10]); say('variant-answer', 2, '{} gives {}', 11, P[11])
say('variant-answer', 3, 'gives {} plus {}. That\'s {}', 12*13, 24, P[12]); say('variant-answer', 4, '{} squares!', VAR)
# the drawn figure: sides 1, 2, 3, a torn gap, then the big square drawn 5.5 units high: a ruler says 8, not 10
drawn = 5.5; assert min(CH, key=lambda c: abs(c - drawn)) != KEY
done(VAR)
