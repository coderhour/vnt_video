"""Check every number in the video: brute force from the definition, both solutions, traps, variant, bank, script."""
import json
from fractions import Fraction as F
from math import isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent


def brute(k, limit=2000):
    """Right triangles a <= b < c, whole sides, area = k * perimeter. Straight from the definition."""
    out = []
    for a in range(1, limit):
        for b in range(a, limit):
            # area = k*P  <=>  a*b = 2k(a+b+c), so c is forced; no factoring used
            if a * b % (2 * k) == 0:
                c = a * b // (2 * k) - a - b
                if c > b and a * a + b * b == c * c:
                    out.append((a, b, c))
    return out


def by_pairs(k):
    r = int(2 * k)
    return [(d + 2 * r, 2 * r * r // d + 2 * r, d + 2 * r * r // d + 2 * r)
            for d in range(1, isqrt(2 * r * r) + 1) if 2 * r * r % d == 0]


# legs can't exceed 2r + 2r^2 = 84 (r = 6) or 144 (r = 8), so 2000 is far past the end
MAIN = [(13, 84, 85), (14, 48, 50), (15, 36, 39), (16, 30, 34), (18, 24, 30), (20, 21, 29)]
VAR = [(17, 144, 145), (18, 80, 82), (20, 48, 52), (24, 32, 40)]
VAR_PAIRS = [(1, 128), (2, 64), (4, 32), (8, 16)]
assert brute(3) == by_pairs(3) == MAIN and brute(4) == by_pairs(4) == VAR
assert [(a - 16, b - 16) for a, b, _ in VAR] == VAR_PAIRS and len(VAR) == 4
assert (6, 8, 10) in brute(1) and 6 * 8 // 2 == 6 + 8 + 10 == 24

# solution 1, both directions
for k, ts in ((3, MAIN), (4, VAR)):
    r = 2 * k
    for a, b, c in ts:
        assert a * b == r * (a + b + c) and c == a + b - 2 * r and (a - 2 * r) * (b - 2 * r) == 2 * r * r and a > 2 * r
for a in range(-30, 60):
    for b in range(-30, 60):
        row = a * b - 12 * a - 12 * b + 72
        assert (a + b - 12) ** 2 - a * a - b * b == 2 * row and (a - 12) * (b - 12) == row + 72
        x, y = a - 6, b - 6
        assert (x - 6) * (y - 6) == (x * y - 6 * x - 6 * y - 36) + 72 and x - 6 == a - 12
        row = a * b - 16 * a - 16 * b + 128
        assert (a + b - 16) ** 2 - a * a - b * b == 2 * row and (a - 16) * (b - 16) == row + 128
assert 13 + 84 - 12 == 85 and 13 + 84 + 85 == 182 and 13 * 84 // 2 == 546 == 3 * 182
assert [72 % d for d in (5, 7)] == [2, 2]
# why "both numbers are positive" matters: the only negative pair with positive legs is a fake
assert [(12 - p, 12 - 72 // p) for p in range(1, 12) if 72 % p == 0 and 72 // p < 12] == [(4, 3), (3, 4)]

# figure used on screen: legs 16 (up) and 30 (across), circle centre (6, 6)
a, b, c, r = 16, 30, 34, 6
T = (F(b) - F(24 * 30, 34), F(24 * 16, 34))
assert (T[0] - 6) ** 2 + (T[1] - 6) ** 2 == r * r and 16 * T[0] + 30 * T[1] == 480
# solution 2: triangle = square + two strips = leftover x by y piece = half the rectangle
x, y = a - r, b - r
assert (x, y) == (10, 24) and r * r + r * x + r * y == x * y == a * b // 2 == 240


def flip(p, u, v):
    """Mirror p across the perpendicular bisector of uv (swaps u and v)."""
    d = (v[0] - u[0], v[1] - u[1])
    m = (F(u[0] + v[0], 2), F(u[1] + v[1], 2))
    t = 2 * ((p[0] - m[0]) * d[0] + (p[1] - m[1]) * d[1]) / F(d[0] ** 2 + d[1] ** 2)
    return (p[0] - t * d[0], p[1] - t * d[1])


assert flip(T, (6, 6), (30, 0)) == (30, 6) and flip(T, (6, 6), (0, 16)) == (6, 16)

# traps
assert by_pairs(F(3, 2)) == [(7, 24, 25), (8, 15, 17), (9, 12, 15)]                # A: r = 3 instead of 6
assert all(x * y == 3 * (x + y + z) for x, y, z in by_pairs(F(3, 2)))            # so area is only 3/2 perimeters
assert [(6 - p, 6 - 18 // p) for p in range(1, 6) if 18 % p == 0 and 18 // p < 6] == []
neg = [(p, 72 // p) for p in range(1, 9) if 72 % p == 0 and 12 - 72 // p > 0]
assert neg == [(8, 9)] and (12 - 8, 12 - 9, 4 + 3 - 12) == (4, 3, -5) and len(MAIN) + 1 == 7   # C
DIV = [d for d in range(1, 73) if 72 % d == 0]
assert DIV[:9] == [1, 2, 3, 4, 6, 8, 9, 12, 18] and [72 // d for d in DIV[6:9]] == [8, 6, 4]   # D: three flips
assert len(DIV) == 12                                                            # E

# script limits
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
assert max(len(n['captions'].get(l, l)) for l in lines) <= 98

bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c5-105' and 'choices' in o:
                return o
            o = list(o.values())
        return next((h for v in o if isinstance(v, (dict, list)) and (h := find(v))), None)
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 1 and [c.strip('\\()') for c in q['choices']] == ['3', '6', '7', '9', '12']
print('all checks pass: 6 triangles (B), variant 4;', len(lines), 'lines')
