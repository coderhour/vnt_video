"""Checks every number in narration.json / brief.md. Run from anywhere; `verify.py --coords` prints the figures."""
import json, math, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SLUG = HERE.name


def reachable(n):
    """All (sum, largest) pairs of n different whole angles from 1..179, by brute force (subset DP); min largest per polygon sum."""
    target = 180 * (n - 2)
    sums = [set() for _ in range(n + 1)]
    sums[0].add(0)
    for a in range(1, 180):  # a is the largest angle used so far
        if target - a in sums[n - 1]:
            return a
        for k in range(n, 0, -1):
            sums[k] |= {s + a for s in sums[k - 1] if s + a <= target}


# --- main question
assert reachable(9) == 144
assert [136, 140, 144, 148, 152][2] == 144  # correct_index 2
# solution 1
assert 7 * 180 == 1260 == 9 * 140
win = list(range(136, 145))
assert len(win) == 9 and sum(win) == 1260 and win[4] == 140
assert [140 + d for d in range(-4, 5)] == win
low = list(range(135, 144))
assert len(low) == 9 and sum(low) == 1251 == 1260 - 9 and [w - 1 for w in win] == low
# solution 2
assert 360 / 9 == 40 and sum(range(37, 46)) == 9 * 41 == 369 and len(range(37, 46)) == 9
assert sum(range(36, 45)) == 9 * 40 == 360 and sorted(180 - t for t in range(36, 45)) == win and 180 - 36 == 144
# traps
assert 180 - 44 == 136 and 180 - 40 == 140
up = list(range(140, 149))
assert len(up) == 9 and sum(up) == 1296 == 1260 + 36
three = list(range(128, 153, 3))
assert three == [128, 131, 134, 137, 140, 143, 146, 149, 152] and sum(three) == 1260

# --- variant: eight angles
assert reachable(8) == 139
assert 360 / 8 == 45 and sum(range(42, 50)) == 4 * 91 == 364 and 42 + 49 == 91
assert sum(range(41, 49)) == 4 * 89 == 356 and 41 + 48 == 89 and 360 - 356 == 4
vt = list(range(41, 48)) + [52]
assert len(set(vt)) == 8 and sum(vt) == 360 and 180 - 41 == 139
assert sorted(180 - t for t in vt) == [128, 133, 134, 135, 136, 137, 138, 139]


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


NONAGON = [36, 42, 38, 44, 37, 41, 39, 43, 40]
WIDE = [28, 46, 34, 49, 31, 43, 37, 52, 40]
OCTAGON = [41, 46, 43, 52, 42, 45, 47, 44]
assert sorted(NONAGON) == list(range(36, 45)) and sorted(OCTAGON) == vt and sorted(180 - t for t in WIDE) == three
for ts, r in ((NONAGON, 280), (WIDE, 280), (OCTAGON, 280)):
    pts, side = polygon(ts, r)
    assert all(abs(a - b) < 1e-6 for a, b in zip(measured_turns(pts), ts))
    assert max(side) / min(side) < 2, max(side) / min(side)
    if '--coords' in sys.argv:
        print(', '.join(f'({x:.1f}, {y:.1f}) {t}/{180 - t}' for (x, y), t in zip(pts, ts)), 'side ratio %.2f' % (max(side) / min(side)))

# --- packaging
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60, len(lines)
assert all(k in lines for k in n['captions']), [k for k in n['captions'] if k not in lines]
assert not any(c.isdigit() for l in lines for c in l)
sys.path.insert(0, str(HERE.parents[3] / '.claude/skills/math-explainer/scripts'))
from tts import caption
for l in lines:
    c = n['captions'].get(l) or caption(l, True)
    if '--captions' in sys.argv:
        print(len(c), c)
    else:
        assert len(c) <= 100, (len(c), c)
meta = json.loads((HERE.parents[3] / 'videos' / SLUG / 'meta.json').read_text())
assert meta['title'] == n['title'] and len(meta['title']) <= 60
assert '0:00 The question' in meta['description'].split('\n')
print('all checks pass: 144 | variant 139 | lines', len(lines))
