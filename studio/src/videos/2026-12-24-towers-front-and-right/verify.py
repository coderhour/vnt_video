"""Brute force over every 3 by 3 pile with the given views, every spoken row and layer, the traps and the variant."""
import json, os, re
from itertools import combinations, permutations, product
from math import comb, factorial

QID = 'amc_practice_amc8_mixed_template:c1-908'
HERE = os.path.dirname(os.path.abspath(__file__))
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()


def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
    return w(n // 1000) + ' thousand' + (' ' + w(n % 1000) if n % 1000 else '')


def dig(n): return ' '.join(w(int(c)) for c in str(n))      # 1357 -> one three five seven
def lst(a, j='and'): return ', '.join(map(w, a[:-1])) + f' {j} ' + w(a[-1])


N = json.load(open(HERE + '/narration.json'))
SAID = {s['id']: re.sub(r'<[^>]+> ', '', ' '.join(s['lines'])).lower() for s in N['scenes']}


def said(scene, *phrases):
    for p in phrases:
        assert p.lower() in SAID[scene], (scene, p)


bank, qid = QID.split(':')
q = next(x for x in json.load(open(f'/home/brad/code/vnt/priv/quiz_banks/{bank}.json'))['questions'] if x['id'] == qid)
CH = [int(re.sub(r'\D', '', c)) for c in q['choices']]
A, B, C, D, E = CH


def reveal(total, scene, vscene, vtotal):
    """Bank answer, its own reveal line, and neither answer spoken before its reveal (the choice list aside)."""
    assert CH[q['correct_index']] == total
    said('question', 'is it ' + ', '.join(map(w, CH[:-1])) + ', or ' + w(E) + '?')
    has = lambda t, n: re.search(r'(?<![\w-])' + w(n) + r'(?![\w-])', t)
    for n, where, letter in ((total, scene, 'ABCDE'[q['correct_index']]), (vtotal, vscene, None)):
        done = False
        for s in N['scenes']:
            for l in s['lines']:
                l = l.lower()
                if s['id'] == where and l.startswith(w(n)):
                    assert letter is None or f'choice {letter.lower()}' in l
                    done = True
                if done: break
                assert s['id'] == 'question' or not has(l, n) or (letter is None and s['id'] not in ('variant', 'try2', vscene)), l
            if done: break
        assert done, 'no reveal line'
    for l, n in zip('ABCDE', CH):
        assert (n == total) == (f'choice {l}, {w(n)}'.lower() not in SAID['traps']), l


def heights(svg, x0, x1):
    """Column heights of one view, read from the bank figure's unit squares."""
    c = {}
    for x in re.findall(r'<rect x="(\d+)"', svg):
        if x0 <= int(x) < x1: c[int(x)] = c.get(int(x), 0) + 1
    return [c[k] for k in sorted(c)]


def largest(front, right):
    """Every pile: rows front to back, columns left to right. Rows are chosen so that each row's top is its right-view height."""
    rows = [[r for r in product(range(4), repeat=3) if max(r) == h] for h in right]
    ok = [p for p in product(*rows) if [max(c) for c in zip(*p)] == front]
    best = max(sum(map(sum, p)) for p in ok)
    return best, [p for p in ok if sum(map(sum, p)) == best]


F, RV = heights(q['figure'], 0, 120), heights(q['figure'], 120, 999)
total, best = largest(F, RV)
assert largest(F, RV[::-1])[0] == total                       # reading the right view the other way changes nothing
VF, VR = [2, 3, 1], [3, 3, 2]
vtotal, vbest = largest(VF, VR)
reveal(total, 'sol1', 'variant-answer', vtotal)
assert len(best) == len(vbest) == 1
P, VP = best[0], vbest[0]
assert P == tuple(tuple(min(c, r) for c in F) for r in RV) and VP == tuple(tuple(min(c, r) for c in VF) for r in VR)
said('asked', 'in each column: ' + lst(F), 'show ' + lst(RV))
s = [sum(r) for r in P]
said('sol1', f'the front row is {w(RV[0])} tall, and the columns are {", ".join(map(w, F))}. so write {", ".join(map(w, P[0]))}. that\'s {w(s[0])}',
     f'the middle row is {w(RV[1])} tall, so the columns decide: {", ".join(map(w, P[1]))}. that\'s {w(s[1])}',
     f'the back row is only {w(RV[2])} tall. {", ".join(map(w, P[2]))}. that\'s {w(s[2])}', ' plus '.join(map(w, s)) + ' makes')
L = [(sum(c >= k for c in F), sum(r >= k for r in RV)) for k in (1, 2, 3)]
assert [a * b for a, b in L] == [sum(h >= k for r in P for h in r) for k in (1, 2, 3)] and L == [(3, 3), (2, 2), (1, 1)]
said('sol2', "that's all " + w(9), f'{w(L[1][0])} columns and {w(L[1][1])} rows reach it. two times two is {w(4)}', ' plus '.join(w(a * b) for a, b in L) + f'. {w(total)} again')
# traps, as spoken
assert A == sum(F) and B == 9 and C == sum(F) + sum(RV) and sum(F) == sum(RV) == 6 and E == 3 * sum(F) and RV[2] == 1
# variant
said('variant', 'front view shows ' + lst(VF), 'shows ' + lst(VR))
vs = [sum(r) for r in VP]
assert VP[0] == VP[1] == tuple(VF) and vs[0] == vs[1]
said('variant-answer', 'decide: ' + ', '.join(map(w, VF)) + f". that's {w(vs[0])} each", f'the back row is {w(VR[2])} tall, so its squares get {", ".join(map(w, VP[2]))}. that\'s {w(vs[2])}', ' plus '.join(map(w, vs)) + ' makes')
print('ok', P, total, VP, vtotal)
