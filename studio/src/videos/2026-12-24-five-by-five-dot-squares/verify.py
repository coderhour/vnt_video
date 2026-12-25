"""Brute-force check: squares with all four corners on a 5-row by 5-column dot grid, plus every spoken count, trap and the variant."""
import json, os, re, sys
from itertools import combinations

BANK, QID = 'amc_practice_amc8_mock_test_template', 'c2-577'
ROWS, COLS, VROWS, VCOLS = 5, 5, 5, 6
HERE = os.path.dirname(os.path.abspath(__file__))


def squares(rows, cols):
    """Every 4-dot square, tested on ALL pairs of dots taken as one side (sides turned by 90 degrees)."""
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
    """Independent count: every set of 4 dots with 4 equal shortest distances and 2 equal diagonals twice as long (squared)."""
    n = 0
    for q in combinations([(x, y) for x in range(cols) for y in range(rows)], 4):
        d = sorted((p[0] - r[0]) ** 2 + (p[1] - r[1]) ** 2 for p, r in combinations(q, 2))
        n += d[0] == d[3] and d[4] == d[5] == 2 * d[0]
    return n


def info(q):
    """(box size k, step a): a = 0 is upright, a = 1..k-1 are the tilted squares of that box."""
    xs, ys = [p[0] for p in q], [p[1] for p in q]
    k = max(xs) - min(xs)
    assert k == max(ys) - min(ys)  # the snug box is itself a square
    assert all(p[0] in (min(xs), max(xs)) or p[1] in (min(ys), max(ys)) for p in q)  # corners on its sides
    top = [p[0] - min(xs) for p in q if p[1] == min(ys)]
    return k, (0 if len(top) == 2 else top[0])


def table(rows, cols):
    t = {}
    for q in squares(rows, cols):
        t[info(q)] = t.get(info(q), 0) + 1
    boxes = {k: (cols - k, rows - k) for k in range(1, min(rows, cols))}
    for k, (across, down) in boxes.items():
        for a in range(k):  # each box holds exactly one square per step count
            assert t[(k, a)] == across * down
    assert set(t) == {(k, a) for k in boxes for a in range(k)}
    return t, boxes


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


t, boxes = table(ROWS, COLS)
total = sum(t.values())
upright = sum(n for (k, a), n in t.items() if a == 0)
tilt = {k: sum(n for (j, a), n in t.items() if j == k and a) for k in boxes}  # tilted squares by box size
assert total == by_definition(ROWS, COLS) == sum(c * r * k for k, (c, r) in boxes.items())
assert total == upright + sum(tilt.values())

bank = json.load(open('/home/brad/code/vnt/priv/quiz_banks/' + BANK + '.json'))
def find(o):
    if isinstance(o, dict):
        if o.get('id') == QID and 'choices' in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v)
            if r: return r
q = find(bank)
CH = [int(re.sub(r'\D', '', c)) for c in q['choices']]
assert CH[q['correct_index']] == total
said('question', ', '.join(w(c) for c in CH[:-1]) + ', or ' + w(CH[-1]))
said('tilted', f"{w(total)}, choice {'ABCDE'[q['correct_index']]}!")

# spoken numbers, all rebuilt from the enumeration
said('upright', ', plus '.join(w(c * r) for c, r in boxes.values()) + f". that's {w(upright)} upright squares")
said('tilted', f'{w(upright)}! are we done?', f'found {w(tilt[2])} two by two boxes', f'so, {w(tilt[2])} more!',
     ', plus '.join(w(n) for n in [upright] + [tilt[k] for k in boxes if k > 1]) + ' makes')
said('boxtrick', ', plus '.join(w(c * r * k) for k, (c, r) in boxes.items()) + f'. {w(total)} again!')
before = ' '.join(SAID[s] for s in ('intro', 'asked', 'try1', 'upright')) + SAID['tilted'].split(' makes')[0]
assert not re.search(r'(?<![\w-])' + w(total) + r'(?![\w-])', before.replace(w(ROWS * COLS) + ' dots', '')), 'answer said early'

