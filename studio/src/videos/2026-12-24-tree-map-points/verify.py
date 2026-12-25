"""Brute force: integer points 25 units from (0, 0), every spoken number, the traps and the variant."""
import json, os, re
from itertools import combinations, product

QID = 'amc_practice_amc8_geometry_template:c1-493'
HERE = os.path.dirname(os.path.abspath(__file__))
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()


def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    return ONES[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')


N = json.load(open(HERE + '/narration.json'))
SAID = {s['id']: re.sub(r'<[^>]+> ', '', ' '.join(s['lines'])).lower() for s in N['scenes']}


def said(scene, *phrases):
    for p in phrases:
        assert p.lower() in SAID[scene], (scene, p)


bank, qid = QID.split(':')
q = next(x for x in json.load(open(f'/home/brad/code/vnt/priv/quiz_banks/{bank}.json'))['questions'] if x['id'] == qid)
CH = [int(re.sub(r'\D', '', c)) for c in q['choices']]
OK = q['correct_index']


def check_reveal(scene, total, stop=None):
    """The answer is the bank's, is a line of its own, and is not said in any earlier line (the choice list aside)."""
    assert CH[OK] == total
    said('question', w(CH[0]) + ', ' + w(CH[1]))
    for s in N['scenes']:
        for l in s['lines']:
            if s['id'] == scene and l.lower().startswith(w(total)):
                assert 'ABCDE'[OK] in l or 'choice' not in l
                return
            assert s['id'] == 'question' or not re.search(r'(?<![\w-])' + w(total) + r'(?![\w-])', re.sub(stop, '', l.lower()) if stop else l.lower()), l
    raise AssertionError('no reveal line')


def points(r):
    return {(x, y) for x in range(-r, r + 1) for y in range(-r, r + 1) if x * x + y * y == r * r}


def family(a, b):
    return {(s * u, t * v) for u, v in ((a, b), (b, a)) for s in (1, -1) for t in (1, -1)}


SQ = {n * n: n for n in range(100)}


def pairs(r):
    """(bigger, smaller) >= 0; also returns the first bigger number worth trying and what each square leaves."""
    lo = next(b for b in range(r + 1) if 2 * b * b >= r * r)
    left = {b: r * r - b * b for b in range(lo, r + 1)}
    return lo, left, [(b, SQ[v]) for b, v in left.items() if v in SQ]


P = points(25)
lo, left, pr = pairs(25)
fam = [family(*p) for p in pr]
assert set().union(*fam) == P and sum(map(len, fam)) == len(P)
# twenty is also a coordinate here (20, 15)
check_reveal('sol1-count', len(P), r'twenty squared|twenty and fifteen')
said('question', ', '.join(w(c) for c in CH[:-1]) + ', and ' + w(CH[-1]))
said('sol1', f'{w(25 ** 2)}', f'{w(lo - 1)} or less', f'only {w(2 * (lo - 1) ** 2)}', f'at least {w(lo)}', "at most twenty-five")
assert 2 * (lo - 1) ** 2 < 625
for b, v in left.items():
    said('sol1-list', w(b), w(v))
assert pr == [(20, 15), (24, 7), (25, 0)] and [len(f) for f in fam] == [8, 8, 4]
said('sol1-list', 'twenty-five and zero, twenty-four and seven, and twenty and fifteen')
said('sol1-count', 'eight plus eight plus four makes')
# quarter turn: x > 0, y >= 0
assert {(-y, x) for x, y in P} == P
quarter = sorted((p for p in P if p[0] > 0 and p[1] >= 0), key=lambda p: p[1])
assert quarter == [(25, 0), (24, 7), (20, 15), (15, 20), (7, 24)] and 4 * len(quarter) == len(P)
said('sol2', 'in between sit ' + ', then '.join(w(x) + ', ' + w(y) for x, y in quarter[1:]), "that's five points")
# traps, as spoken
assert CH[0] == len(fam[2]) and CH[1] == len(fam[1]) and CH[2] == len(fam[2]) + len(fam[1]) and CH[3] == len(fam[0]) + len(fam[1])
# variant
vlo, vleft, vpr = pairs(10)
assert vlo == 8 and 2 * 7 ** 2 == 98 and vleft == {8: 36, 9: 19, 10: 0} and vpr == [(8, 6), (10, 0)]
assert len(points(10)) == 12 == len(family(8, 6)) + len(family(10, 0))
said('variant-answer', 'eight points from eight and six, plus four', w(len(points(10))) + ' points!')
# recap rule
for a in range(1, 30):
    assert len(family(a, 0)) == 4 and all(len(family(a, b)) == 8 for b in range(1, a))
print('ok', len(P), len(points(10)))
