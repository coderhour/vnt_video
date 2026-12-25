"""Checks every number in narration.json / brief.md for the lamp-over-a-ball shadow (c5-146) and its variant."""
import json
from fractions import Fraction as F
from math import pi, hypot, isqrt, isclose
from pathlib import Path

BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')


def blocked(px, r, H):
    """Is table point (px, 0) hidden from the lamp (0, H) by the ball with center (0, r)? No tangent formula used."""
    # closest point of the segment lamp -> table point to the center
    dx, dy = px, -H
    t = max(0, min(1, ((r - H) * dy) / (dx * dx + dy * dy)))
    return hypot(t * dx, H + t * dy - r) < r


def solve(r, H):
    lo = H - r                      # lamp to center
    lt = isqrt(lo * lo - r * r)     # lamp to touching point
    assert lt * lt == lo * lo - r * r
    x = F(H * r, lt)                # solution 1: x / H = r / lt
    assert (x + lt) ** 2 == x ** 2 + H ** 2   # solution 2: equal tangents + Pythagoras
    # brute force: bisect the edge of the blocked region, and count blocked cells of the table
    a, b = 0.0, 100.0
    for _ in range(80):
        m = (a + b) / 2
        a, b = (m, b) if blocked(m, r, H) else (a, m)
    assert isclose(a, float(x), rel_tol=1e-6)
    n, half = 600, float(x) * 1.2
    c = 2 * half / n
    cells = sum(blocked(hypot(-half + (i + .5) * c, -half + (j + .5) * c), r, H) for i in range(n) for j in range(n))
    assert isclose(cells * c * c, pi * float(x) ** 2, rel_tol=5e-3)
    # touching point used in the figures
    T = (F(r * lt, lo), r + F(r * r, lo))
    assert T[0] ** 2 + (T[1] - r) ** 2 == r * r and T[0] ** 2 + (H - T[1]) ** 2 == lt * lt
    assert T[0] / x + T[1] / H == 1           # T is on the ray lamp -> shadow edge
    return lo, lt, x, T


lo, lt, x, T = solve(3, 8)
assert (lo, lt, x, T) == (5, 4, 6, (F(12, 5), F(24, 5)))
assert x ** 2 == 36 and 2 * x == 12 == 2 * (2 * 3)     # shadow 12 wide, ball 6 wide
assert 8 * x + 16 == 64 and 8 * x == 48 and x + 4 == 10

# wrong choices: coefficients of pi
A = F(3) ** 2                       # widest circle
B = (F(5) * F(3, 4)) ** 2           # right ratio, height 5
C = F(4) ** 2                       # tangent length as the radius
D = (F(8) * F(3, 5)) ** 2           # through the end of the widest circle
assert (A, B, C, D) == (9, F(225, 16), 16, F(576, 25))
assert F(15, 4) ** 2 == B and F(24, 5) ** 2 == D
assert (8 - 3) * F(3, 4) == F(15, 4)                   # ray is 15/4 out at the center's height
assert 3 * 5 / hypot(3, 5) < 3 and F(24, 5) < x        # trap D's line cuts the ball, and lands short

lo2, lt2, x2, T2 = solve(4, 9)
assert (lo2, lt2, x2, T2) == (5, 3, 12, (F(12, 5), F(36, 5)))
assert x2 ** 2 == 144


def find(o, qid):
    if isinstance(o, dict):
        if o.get('id') == qid and 'prompt' in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (hit := find(v, qid)):
                return hit


if BANK.exists():
    q = find(json.loads(BANK.read_text()), 'c5-146')
    assert q['choices'][q['correct_index']] == r'\(36\pi\)' and q['correct_index'] == 4

n = json.loads((Path(__file__).parent / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60, len(lines)
assert all(len(l) <= 105 for l in lines), [l for l in lines if len(l) > 105]
print('ok: 36pi (E), variant 144pi,', len(lines), 'lines')
