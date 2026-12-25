"""Brute force: squares on a 4 by 4 dot grid, every spoken count, the traps and the variant."""
import json, os, re
from itertools import combinations, permutations, product
from math import comb, factorial

QID = 'amc_practice_amc8_mixed_template:c1-573'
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


def squares(rows, cols):
    """Every 4-dot square, from all pairs of dots taken as one side and turned by 90 degrees."""
    dots = {(x, y) for x in range(cols) for y in range(rows)}
    out = set()
    for a, b in combinations(sorted(dots), 2):
        dx, dy = b[0] - a[0], b[1] - a[1]
        for s in (1, -1):
            c, d = (b[0] - s * dy, b[1] + s * dx), (a[0] - s * dy, a[1] + s * dx)
            if c in dots and d in dots: out.add(frozenset((a, b, c, d)))
    return out


def by_definition(rows, cols):
    n = 0
    for z in combinations([(x, y) for x in range(cols) for y in range(rows)], 4):
        d = sorted((p[0] - r[0]) ** 2 + (p[1] - r[1]) ** 2 for p, r in combinations(z, 2))
        n += d[0] == d[3] and d[4] == d[5] == 2 * d[0]
    return n


def table(rows, cols):
    """(box size k, step a) -> count, a = 0 upright. The snug box is a square with the corners on its sides."""
    t = {}
    for z in squares(rows, cols):
        xs, ys = [p[0] for p in z], [p[1] for p in z]
        k = max(xs) - min(xs)
        assert k == max(ys) - min(ys) and all(p[0] in (min(xs), max(xs)) or p[1] in (min(ys), max(ys)) for p in z)
        top = [p[0] - min(xs) for p in z if p[1] == min(ys)]
        key = k, 0 if len(top) == 2 else top[0]
        t[key] = t.get(key, 0) + 1
    boxes = {k: (cols - k, rows - k) for k in range(1, min(rows, cols))}
    assert t == {(k, a): c * r for k, (c, r) in boxes.items() for a in range(k)}   # k squares per k by k box
    return sum(t.values()), boxes, t


BY = {1: 'one by one', 2: 'two by two', 3: 'three by three'}
total, boxes, t = table(4, 4)
vtotal, vb, _ = table(4, 6)
assert total == by_definition(4, 4) and vtotal == by_definition(4, 6)
reveal(total, 'tilted', 'variant-answer', vtotal)
said('question', w(4 * 4) + ' dots')
nb = {k: c * r for k, (c, r) in boxes.items()}
tilt = {k: nb[k] * (k - 1) for k in boxes}
up = sum(nb.values())
assert up == sum(n for (k, a), n in t.items() if a == 0) and set(boxes) == {1, 2, 3}
c1, r1 = boxes[1]; c2, r2 = boxes[2]
said('upright', f'{w(c1)} squares across, and {w(r1)} down', f'{w(c1)} times {w(r1)}. {w(nb[1])}!',
     f"fit in {w(c2)} spots across, and {w(r2)} spots down. that's {w(nb[2])}", ', plus '.join(w(nb[k]) for k in nb) + f". that's {w(up)} upright")
assert nb[3] == 1
said('tilted', f'{w(up)}! are we done', f'found {w(nb[2])} two by two boxes', f'so, {w(tilt[2])} more', f"just one three by three box, with {w(tilt[3])} tilted squares. that's {w(tilt[3])} more",
     'three as ' + ', or '.join(f'{w(3 - a)} plus {w(a)}' for a in range(1, 3)), f'{w(up)}, plus {w(tilt[2])}, plus {w(tilt[3])} makes')
said('boxtrick', f'{w(nb[1])} small boxes, times one, is {w(nb[1])}. {w(nb[2])} two by two boxes, times two, is {w(2 * nb[2])}.', 'one three by three box, times three, is three',
     ', plus '.join(w(k * nb[k]) for k in nb) + f'. {w(total)} again')
# traps, as spoken
assert A == up and B == total - tilt[2] and C == up + tilt[2] == total - tilt[3] and E == up + tilt[2] + 4 * nb[3]
said('traps', f'missed the {w(tilt[2])} small', f'adds the {w(tilt[2])} small tilted squares, but leaves out the {w(tilt[3])} bigger', f'box four tilted squares, not {w(tilt[3])}')
# variant
said('variant', f'{w(4 * 6)} dots, in four rows of six')
for k, (c, r) in vb.items():
    said('variant-answer', f'{BY[k]} boxes: {w(c)} across, {w(r)} down', f"that's {w(c * r)} squares" if k == 1 else f'{w(c * r)} boxes, {w(k)} squares each: {w(c * r * k)}')
said('variant-answer', ', plus '.join(w(c * r * k) for k, (c, r) in vb.items()) + ' makes')
print('ok', total, vtotal)
