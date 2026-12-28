"""verify.py for 2026-12-28-right-triangles-hypotenuse-325 (amc_practice_amc10_geometry_template:c1-103)."""
import json
import sys
from math import gcd, isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def tris(c):
    """Every right triangle a < b < c with whole sides and hypotenuse c (plain brute force)."""
    return [(a, b) for a in range(1, c) for b in range(a, c) if a * a + b * b == c * c]


def prim(c):
    return [t for t in tris(c) if gcd(*t) == 1]


def recipe(c):
    """Allowed (m, k) pairs."""
    r = range(1, isqrt(c) + 1)
    return [(m, k) for m in r for k in range(1, m) if m * m + k * k == c and gcd(m, k) == 1 and (m + k) % 2]


def legs(m, k):
    return (m * m - k * k, 2 * m * k)


# --- answer
T = tris(325)
assert T == [(36, 323), (80, 315), (91, 312), (125, 300), (165, 280), (195, 260), (204, 253)]
choices = [3, 4, 5, 6, 7]
assert len(T) == 7 == choices[4]

# --- solution 1
assert 5 * 5 * 13 == 325
assert [d for d in range(1, 326) if 325 % d == 0] == [1, 5, 13, 25, 65, 325]
groups = {g: [t for t in T if gcd(*t) == g] for g in (65, 25, 13, 5, 1)}
assert groups == {65: [(195, 260)], 25: [(125, 300)], 13: [(91, 312)], 5: [(80, 315), (165, 280)], 1: [(36, 323), (204, 253)]}
for g, ts in groups.items():
    assert ts == [(g * a, g * b) for a, b in prim(325 // g)]
    # the recipe builds every triangle whose legs share no factor
    assert sorted(tuple(sorted(legs(*p))) for p in recipe(325 // g)) == prim(325 // g)
assert tris(5) == [(3, 4)] and tris(13) == [(5, 12)]
assert max(a for a in range(1, 5) if 2 * a * a < 25) == 3      # short legs 1 to 3
assert max(a for a in range(1, 13) if 2 * a * a < 169) == 9    # short legs 1 to 9
assert [25 - k * k for k in range(1, 4)] == [24, 21, 16] and 16 + 9 == 25 and recipe(25) == [(4, 3)] and legs(4, 3) == (7, 24)
assert [65 - k * k for k in range(1, 6)] == [64, 61, 56, 49, 40] and 2 * 6 * 6 > 65
assert recipe(65) == [(7, 4), (8, 1)] and legs(8, 1) == (63, 16) and legs(7, 4) == (33, 56)
assert [5 * x for x in (63, 16, 33, 56)] == [315, 80, 165, 280]
left = [325 - k * k for k in range(1, 13)]
assert left == [324, 321, 316, 309, 300, 289, 276, 261, 244, 225, 204, 181]
assert 2 * 12 * 12 < 325 < 2 * 13 * 13                         # k < m stops the list at 12
assert [(isqrt(v), k) for k, v in enumerate(left, 1) if isqrt(v) ** 2 == v] == [(18, 1), (17, 6), (15, 10)]
assert gcd(15, 10) == 5 and recipe(325) == [(17, 6), (18, 1)]
assert legs(18, 1) == (323, 36) and legs(17, 6) == (253, 204)
assert sum(len(groups[g]) for g in (65, 25, 13, 5)) == 5 and len(groups[1]) == 2

# --- solution 2: (2*2+1)(2*1+1) = 15 = ordered leg pairs + one flat case
assert 5 % 4 == 13 % 4 == 1 and 5 ** 2 * 13 ** 1 == 325
ordered = [(a, b) for a in range(1, 326) for b in range(0, 326) if a * a + b * b == 325 ** 2]
assert (2 * 2 + 1, 2 * 1 + 1) == (5, 3) and 5 * 3 == 15 == len(ordered)
assert [p for p in ordered if p[1] == 0] == [(325, 0)] and (15 - 1) // 2 == 7

# --- wrong choices, as spoken
A = sum(len(prim(c)) for c in (5, 13, 25))                     # primitives of 5, 13, 25 only
A_all = {(a * 325 // c, b * 325 // c) for c in (5, 13, 25) for a, b in tris(c)}
B = len(tris(65))                                              # hypotenuse 65, times 5
C = sum(len(groups[g]) for g in groups if g > 1)
D = C + len([p for p in recipe(325) if p[1] <= 5])
assert (A, len(A_all), B, C, D) == (3, 3, 4, 5, 6)

# --- variant: hypotenuse 85
V = tris(85)
assert V == [(13, 84), (36, 77), (40, 75), (51, 68)] and len(V) == 4
assert 5 * 17 == 85 and prim(17) == [(8, 15)]
assert (17 * 3, 17 * 4) == (51, 68) and (5 * 8, 5 * 15) == (40, 75)
assert recipe(85) == [(7, 6), (9, 2)] and legs(9, 2) == (77, 36) and legs(7, 6) == (13, 84)
assert (3 * 3 - 1) // 2 == 4

# --- figure: leg ratio 2 matches no real triangle of either question
assert all(abs(2 - b / a) > 0.1 for a, b in T + V)
assert 580 / 290 == 2

# --- script limits
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
sys.path.insert(0, str(ROOT / '.claude/skills/math-explainer/scripts'))
sys.dont_write_bytecode = True
from tts import caption
caps = [n['captions'].get(l) or caption(l, True) for l in lines]
assert max(map(len, caps)) <= 95, [c for c in caps if len(c) > 95]
if '-v' in sys.argv:
    print('\n'.join(f'{len(c):3} {c}' for c in caps))
print(f'OK: answer 7 (choice E), variant 4, {len(lines)} lines')
