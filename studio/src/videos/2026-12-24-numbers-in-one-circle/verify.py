"""Verify amc_practice_amc8_counting_template:c1-438: recomputes the answer, the variant, the traps and every spoken number."""
QID = 'amc_practice_amc8_counting_template:c1-438'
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

def venn(n, ds):
    c = {d: [x for x in range(1, n+1) if x % d == 0] for d in ds}
    k = lambda x: sum(x % d == 0 for d in ds)
    alone = {d: [x for x in c[d] if k(x) == 1] for d in ds}
    pair = {(a, b): [x for x in c[a] if x % b == 0] for i, a in enumerate(ds) for b in ds[i+1:]}
    return c, alone, pair, [x for x in range(1, n+1) if k(x) == 3], [x for x in range(1, n+1) if k(x) == 2], [x for x in range(1, n+1) if k(x) == 1]
L = len
c, al, pr, mid, two, one = venn(60, (2, 3, 5))
assert L(one) == KEY == 28 and CH == [2, 14, 16, 22, 28]
say('question', 2, '1 to {}', 60); say('question', 3, '3 and {}', 5); say('question', 5, 'Is it {}, or {}?', CH[:4], CH[4])
assert 9 in one and 9 in c[3] and 6 in two and 6 not in c[5] and not any(7 in c[d] for d in c)
say('asked', 1, 'Take {}. 3 divides it, but 2 and {}', 9, 5); say('asked', 1, 'so {} counts', 9)
say('asked', 2, 'Now {}. 2 and 3', 6); say('asked', 2, ' {} sits', 6); say('asked', 3, 'And {}?', 7)
say('sol1-fill', 1, '{} divided by 2 is {}', 60, L(c[2])); say('sol1-fill', 1, 'holds {}', L(c[2]))
say('sol1-fill', 2, '3 holds {}, and the circle for {} holds {}', L(c[3]), 5, L(c[5]))
assert pr[2,3] == list(range(6, 61, 6)) and pr[2,5] == list(range(10, 61, 10)) and pr[3,5] == list(range(15, 61, 15))
say('sol1-fill', 3, 'multiples of {}. There are {}', 6, L(pr[2,3]))
say('sol1-fill', 4, 'For 2 and {}, multiples of {}: {} numbers. For 3 and {}, multiples of {}: {} numbers', 5, 10, L(pr[2,5]), 5, 15, L(pr[3,5]))
say('sol1-fill', 5, 'multiples of {}: {} and {}', 30, *mid); assert L(mid) == 2
say('sol1-two', 2, 'with {}. Take away the {} it shares with 3, and the {} it shares with {}', 30, L(pr[2,3]), L(pr[2,5]), 5)
assert 30 - 10 - 6 + 2 == L(al[2]) and 20 - 10 - 4 + 2 == L(al[3]) and 12 - 6 - 4 + 2 == L(al[5])
say('sol1-two', 4, '{} minus {}, minus {}, plus 2. That\'s {}', 30, 10, 6, L(al[2]))
say('sol1-rest', 1, '{} minus {}, minus {}, plus 2. That\'s {}', 20, 10, 4, L(al[3]))
say('sol1-rest', 2, 'circle for {}. {} minus {}, minus {}, plus 2. That\'s {}', 5, 12, 6, 4, L(al[5]))
say('sol1-rest', 3, '{} plus {} plus {}', L(al[2]), L(al[3]), L(al[5])); say('sol1-rest', 4, '{} numbers!', L(one))
b = venn(30, (2, 3, 5)); b1 = b[1]
assert all(any(x == y + 30 for y in b[5]) for x in one if x > 30) and L(b[5]) == 14
say('sol2', 1, '3 and {} all divide {}', 5, 30); say('sol2', 2, 'adding {} never', 30); say('sol2', 2, '1 to {}', 30)
say('sol2', 3, 'Only 2: {}. That\'s {}', b1[2], L(b1[2])); say('sol2', 4, 'Only 3: {}. That\'s {}. Only {}: {} and {}', b1[3], L(b1[3]), 5, *b1[5]); assert L(b1[5]) == 2
say('sol2', 5, '{} plus {} plus 2 is {}. {} to {} has {} more', 8, 4, L(b[5]), 31, 60, L([x for x in one if x > 30])); say('sol2', 5, '{} again', L(one))
assert L(mid) == 2 == CH[0]; say('traps', 2, 'C, {},', L(al[2]))
t = [30 - 10 - 6, 20 - 10 - 4, 12 - 6 - 4]; assert t[2] == 2 and sum(t) == 22
say('traps', 5, 'D, {}, is', sum(t)); say('traps', 5, 'back: {}, plus {}, plus 2', t[0], t[1])
say('traps', 3, 'B, {}, is', L(two)); say('traps', 4, '1 to {}', 30); assert L(two) == L(b[5]) == 14
# counts written in the Venn regions of trap B: exactly two (1 to 60), then alone (1 to 30); lens tags 10, 6, 4 sit OUTSIDE the circles, they include the middle
assert [L([x for x in pr[k] if x not in mid]) for k in ((2,3), (2,5), (3,5))] == [8, 4, 2] == [L(b1[d]) for d in (2, 3, 5)]
c, al, pr, mid, two, one = venn(84, (2, 3, 7)); VAR = L(one)
say('variant', 1, '1 to {}', 84); say('variant', 1, '3 and {}', 7)
say('variant-answer', 1, '{}, {} and {}', *[L(c[d]) for d in (2, 3, 7)])
assert pr[2,3][0] == 6 and pr[2,7][0] == 14 and pr[3,7][0] == 21 and mid == [42, 84]
say('variant-answer', 2, 'multiples of {}, of {}, and of {}. They hold {}, {} and {}', 6, 14, 21, L(pr[2,3]), L(pr[2,7]), L(pr[3,7]))
say('variant-answer', 3, 'multiples of {}: {} and {}', 42, *mid)
say('variant-answer', 4, '{} minus {}, minus {}, plus 2. That\'s {}', 42, 14, 6, L(al[2]))
say('variant-answer', 5, '{} minus {}, minus {}, plus 2 is {}. For {}: {} minus {}, minus {}, plus 2 is {}', 28, 14, 4, L(al[3]), 7, 12, 6, 4, L(al[7]))
assert 42-14-6+2 == L(al[2]) and 28-14-4+2 == L(al[3]) and 12-6-4+2 == L(al[7])
say('variant-answer', 6, '{} plus {} plus {}', L(al[2]), L(al[3]), L(al[7])); say('variant-answer', 7, '{} numbers!', VAR)
done(VAR)
