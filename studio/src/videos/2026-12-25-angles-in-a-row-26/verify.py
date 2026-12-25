"""Checks every number in narration.json / brief.md. Run from anywhere; `verify.py --coords` prints the figures."""
import json, math, random, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SLUG = HERE.name


def T(n):
    return n * (n + 1) // 2


# --- main question: brute force over the interior angles (consecutive whole numbers, each 1..179)
def side_counts(step, ok=lambda a: True):
    return [n for n in range(3, 180) if any(
        ok(a) and sum(a + step * i for i in range(n)) == 180 * (n - 2)
        for a in range(1, 180 - step * (n - 1)))]


sides = side_counts(1)
assert sides == [3, 5, 9, 15, 16]
choices = [9, 15, 16, 25, 26]
assert choices[2] == max(sides) == 16  # correct_index 2
# the angles do not have to go around in order: only their sum matters, so the count above covers every order

# solution 1: leftover after the smallest run 1..n
assert (1 + 26) * 13 == T(26) == 351 and T(27) == 378 and 360 - 351 == 9
left = {n: 360 - T(n) for n in range(16, 27)}
assert left == {26: 9, 25: 35, 24: 60, 23: 84, 22: 107, 21: 129, 20: 150, 19: 170, 18: 189, 17: 207, 16: 224}
assert T(25) == 325 and T(24) == 300 and 60 == 2 * 24 + 12
assert {n: divmod(v, n) for n, v in left.items()} == {
    26: (0, 9), 25: (1, 10), 24: (2, 12), 23: (3, 15), 22: (4, 19), 21: (6, 3), 20: (7, 10),
    19: (8, 18), 18: (10, 9), 17: (12, 3), 16: (14, 0)}
assert 19 * 9 == 171 == left[19] + 1
assert (1 + 16) * 8 == 136 == T(16) and 16 * 14 == 224
turns = list(range(15, 31))
assert len(turns) == 16 and sum(turns) == 360 and (15 + 30) * 8 == 360
inside = sorted(180 - t for t in turns)
assert inside == list(range(150, 166)) and sum(inside) == 14 * 180