# traps
A, B, C, D, E = CH
diamonds = {k: t[(k, k // 2)] for k in boxes if k % 2 == 0}     # sides at 45 degrees: equal steps
assert diamonds == {2: 9, 4: 1}
assert A == upright and B == upright + sum(diamonds.values())
assert C == upright + sum(c * r for k, (c, r) in boxes.items() if k > 1)  # one tilted square per box
assert E == total + boxes[3][0] * boxes[3][1]                   # a 4th square in each 3x3 box
said('tilted', f"four three by three boxes, with two tilted squares each. that's {w(tilt[3])} more", f'{w(tilt[4])} more. no bigger')

# every "N across, M down" and "N boxes, times k" phrase, rebuilt from the boxes
BY = {1: 'one by one', 2: 'two by two', 3: 'three by three', 4: 'four by four'}
nb = {k: c * r for k, (c, r) in boxes.items()}
def bx(k): return f"{w(nb[k])} {BY[k]} box{'es' if nb[k] > 1 else ''}"
def row(k): return f'{bx(k)}, times {w(k)}, is {w(nb[k] * k)}'
C1, R1 = boxes[1]
C2, R2 = boxes[2]
C3, R3 = boxes[3]
# a tilted side goes `a` one way and k - a the other, both at least 1: these are all the ways
splits = {k: [(k - a, a) for a in range(1, k)] for k in boxes}
assert all(len(splits[k]) * nb[k] == tilt[k] for k in boxes) and splits[2] == [(1, 1)] and splits[3] == [(2, 1), (1, 2)]
said('tilted', 'one plus one is two: a snug two by two box')
said('upright', f"two by two squares fit in {w(C2)} spots across, and {w(R2)} spots down. that's {w(nb[2])}")
HOLD = {k: 1 + len(splits[k]) for k in boxes}
said('boxtrick', f'so, {w(HOLD[3])} squares in one box', f"that's {w(HOLD[2])} squares", row(1), row(2))
said('tilted', 'tilted sides go ' + ', '.join(f'{w(x)} and {w(y)}' for x, y in splits[4][::-1][:2]) + f', or {w(splits[4][0][0])} and {w(splits[4][0][1])}')
said('upright', f'{w(C1)} squares across, and {w(R1)} down', f'{w(C1)} times {w(R1)}. {w(nb[1])}!', f'{w(C3)} across, {w(R3)} down, so {w(nb[3])}')
assert nb[4] == 1
said('boxtrick', row(3) + f'. the one big box holds {w(HOLD[4])}')
said('traps', f'choice a, {w(A)}, counts only the upright', f'choice b, {w(B)}, ', f'diamonds: {w(diamonds[2])} small, one big',
     f'choice c, {w(C)}, ', 'one tilted square in every box bigger', f'choice e, {w(E)}, ', f'box {w(HOLD[3] + 1)} squares, not {w(HOLD[3])}')

# variant
vt, vb = table(VROWS, VCOLS)
vtotal = sum(vt.values())
assert vtotal == by_definition(VROWS, VCOLS) == sum(c * r * k for k, (c, r) in vb.items())
said('variant', f'{w(VROWS * VCOLS)} dots, in {w(VROWS)} rows of {w(VCOLS)}')
for k, (c, r) in vb.items():
    said('variant-answer', f'{BY[k]} boxes: {w(c)} across, {w(r)} down')
    said('variant-answer', f"that's {w(c * r)} squares" if k == 1 else f'{w(c * r)} boxes, {w(k)} squares each: {w(c * r * k)}')
said('variant-answer', f"{w(vtotal)} squares!")
sums = [w(c * r * k) for k, (c, r) in vb.items()]
said('variant-answer', (', plus '.join(sums) if len(sums) > 2 else ' plus '.join(sums)) + ' makes')
early = SAID['variant'] + ' ' + SAID['try2'] + ' ' + SAID['variant-answer'].split(' makes')[0]
assert not re.search(r'(?<![\w-])' + w(vtotal) + r'(?![\w-])', early), 'variant answer said early'
print(f'{ROWS}x{COLS}: {total} = {upright} upright + {tilt}; variant {VROWS}x{VCOLS}: {vtotal}. ok')
