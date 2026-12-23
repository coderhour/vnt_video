"""verify.py for 2026-12-21-iced-sugar-slab (amc_practice_amc8_mixed_template:c1-912).
Brute force: count painted faces of every unit cube in an a x b x c box."""
from collections import Counter

CHOICES = [70, 72, 84, 96, 112]
CORRECT_INDEX = 2


def counts(a, b, c):
    """Counter: number of painted faces -> number of unit cubes."""
    k = Counter()
    for x in range(a):
        for y in range(b):
            for z in range(c):
                f = 0
                for v, n in ((x, a), (y, b), (z, c)):
                    if n == 1:
                        f += 2
                    else:
                        f += (v == 0) + (v == n - 1)
                k[f] += 1
    return k


def one_two(a, b, c):
    k = counts(a, b, c)
    return k[1], k[2]


# --- main question: box 2 cubes tall, 40 one-face, 36 two-face ---
sols = [(2, m, n) for m in range(1, 60) for n in range(m, 60) if one_two(2, m, n) == (40, 36)]
assert sols == [(2, 6, 7)], sols
ans = 2 * 6 * 7
assert ans == 84 == CHOICES[CORRECT_INDEX]

# every cube in a 2-tall box is painted; exactly 8 have three faces; none has 0 or 4+
k = counts(2, 6, 7)
assert k[0] == 0 and k[3] == 8 and set(k) == {1, 2, 3}, k
assert 40 + 36 == 76          # spoken: forty plus thirty-six is seventy-six
assert 76 + 8 == 84           # spoken: plus eight corners
# general fact for any 2-tall box with m, n >= 3 (spoken in sol2): no bare cube, 8 three-face cubes
for m in range(3, 25):
    for n in range(3, 25):
        k = counts(2, m, n)
        assert k[0] == 0 and k[3] == 8 and max(k) == 3

# Solution 1 (top view): one-face cubes are only on top and bottom; 40 / 2 = 20 per layer
assert 40 // 2 == 20
# per layer: the inside rectangle is (m-2) by (n-2); two-face cubes per layer = border minus 4 corners
assert 36 // 2 == 18          # each layer has 18
assert 18 // 2 == 9           # the border has each inner side twice -> inner sides add to 9
assert counts(2, 6, 7)[1] == 2 * (4 * 5)
# side faces (2 tall) have no one-face cubes: every cube of a side face also touches top or bottom
# (implied by the brute force: one-face total == top + bottom insides)
# pairs adding to 9 (smallest first) and their products (spoken in sol1-pairs)
pairs = [(a, 9 - a) for a in range(1, 5)]
assert pairs == [(1, 8), (2, 7), (3, 6), (4, 5)]
assert [a * b for a, b in pairs] == [8, 14, 18, 20]
assert [p for p in pairs if p[0] * p[1] == 20] == [(4, 5)]
assert (4 + 2, 5 + 2) == (6, 7)
assert 6 * 7 == 42 and 42 * 2 == 84

# --- traps (all worded "That's what you'd get if..." or checked as boxes) ---
# 96: a 2 x 4 x 12 box fits the forty one-face clue only: two-face would be 48
assert one_two(2, 4, 12) == (40, 48) and 2 * 4 * 12 == 96
# also: a box 3 tall, 3 x 4 x 8, gives exactly 40 and 36 (ignoring "2 cubes tall")
assert one_two(3, 4, 8) == (40, 36) and 3 * 4 * 8 == 96
allsols = sorted({tuple(sorted((a, b, c))) for a in range(1, 40) for b in range(1, 40) for c in range(1, 40)
                  if a <= b <= c and one_two(a, b, c) == (40, 36)})
print("all boxes with (40,36):", allsols)
assert allsols == [(2, 6, 7), (3, 4, 8)], allsols
# 72: a 2 x 4 x 9 box fits the thirty-six two-face clue only: one-face would be 28
assert one_two(2, 4, 9) == (28, 36) and 2 * 4 * 9 == 72
# 70: the only 2-tall box of 70 cubes with sides >= 3 is 2 x 5 x 7: counts 30 and 32, both too few
b70 = [(m, n) for m in range(3, 36) for n in range(m, 36) if 2 * m * n == 70]
assert b70 == [(5, 7)] and one_two(2, 5, 7) == (30, 32)
# 112: 2-tall boxes of 112 cubes (sides >= 3): 4 x 14 and 7 x 8, both have too many of both kinds
b112 = [(m, n) for m in range(3, 60) for n in range(m, 60) if 2 * m * n == 112]
assert b112 == [(4, 14), (7, 8)]
assert one_two(2, 4, 14) == (48, 56) and one_two(2, 7, 8) == (60, 44)
for m, n in b112:
    o, t = one_two(2, m, n)
    assert o > 40 and t > 36
# any 2-tall total must be 40 + 36 + 8 = 84 (sol2), so 70, 72, 96, 112 are all impossible
for v in (70, 72, 96, 112):
    assert v != 40 + 36 + 8

# --- variant: 2 cubes tall, 42 one-face, 40 two-face ---
vs = [(2, m, n) for m in range(1, 60) for n in range(m, 60) if one_two(2, m, n) == (42, 40)]
assert vs == [(2, 5, 9)], vs
assert 42 // 2 == 21 and 40 // 4 == 10
vpairs = [(a, 10 - a) for a in range(1, 6)]
assert [p for p in vpairs if p[0] * p[1] == 21] == [(3, 7)]
assert (3 + 2, 7 + 2) == (5, 9) and 5 * 9 == 45 and 45 * 2 == 90
assert 42 + 40 == 82 and 82 + 8 == 90
VARIANT = 90
assert counts(2, 5, 9)[3] == 8

# --- off-scale figure before the pause: footprint drawn 3 : 2 (no grid, no labels) ---
drawn = 3 / 2
ratios = {"answer 6x7": 7 / 6, "72 as 4x9": 9 / 4, "96 as 4x12": 12 / 4, "70 as 5x7": 7 / 5, "112 as 7x8": 8 / 7}
near = min(ratios, key=lambda k: abs(ratios[k] - drawn))
assert near != "answer 6x7", near
print("drawn ratio nearest:", near)
print("OK: answer", ans, "variant", VARIANT)

# --- thickness as a ruler: the slab is known to be 2 cubes tall, drawn 600 x 400 x 120 px ---
cube_px = 120 / 2
implied = 2 * (600 / cube_px) * (400 / cube_px)
nearest = min(CHOICES, key=lambda c: abs(c - implied))
assert nearest != 84, (implied, nearest)
print("thickness-ruler volume", round(implied), "nearest choice", nearest)
# generic top view before sol1-pairs is UNCOUNTABLE (no cell lines), so no count can be read off it