# solution 2: n x (first + last) = 720, exactly one of the two is odd, first + last > n
pairs = [(n, 720 // n) for n in range(3, 721) if 720 % n == 0 and 720 // n > n and (n + 720 // n) % 2 == 1]
assert [n for n, _ in pairs] == sides and pairs[-1] == (16, 45) and (45 - 15) // 2 == 15
assert 720 == 16 * 45 and 27 * 27 == 729 > 720 > 26 * 26
assert [m for m in range(16, 27, 16)] == [16]
assert [d for d in range(3, 27, 2) if 45 % d == 0] == [3, 5, 9, 15]

# traps
assert sum(range(36, 45)) == 360 and len(range(36, 45)) == 9
assert sum(range(17, 32)) == 360 and len(range(17, 32)) == 15
assert 360 / 16 == 22.5 and 360 % 16 != 0 and 360 % 15 == 0
assert sum(range(2, 27)) == 350 and len(range(2, 27)) == 25 and sum(range(2, 28)) == 377
assert [a for a in range(1, 60) if sum(range(a, a + 25)) == 360 or sum(range(a, a + 26)) == 360] == []

# --- variant: consecutive odd whole numbers
odd = side_counts(2, lambda a: a % 2 == 1)
assert max(odd) == 18
assert sum(range(1, 36, 2)) == 324 == 9 * 36 and len(range(1, 36, 2)) == 18
assert 324 + 37 == 361 and 360 - 324 == 36 == 18 * 2
vt = list(range(3, 38, 2))
assert len(vt) == 18 and sum(vt) == 360 and [180 - t for t in reversed(vt)] == list(range(143, 178, 2))


# --- figures: real convex polygons with exactly these turns
def solve3(m, b):
    a = [r + [v] for r, v in zip(m, b)]
    k = len(a)
    for i in range(k):
        p = max(range(i, k), key=lambda r: abs(a[r][i]))
        a[i], a[p] = a[p], a[i]
        for r in range(k):
            if r != i:
                f = a[r][i] / a[i][i]
                a[r] = [x - f * y for x, y in zip(a[r], a[i])]
    return [a[i][k] / a[i][i] for i in range(k)]


def polygon(ts, radius):
    """Vertices (y down, clockwise on screen); corner i has turn ts[i]. Sides as equal as closing allows."""
    d, ang = [], 0
    for t in ts:  # side i runs from corner i to corner i + 1
        ang += t
        d.append((math.cos(math.radians(ang)), math.sin(math.radians(ang))))
    sx, sy = sum(x for x, _ in d), sum(y for _, y in d)
    l = solve3([[sum(x * x for x, _ in d), sum(x * y for x, y in d)],
                [sum(x * y for x, y in d), sum(y * y for _, y in d)]], [-sx, -sy])
    side = [1 + l[0] * x + l[1] * y for x, y in d]
    pts, x, y = [], 0, 0
    for s, (dx, dy) in zip(side, d):
        pts.append((x, y))
        x, y = x + s * dx, y + s * dy
    assert math.hypot(x, y) < 1e-9 and min(side) > 0
    cx = (min(p[0] for p in pts) + max(p[0] for p in pts)) / 2
    cy = (min(p[1] for p in pts) + max(p[1] for p in pts)) / 2
    k = radius / max(math.hypot(p[0] - cx, p[1] - cy) for p in pts)
    return [((p[0] - cx) * k, (p[1] - cy) * k) for p in pts], side


def measured_turns(pts):
    out = []
    for i in range(len(pts)):
        a, b, c = pts[i - 1], pts[i], pts[(i + 1) % len(pts)]
        h1 = math.atan2(b[1] - a[1], b[0] - a[0])
        h2 = math.atan2(c[1] - b[1], c[0] - b[0])
        out.append(math.degrees((h2 - h1) % (2 * math.pi)))
    return out


def mixed(ts):
    """The order whose sides come out most equal (seeded search)."""
    rnd, best = random.Random(1), None
    for _ in range(3000):
        o = ts[:]
        rnd.shuffle(o)
        _, s = polygon(o, 1)
        if best is None or max(s) / min(s) < best[0]:
            best = (max(s) / min(s), o)
    return best[1]


PENTAGON = [70, 73, 71, 74, 72]
SIXTEEN = [15, 28, 21, 26, 17, 30, 20, 25, 16, 27, 22, 24, 18, 29, 19, 23]
assert sorted(PENTAGON) == list(range(70, 75)) and sum(PENTAGON) == 360
assert sorted(180 - t for t in PENTAGON) == [106, 107, 108, 109, 110]
assert sorted(SIXTEEN) == turns
for ts, r in ((PENTAGON, 270), (SIXTEEN, 270)):
    pts, side = polygon(ts, r)
    assert all(abs(a - b) < 1e-6 for a, b in zip(measured_turns(pts), ts))
    assert max(side) / min(side) < 1.6
    if '--coords' in sys.argv:
        print(', '.join(f'({round(x)}, {round(y)}) {t}°' for (x, y), t in zip(pts, ts)), 'side ratio %.2f' % (max(side) / min(side)))
if '--mix' in sys.argv:
    print(mixed(turns))

# --- packaging
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60, len(lines)
assert all(k in lines for k in n.get('captions', {})), [k for k in n['captions'] if k not in lines]
assert not any(c.isdigit() for l in lines for c in l.replace('AMC 10', ''))
sys.path.insert(0, str(HERE.parents[3] / '.claude/skills/math-explainer/scripts'))
from tts import caption
for l in lines:
    c = n['captions'].get(l) or caption(l, True)
    assert len(c) <= 100, (len(c), c)
    if '--captions' in sys.argv:
        print(c)
meta = json.loads((HERE.parents[3] / 'videos' / SLUG / 'meta.json').read_text())
assert meta['title'] == n['title'] and len(meta['title']) <= 60
assert 'CHAPTERS' not in meta['description'] and '0:00 The question' in meta['description']
print('all checks pass:', sides, '->', max(sides), '| variant', max(odd), '| lines', len(lines))
