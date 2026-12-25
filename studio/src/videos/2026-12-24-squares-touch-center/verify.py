"""Brute force: squares in a 6 by 6 grid with the center point inside or on an edge, every spoken number, the traps and the variant."""
import json, os, re
from itertools import combinations, product

QID = 'amc_practice_amc8_geometry_template:c1-911'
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


def squares(n):
    return [(a, b, k) for k in range(1, n + 1) for a in range(n - k + 1) for b in range(n - k + 1)]


def reach(n, strict=False):
    c = n // 2
    if strict:
        return [s for s in squares(n) if s[0] < c < s[0] + s[2] and s[1] < c < s[1] + s[2]]
    return [s for s in squares(n) if s[0] <= c <= s[0] + s[2] and s[1] <= c <= s[1] + s[2]]


def by_size(sq):
    n = max(s[2] for s in sq)
    return [sum(s[2] == k for s in sq) for k in range(1, n + 1)]


R = reach(6)
t = by_size(R)
allk = by_size(squares(6))
check_reveal('sol1-list', len(R))
said('question', ', '.join(w(c) for c in CH[:-1]) + ', or ' + w(CH[-1]))
starts = {k: sorted({a for a, b, j in R if j == k}) for k in range(1, 7)}
assert starts == {1: [2, 3], 2: [1, 2, 3], 3: [0, 1, 2, 3], 4: [0, 1, 2], 5: [0, 1], 6: [0]}
assert all(len(starts[k]) ** 2 == t[k - 1] for k in starts)
said('sol1', 'line one, two, or three', 'three times three is ' + w(t[1]))
said('sol1-list', 'on line two or three. two spots each way: ' + w(t[0]), 'line zero, one, two, or three. four spots each way: ' + w(t[2]),
     "line zero, one, or two. any later, and it sticks out of the grid. that's " + w(t[3]), 'two spots each way: ' + w(t[4]),
     'in size order: ' + ', plus '.join(map(w, t)) + ' makes')
# solution 2: only widths 1 and 2 can miss
assert {k for k in range(1, 7) if t[k - 1] < allk[k - 1]} == {1, 2}
said('sol2', ', plus '.join(map(w, allk[2:])) + f". that's {w(sum(allk[2:]))}", f'{w(sum(allk[2:]))}, plus {w(t[0])}, plus {w(t[1])}', w(len(R)) + ' again')
for k in (1, 2):  # each grid point of the square gives one placement
    assert t[k - 1] == (k + 1) ** 2 and {(3 - a, 3 - b) for a, b, j in R if j == k} == set(product(range(k + 1), repeat=2))
# traps, as spoken
assert CH[0] == len(reach(6, True)) and CH[2] == len(R) - t[0] and CH[1] < CH[2] and CH[4] == len(squares(6))
# variant
v, va = by_size(reach(8)), by_size(squares(8))
assert {k for k in range(1, 9) if v[k - 1] < va[k - 1]} == {1, 2, 3}
assert v == [4, 9, 16, 25, 16, 9, 4, 1] and len({a for a, b, j in reach(8) if j == 4}) == 5
said('variant-answer', ', then '.join(map(w, v[:3])), 'five spots each way: ' + w(v[3]), 'then ' + ', '.join(map(w, v[4:7])) + ', and ' + w(v[7]), w(sum(v)) + ' squares!')
print('ok', len(R), t, sum(v))
