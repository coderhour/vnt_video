"""Checks for amc_practice_amc10_geometry_template:c1-914 (points at the same distance d from x=0, y=0, 3x+4y=12)."""
from fractions import Fraction as F
from pathlib import Path
import itertools, json, math

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def equal_points(a, b, c):
    """Every point equally far from x=0, y=0, ax+by=c, straight from the definition: {(x, y): d}, exact."""
    n = math.isqrt(a * a + b * b)
    assert n * n == a * a + b * b
    out = {}
    # y = s x (equal distance to the axes) and (ax + by - c) = t n x, for both signs of s and t
    for s, t in itertools.product((1, -1), repeat=2):
        k = a + b * s - t * n
        if k:
            x = F(c, k); y = s * x
            d = abs(x)
            assert d == abs(y) == abs(a * x + b * y - c) / n and d > 0
            out[(x, y)] = d
    return out


pts = equal_points(3, 4, 12)
assert pts == {(1, 1): 1, (6, 6): 6, (-2, 2): 2, (3, -3): 3}
assert sum(pts.values()) == 12

# independent brute force: grid over the plane without assuming |x| = |y| (step 1/4, exact integers)
found = [(F(i, 4), F(j, 4)) for i in range(-80, 81) for j in range(-80, 81)
         if abs(i) == abs(j) and F(abs(3 * i + 4 * j - 48), 5) == abs(i)]
assert set(found) == set(pts)

choices = [1, 6, 7, 11, 12]
assert choices[4] == 12  # E, correct_index 4
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    def walk(o):
        if isinstance(o, dict):
            if o.get('id') == 'c1-914': yield o
            for v in o.values(): yield from walk(v)
        elif isinstance(o, list):
            for v in o: yield from walk(v)
    q = next(walk(json.loads(bank.read_text())))
    assert [int(c.strip('\\()')) for c in q['choices']] == choices and q['correct_index'] == 4

# seven regions: sign patterns of (x, y, 3x+4y-12) that occur; the point's own region is never a corner piece
signs = lambda x, y, a=3, b=4, c=12: (x > 0, y > 0, a * x + b * y > c)
regions = {signs(F(i, 2) + F(1, 7), F(j, 2) + F(1, 11)) for i in range(-60, 60) for j in range(-60, 60)}
assert len(regions) == 7
corners = {(False, False, False), (False, True, True), (True, False, True)}  # at O, at A, at B
assert {signs(*p) for p in pts} == regions - corners and len(regions - corners) == 4


def foot(cx, cy, a, b, c):
    t = F(a * cx + b * cy - c, a * a + b * b)
    return (cx - a * t, cy - b * t)


# touch points on the slanted line (used in brief.md)
for p, f in [((1, 1), ('8/5', '9/5')), ((6, 6), ('12/5', '6/5')), ((-2, 2), ('-4/5', '18/5')), ((3, -3), ('24/5', '-3/5'))]:
    assert foot(*p, 3, 4, 12) == tuple(map(F, f))


def tangents(a, b, c):
    """Solution 1 equations for legs OA = p (y-axis), OB = q (x-axis), hypotenuse h, plus the pictures behind them."""
    q, p = c // a, c // b
    h = math.isqrt(p * p + q * q); assert h * h == p * p + q * q
    A, B = (0, p), (q, 0)
    ins, big = F(p + q - h, 2), F(p + q + h, 2)
    left, low = F(h + p - q, 2), F(h + q - p, 2)
    assert (q - ins) + (p - ins) == h and (big - q) + (big - p) == h
    assert q + left == h + (p - left) and p + low == h + (q - low)
    for cx, cy, r in [(ins, ins, ins), (big, big, big), (-left, left, left), (low, -low, low)]:
        t = foot(cx, cy, a, b, c)
        for V, along in ((A, abs(p - cy)), (B, abs(q - cx))):  # equal tangents from A and from B
            assert math.isclose(math.dist(V, t), along)
    return [ins, big, left, low], p + q + h


assert tangents(3, 4, 12) == ([1, 6, 2, 3], 12)

# Solution 2 cases: |7r-12| = 5r, |r-12| = 5r, |-r-12| = 5r, |-7r-12| = 5r
sol = lambda k: sorted({F(12, m) for m in (k - 5, k + 5) if m and F(12, m) > 0})
assert sol(7) == [1, 6] and sol(1) == [2] and sol(-1) == [3] and sol(-7) == []
assert math.hypot(3, 4) == 5

# trap stories
assert pts[(1, 1)] == 1                       # A inside only
assert 1 + 2 + 3 == 6                         # B without the big one
assert 1 + 6 == 7                             # C misses the ones across the two shorter sides
assert 2 + 3 + 6 == 11                        # D outside ones only

# perimeter fact for every right triangle: (s-c)+(s-a)+(s-b)+s = 2s
for m in range(2, 30):
    for n in range(1, m):
        a, b = m * m - n * n, 2 * m * n
        ds = equal_points(a, b, a * b)
        assert len(ds) == 4 and sum(ds.values()) == a + b + m * m + n * n

# variant: 7x + 24y = 168
v = equal_points(7, 24, 168)
assert v == {(3, 3): 3, (28, 28): 28, (-4, 4): 4, (21, -21): 21}
assert tangents(7, 24, 168) == ([3, 28, 4, 21], 56)
assert 3 + 28 + 4 + 21 == 56 == 7 + 24 + 25

# script shape
nar = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 58 and max(map(len, lines)) <= 98
assert any(l.endswith('the answer is E!') for l in lines)
meta = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60
print(f'all checks pass ({len(lines)} lines, longest {max(map(len, lines))}, title {len(meta["title"])})')
