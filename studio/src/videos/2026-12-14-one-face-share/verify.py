"""verify.py for 2026-12-14-one-face-share (amc_practice_amc8_mixed_template:c1-917).
Brute force: build each n x n x n cube, paint faces, count painted faces per unit cube."""
from fractions import Fraction as F
from itertools import product

def counts(n, faces=('x0', 'x1', 'y0', 'y1', 'z0', 'z1')):
    """faces: which outer faces are painted. z0 = bottom, z1 = top."""
    c = {}
    for x, y, z in product(range(n), repeat=3):
        k = sum([x == 0 and 'x0' in faces, x == n - 1 and 'x1' in faces,
                 y == 0 and 'y0' in faces, y == n - 1 and 'y1' in faces,
                 z == 0 and 'z0' in faces, z == n - 1 and 'z1' in faces])
        c[k] = c.get(k, 0) + 1
    return c

def one_frac(n, faces=('x0', 'x1', 'y0', 'y1', 'z0', 'z1')):
    return F(counts(n, faces).get(1, 0), n ** 3)

# --- main question ---
choices = [4, 5, 6, 7, 8]
correct_index = 2
best = max(choices, key=one_frac)
assert best == choices[correct_index] == 6
# over ALL n >= 3 (brute to 20, formula beyond)
assert max(range(3, 21), key=one_frac) == 6
for n in range(3, 21):
    assert one_frac(n) == F(6 * (n - 2) ** 2, n ** 3)
f = lambda n: F(6 * (n - 2) ** 2, n ** 3)
# climbs up to 6, then only falls (checked to 2000)
assert all(f(n) < f(n + 1) for n in range(3, 6))
assert all(f(n) > f(n + 1) for n in range(6, 2000))

# spoken numbers, sol1-count
assert counts(3)[1] == 6 and 3 ** 3 == 27 and f(3) == F(6, 27)
# sol1-table: one-face counts and totals as spoken
spoken = {4: (24, 64), 5: (54, 125), 6: (96, 216), 7: (150, 343), 8: (216, 512)}
for n, (a, b) in spoken.items():
    assert counts(n)[1] == a and n ** 3 == b
assert 6 * 2 ** 2 == 24 and 6 * 3 ** 2 == 54
# simplified forms shown
assert F(24, 64) == F(3, 8) and F(96, 216) == F(4, 9) and F(216, 512) == F(27, 64)
# per thousand (rounded to nearest whole), "about" for the non-exact ones
per_k = {n: round(float(f(n)) * 1000) for n in choices}
assert per_k == {4: 375, 5: 432, 6: 444, 7: 437, 8: 422}
assert f(4) * 1000 == 375 and f(5) * 1000 == 432          # exact, no "about"
assert all(f(n) * 1000 != per_k[n] for n in (6, 7, 8))       # these get "about"

# sol2 cross-multiplication as spoken
assert 4 * 125 == 500 and 9 * 54 == 486 and 500 > 486       # 4/9 vs 54/125
assert 4 * 343 == 1372 and 9 * 150 == 1350 and 1372 > 1350  # 4/9 vs 150/343

# traps
# E (8): most one-face cubes among the choices, but 512 in all
assert max(choices, key=lambda n: counts(n)[1]) == 8 and counts(8)[1] == 216
# D (7): rounding to whole percents makes 6 and 7 tie at 44
assert round(float(f(6)) * 100) == 44 == round(float(f(7)) * 100)
# B (5): runner-up below 6, 432 per thousand (checked above)
# A (4): "any paint" share is biggest for the smallest cube on the list
anyp = lambda n: 1 - F((n - 2) ** 3, n ** 3)
assert max(choices, key=anyp) == 4 and anyp(4) == F(56, 64)
assert all(anyp(n) > anyp(n + 1) for n in range(3, 100))

# --- variant: only the four side faces painted (top z1 and bottom z0 bare) ---
sides = ('x0', 'x1', 'y0', 'y1')
g = lambda n: F(4 * n * (n - 2), n ** 3)
for n in range(3, 21):
    assert one_frac(n, sides) == g(n) == F(4 * (n - 2), n ** 2)
assert max(range(3, 21), key=lambda n: one_frac(n, sides)) == 4
assert all(g(n) > g(n + 1) for n in range(4, 2000)) and g(3) < g(4)
var_k = {n: round(float(g(n)) * 1000) for n in (3, 4, 5, 6)}
assert var_k == {3: 444, 4: 500, 5: 480, 6: 444}
assert g(4) * 1000 == 500 and g(5) * 1000 == 480 and g(3) == g(6) == F(4, 9)

# off-scale: the only pre-pause figure is a 3x3x3 cube (n = 3, not a choice)
assert 3 not in choices
print("all checks pass: answer C = 6, variant = 4")
