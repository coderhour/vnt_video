"""Verify amc_practice_amc8_arithmetic_template:c1-873: recomputes the answer, the variant, the traps and every spoken number."""
QID = 'amc_practice_amc8_arithmetic_template:c1-873'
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

seq = [n for n in range(1, 40) for _ in range(n)]
S = lambda k: sum(seq[:k])
assert S(100) == KEY == 945 and CH == [819, 931, 945, 959, 1015]
pl = [sum(range(1, n+1)) for n in range(1, 15)]; sq = [sum(k*k for k in range(1, n+1)) for n in range(1, 15)]
assert all(S(p) == q for p, q in zip(pl, sq)) and seq[:10] == [1, 2, 2, 3, 3, 3, 4, 4, 4, 4]
say('question', 2, 'goes {}, and so on', seq[:10]); assert seq.count(7) == 7; say('question', 3, 'So {}, for example, appears {} times', 7, 7)
say('question', 4, 'first {} numbers', 100); say('question', 5, 'Is it {}, or {}?', CH[:4], CH[4])
say('asked', 1, 'first {} numbers means {} PLACES', 100, 100); say('asked', 1, 'number {}.', 100)
say('sol1-stop', 2, 'places: {}.', pl[:10]); say('sol1-stop', 3, 'going: {}. That\'s after group {}', pl[10:13], 13)
say('sol1-stop', 4, 'Group {} has {} places. That would reach {}', 14, 14, pl[13]); left = 100 - pl[12]
assert seq[91:100] == [14] * 9; say('sol1-stop', 5, '{} places are full, so {} places are left. Each of them holds a {}', pl[12], left, 14)
say('sol1-sum', 1, 'Three 3s make {}. Four {}s make {}', 9, 4, 16)
say('sol1-sum', 3, 'squares: {}, and so on, up to {} times {}, {}', [1, 4, 9], 13, 13, 169)
say('sol1-sum', 4, 'total: {}.', sq[:8]); say('sol1-sum', 5, 'Then {}.', sq[8:13])
say('sol1-sum', 6, '{} times {} is {}', left, 14, left*14); say('sol1-sum', 7, '{} plus {} is', sq[12], left*14); say('sol1-sum', 8, '{}.', S(100))
say('sol2', 2, 'group {} fits', 14); say('sol2', 2, '1 times 1 to {} times {}', 14, 14)
assert 14*15*29 == 6*sq[13] and 29 == 14 + 15
say('sol2', 3, 'Multiply {}, {} and {}, then divide by {}. {} is {} plus {}', 14, 15, 29, 6, 29, 14, 15)
say('sol2', 4, 'makes {}. But it fills {} places, which is {} too many', sq[13], pl[13], pl[13] - 100)
say('sol2', 5, 'holds a {}. {} times {} is {}, so take away {}', 14, 5, 14, 70, 70); say('sol2', 6, '{} minus {} is {}', sq[13], 70, sq[13] - 70)
say('traps', 1, 'A, {}, adds', sq[12]); say('traps', 1, 'last {} places', left); say('traps', 2, 'E, {}, adds all of group {}. That\'s {} numbers, not {}', sq[13], 14, pl[13], 100)
say('traps', 3, 'B, {}, uses only eight {}s. Choice D, {}, uses ten', sq[12] + 8*14, 14, sq[12] + 10*14)
assert len(range(92, 101)) == 9; say('traps', 4, 'places {} through {}. That\'s {} places', pl[12] + 1, 100, left); say('traps', 5, '{} minus {} is {}, but that skips place {}', 100, 92, 8, 92)
VAR = S(60); assert seq[55:60] == [11] * 5
say('variant', 1, 'first {} numbers', 60); say('variant-answer', 1, 'After group {}, {} places are full. That leaves {} places, and each one holds an {}', 10, pl[9], 5, 11)
say('variant-answer', 2, 'first {} squares add to {}', 10, sq[9]); say('variant-answer', 3, '{} times {} is {}. {} plus {} is', 5, 11, 55, sq[9], 55); say('variant-answer', 4, '{}.', VAR)
done(VAR)
