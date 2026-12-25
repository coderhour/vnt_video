"""Brute force: rectangles on the corners of a regular n-gon, every spoken count, the traps and the variant."""
import json, os, re
from itertools import combinations, permutations, product
from math import comb, factorial

QID = 'amc_practice_amc8_mock_test_template:c2-394'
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


from math import cos, sin, pi


def rectangles(n):
    """By coordinates, not by the diagonal idea: 4 corners in ring order with all four angles right."""
    P = [(cos(2 * pi * k / n), sin(2 * pi * k / n)) for k in range(n)]
    out = []
    for z in combinations(range(n), 4):
        ok = True
        for i in range(4):
            a, b, c = P[z[i - 1]], P[z[i]], P[z[(i + 1) % 4]]
            ok &= abs((a[0] - b[0]) * (c[0] - b[0]) + (a[1] - b[1]) * (c[1] - b[1])) < 1e-9
        if ok: out.append(z)
    return out


def shapes(n):
    s = {}
    for z in rectangles(n):
        g = [(z[(i + 1) % 4] - z[i]) % n for i in range(4)]
        assert g[0] == g[2] and g[1] == g[3] and g[0] + g[1] == n // 2      # the steps repeat: a, b, a, b
        assert (z[2] - z[0]) == (z[3] - z[1]) == n // 2                     # both diagonals through the center
        s.setdefault(tuple(sorted(g[:2])), set()).add(z)
    return s


def turns(n, z):
    """One corner at a time: how many turns until it lands on itself."""
    k = 1
    while tuple(sorted((x + k) % n for x in z)) != z: k += 1
    return k


S = shapes(12)
assert {frozenset((a, b, a + 6, b + 6)) for a, b in combinations(range(6), 2)} == {frozenset(z) for z in rectangles(12)}   # any two long diagonals work
total, vtotal = len(rectangles(12)), len(rectangles(16))
reveal(total, 'sol1-count', 'variant-answer', vtotal)
long = 12 // 2
assert total == comb(long, 2) == long * (long - 1) // 2
said('question', w(12) + ' sides')
said('sol1-count', f'twelve corners make {w(long)} opposite pairs', f'{w(long)} choices for the first, then {w(long - 1)} for the second. {w(long)} times {w(long - 1)} is {w(long * (long - 1))}', f'half of {w(2 * total)}')
assert set(S) == {(1, 5), (2, 4), (3, 3)}
for sh, zs in S.items():
    assert {turns(12, z) for z in zs} == {len(zs)}
assert sum((1, 5, 1, 5)) == 12
said('sol2', 'like one, five, one, five', 'make six: ' + ', '.join(f'{w(a)} and {w(b)}' for a, b in sorted(S)[:2]) + ', or three and three',
     f'after {w(turns(12, min(S[1, 5])))} turns, it lands on itself: {w(len(S[1, 5]))} rectangles', f"that's {w(len(S[2, 4]))} more",
     f'after just {w(turns(12, min(S[3, 3])))} turns, so there are {w(len(S[3, 3]))} squares', ' plus '.join(w(len(S[k])) for k in sorted(S)) + f'. {w(total)} again')
# traps, as spoken
assert A == long and B == total - len(S[3, 3]) and D == long * (long - 1) == 2 * total and E == comb(12, 2)
assert long < comb(12, 2) / 2                          # "most pairs aren't"
said('traps', f'left out the {w(len(S[3, 3]))} squares')
# variant
v = 16 // 2
assert vtotal == comb(v, 2)
said('variant', w(16) + ' sides')
said('variant-answer', f'{w(16)} corners make {w(v)} opposite pairs', f'there are {w(v)} long', f'{w(v)} choices, then {w(v - 1)}. {w(v)} times {w(v - 1)} is {w(v * (v - 1))}')
said('recap', 'all ' + w(total))
print('ok', total, vtotal)
