"""Brute force: squares on 3 rows of 4 dots, every spoken number, the traps and the variant."""
import json, os, re
from itertools import combinations, product

QID = 'amc_practice_amc8_geometry_template:c1-903'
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


def squares(rows, cols):
    """Every 4-dot square, from all pairs of dots taken as one side and turned by 90 degrees."""
    dots = {(x, y) for x in range(cols) for y in range(rows)}
    out = set()
    for a, b in combinations(sorted(dots), 2):
        dx, dy = b[0] - a[0], b[1] - a[1]
        for s in (1, -1):
            c, d = (b[0] - s * dy, b[1] + s * dx), (a[0] - s * dy, a[1] + s * dx)
            if c in dots and d in dots:
                out.add(frozenset((a, b, c, d)))
    return out


def by_definition(rows, cols):
    n = 0
    for z in combinations([(x, y) for x in range(cols) for y in range(rows)], 4):
        d = sorted((p[0] - r[0]) ** 2 + (p[1] - r[1]) ** 2 for p, r in combinations(z, 2))
        n += d[0] == d[3] and d[4] == d[5] == 2 * d[0]
    return n


def table(rows, cols):
    """(box size, upright?) -> count; the snug box is itself a square with the corners on its sides."""
    t = {}
    for z in squares(rows, cols):
        xs, ys = [p[0] for p in z], [p[1] for p in z]
        k = max(xs) - min(xs)
        assert k == max(ys) - min(ys) and all(p[0] in (min(xs), max(xs)) or p[1] in (min(ys), max(ys)) for p in z)
        up = len(set(xs)) == 2
        if not up:  # the diamond: corners at the middles of the box's sides, its own mirror image
            assert k == 2 and {(min(xs) + max(xs) - x, y) for x, y in z} == set(z)
        t[k, up] = t.get((k, up), 0) + 1
    return t


t = table(3, 4)
total = len(squares(3, 4))
assert total == by_definition(3, 4) and t == {(1, True): 3 * 2, (2, True): 2 * 1, (2, False): 2}
check_reveal('tilted', total)
said('question', ', '.join(w(c) for c in CH[:-1]) + ', or ' + w(CH[-1]))
up, tilt = t[1, True] + t[2, True], t[2, False]
said('upright', "that's three times two, so " + w(t[1, True]), "only one spot down. that's " + w(t[2, True]), f'{w(t[1, True])} plus {w(t[2, True])} is {w(up)} upright')
said('tilted', f'so, {w(tilt)} more', f'{w(up)} plus {w(tilt)} makes')
assert t[1, True] * 1 + t[2, True] * 2 == total
said('boxtrick', 'six small boxes, times one, is six', 'two bigger boxes, times two, is four', "six plus four. that's " + w(total))
# traps, as spoken
assert CH[0] == t[1, True] and CH[1] == up and CH[2] == total - 1 and tilt == 2 and CH[4] == up + 2 * tilt
# variant
v = table(3, 5)
vt = len(squares(3, 5))
assert v == {(1, True): 4 * 2, (2, True): 3, (2, False): 3} and vt == by_definition(3, 5) == 8 + 3 * 2
said('variant', w(3 * 5) + ' dots, in three rows of five')
said('variant-answer', "that's " + w(v[1, True]) + ' squares', 'three boxes, two squares each: ' + w(6), 'eight plus six makes', w(vt) + ' squares!')
print('ok', t, vt)
