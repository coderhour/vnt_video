"""Verify amc_practice_amc8_mock_test_template:c3-147: recomputes the answer, the variant, the traps and every spoken number."""
QID = 'amc_practice_amc8_mock_test_template:c3-147'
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

fit = lambda rule, top: [x for x in range(1, top) if all(x % d == r for d, r in rule.items())]
rule = {3: 1, 4: 2, 5: 3}; F = fit(rule, 400); a, b = F[:2]
M = [m for m in range(1, 400) if m % 3 == m % 4 == m % 5 == 0]
assert a + b == KEY == 176 and CH == [58, 60, 118, 120, 176] and F == [m - 2 for m in M] and all(d - r == 2 for d, r in rule.items())
for x in F[:2] + [13]: assert x % 5 == 3
say('question', 3, 'Divided by {}, remainder 2. Divided by {}, remainder 3', 4, 5); say('question', 5, 'Is it {}, or {}?', CH[:4], CH[4])
say('asked', 1, '{} is two {}s, with 3 left. So {} passes', 13, 5, 13)
say('sol1-missing', 3, 'Divide by {}, and 2 are left. 2 more would fill the next group of {}', 4, 4); say('sol1-missing', 4, 'Divide by {}, and 3 are left', 5)
say('sol1-missing', 5, 'Now 3, {} and {} all', 4, 5); say('sol1-sum', 1, '3, {} and {} all', 4, 5)
say('sol1-sum', 2, '3 times {} times {}: {}. The next one is {}', 4, 5, M[0], M[1]); say('sol1-sum', 3, '{} and {}', a, b)
assert (57 % 3, 56 % 4, 55 % 5) == (0, 0, 0)
say('sol1-sum', 4, 'Check {}. It\'s {} plus 1, {} plus 2, and {} plus 3', a, a - 1, a - 2, a - 3)
say('sol1-sum', 5, '{} plus {}', a, b); say('sol1-sum', 6, '{}.', a + b)
l5 = [x for x in range(1, 60) if x % 5 == 3]; ev = [x for x in l5 if x % 2 == 0]; l4 = [x for x in ev if x % 4 == 2]
say('sol2', 1, 'divided by {}: {}, and so on', 5, l5[:4]); say('sol2', 2, 'divided by {} is even. So keep {}.', 4, ev)
say('sol2', 3, '{}, {} and {}.', *l4)
assert [x % 3 for x in l4] == [0, 2, 1]; say('sol2', 4, '{} leaves 0, {} leaves 2, and {} leaves 1. So {} comes', *l4, a)
assert b - a == M[0] == 60; say('sol2', 5, 'multiple of 3, {} and {}. So we jump {}', 4, 5, b - a)
say('sol2', 6, '{} plus {} is {}. The sum is {} again', a, b - a, b, a + b)
say('traps', 1, 'A, {}, is just the first', a); say('traps', 1, 'C, {}, is just the second', b)
say('traps', 3, 'B, {},', M[0]); say('traps', 4, 'D, {},', M[1]); assert all(m % d == 0 for m in M[:2] for d in rule)
vr = {3: 2, 5: 4, 6: 5}; V = fit(vr, 200); VM = [m for m in range(1, 200) if m % 5 == m % 6 == m % 3 == 0]; VAR = V[0] + V[1]
assert all(d - r == 1 for d, r in vr.items()) and V == [m - 1 for m in VM]
say('variant', 1, 'By {}, it leaves {}. By {}, it leaves {}', 5, 4, 6, 5); say('variant-answer', 1, '3, {} and {} all', 5, 6)
say('variant-answer', 2, 'multiple of {} is', 6); say('variant-answer', 2, '{} times {}: {}. Next comes {}', 5, 6, VM[0], VM[1])
say('variant-answer', 3, '{} and {}', V[0], V[1]); say('variant-answer', 4, '{}.', VAR)
done(VAR)
