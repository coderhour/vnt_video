"""Checks for 2026-12-24-angles-climb-by-four (amc_practice_amc10_mixed_template:c1-907). Run from anywhere."""
import json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent


def brute(step, lo=3):
    """{n: angles} for every side count with whole interior angles, all strictly between 0 and 180."""
    out = {}
    for n in range(lo, 400):
        for a in range(1, 180):
            ang = [a + step * i for i in range(n)]
            if ang[-1] < 180 and sum(ang) == 180 * (n - 2):
                out[n] = ang
    return out


def polygon(interior, r=1.0):
    """Exact corners (screen coords, y down, clockwise) of a convex polygon with these angles, sides tangent to a circle."""
    t, pts = -math.pi / 2, []
    for a in interior:
        turn = math.radians(180 - a)
        mid, d = t + turn / 2, r / math.cos(turn / 2)
        pts.append((d * math.cos(mid), d * math.sin(mid)))
        t += turn
    cx = (min(p[0] for p in pts) + max(p[0] for p in pts)) / 2
    cy = (min(p[1] for p in pts) + max(p[1] for p in pts)) / 2
    return [(x - cx, y - cy) for x, y in pts]


def measured(pts):
    n, out = len(pts), []
    for i in range(n):
        p, o, q = pts[i - 1], pts[i], pts[(i + 1) % n]
        u, v = (p[0] - o[0], p[1] - o[1]), (q[0] - o[0], q[1] - o[1])
        out.append(math.degrees(math.acos((u[0] * v[0] + u[1] * v[1]) / math.hypot(*u) / math.hypot(*v))))
    return out


def find(o):
    if isinstance(o, dict):
        if 'choices' in o and 'id' in o:
            yield o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            yield from find(x)


# the question
CHOICES = [6, 7, 8, 9, 12]
ok = brute(4)
assert list(ok) == [3, 4, 5, 6, 8, 9, 10, 12] and len(ok) == CHOICES[2] == 8
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json')
if bank.exists():
    q = next(q for q in find(json.loads(bank.read_text())) if q['id'] == 'c1-907')
    assert [int(''.join(filter(str.isdigit, c))) for c in q['choices']] == CHOICES and q['correct_index'] == 2
for ang in ok.values():  # each one really exists as a convex polygon
    assert all(abs(x - y) < 1e-6 for x, y in zip(measured(polygon(ang)), ang))
assert ok[6] == [110, 114, 118, 122, 126, 130] and ok[3] == [56, 60, 64]
assert ok[12] == list(range(128, 173, 4))

# solution 1: average turn, smallest turn = average - half the climb
for step, want in ((4, [3, 4, 5, 6, 8, 9, 10, 12]), (8, [3, 4, 5, 6, 8, 9])):
    small = {n: 360 / n - step * (n - 1) / 2 for n in range(3, 361)}
    assert [n for n in small if 360 % n == 0 and small[n] > 0] == want == list(brute(step))
    assert all(small[n] > small[n + 1] for n in range(3, 360))  # always shrinks
    for n, ang in brute(step).items():
        assert 180 - ang[-1] == small[n]
turns = lambda n: [180 - a for a in reversed(ok[n])]
assert turns(5) == [64, 68, 72, 76, 80] and turns(4) == [84, 88, 92, 96]
assert turns(12) == list(range(8, 53, 4)) and 360 // 12 == 30 and 11 * 4 == 44 and 30 - 22 == 8
assert 360 // 15 == 24 and 14 * 4 == 56 and 24 - 28 == -4
assert sum(range(-4, 53, 4)) == 360 and len(range(-4, 53, 4)) == 15
assert 360 % 7 and [d for d in range(13, 16) if 360 % d == 0] == [15]

# solution 2: staircase alone
stairs = lambda n: sum(4 * i for i in range(n))
assert (stairs(13), stairs(14)) == (312, 364) and 4 * 12 == 48 and 4 * 13 == 52 and 312 + 52 == 364
assert all(stairs(n) == n * 2 * (n - 1) for n in range(1, 50)) and stairs(12) == 12 * 22
assert [n for n in range(3, 14) if 360 % n == 0] == list(ok)

# traps
assert len([n for n in ok if n <= 9]) == 6 and len(ok) - 1 == 7
assert 360 % 2 == 0 and 360 / 2 - 2 > 0 and len(ok) + 1 == 9  # n = 2 passes the arithmetic, but is no polygon
assert max(ok) == 12

# variant: step 8
v = brute(8)
assert len(v) == 6 and list(v) == [3, 4, 5, 6, 8, 9]
assert (360 // 9, 8 * 8, 40 - 32) == (40, 64, 8) and (360 // 10, 9 * 8, 36 - 36) == (36, 72, 0)
assert v[9] == list(range(108, 173, 8))

# narration limits
scenes = json.loads((HERE / 'narration.json').read_text())['scenes']
lines = [l for s in scenes for l in s['lines']]
assert len(lines) <= 60 and all(len(l) <= 110 for l in lines), [l for l in lines if len(l) > 110]

if __name__ == '__main__':
    print('all checks pass,', len(lines), 'lines')
    for n, r in ((6, 230), (3, 130), (12, 230)):
        print(n, ok[n], [(round(x), round(y)) for x, y in polygon(ok[n], r)])
