"""Verify 2026-11-19-share-one-bike (amc_practice_amc8_mixed_template:c1-108)."""
from fractions import Fraction as F

CHOICES = [2, 3, 4, 5, 6]
CORRECT_INDEX = 2


def times(x, L=24, walk_a=4, walk_b=4, bike=12):
    """Amy bikes x km then walks; Ben walks x km then bikes. Returns (Amy, Ben) in hours."""
    x = F(x)
    return x / bike + (L - x) / walk_a, x / walk_b + (L - x) / bike


def best(L, walk_a, walk_b, bike, steps=100000):
    """Brute force over drop points on a fine grid (exact fractions) + every whole km."""
    pts = {F(L * k, steps) for k in range(steps + 1)} | {F(k) for k in range(L + 1)}
    return min((max(times(x, L, walk_a, walk_b, bike)), x) for x in pts)


# --- main answer ---
t, x = best(24, 4, 4, 12)
assert (t, x) == (4, 12), (t, x)
assert CHOICES[CORRECT_INDEX] == t
# Amy's time falls and Ben's rises as x grows (seesaw), so the tie is the minimum of the later arrival
for k in range(24):
    a0, b0 = times(k); a1, b1 = times(k + 1)
    assert a1 < a0 and b1 > b0
print("answer:", t, "hours, drop at", x, "km  -> choice", "ABCDE"[CORRECT_INDEX])

# --- Solution 1 numbers ---
assert F(18, 12) == F(3, 2) and F(6, 4) == F(3, 2)          # Amy bikes 18 (1.5 h), walks 6 (1.5 h)
assert times(18) == (3, 5)                                   # Amy 3 h, Ben 4.5 + 0.5 = 5 h
assert F(18, 4) == F(9, 2) and F(6, 12) == F(1, 2)
assert F(12, 12) == 1 and F(12, 4) == 3 and times(12) == (4, 4)  # 1 + 3 for both

# --- Solution 2: every km has one biker + one walker; times always add to 8 h ---
assert 60 / 12 == 5 and 60 / 4 == 15 and 5 + 15 == 20
assert 20 * 24 == 480 and 480 / 60 == 8
for k in range(0, 2401):
    a, b = times(F(k, 100))
    assert a + b == 8 and max(a, b) >= 4
print("sol2: Amy + Ben = 8 h for every drop point, so the later one >= 4 h")

# --- traps (as spoken) ---
assert F(24, 12) == 2                                    # A: bike only
assert (12 + 4) / 2 == 8 and F(24, 8) == 3               # B: averaged speeds
assert times(12) == (4, 4) and F(12, 4) == 3 and F(12, 12) == 1  # walk 3 h, bike 1 h each
assert max(times(18)) == 5 and max(times(6)) == 5        # D: drop at 18 or 6 -> someone walks 18 km
assert times(6)[0] == 5 and times(18)[1] == 5
assert F(24, 4) == 6                                     # E: walk only
print("traps: A 2, B 3, D 5, E 6 reproduced")

# --- variant: Ben walks 6, Amy walks 4, bike 12, 36 km ---
VA = dict(L=36, walk_a=4, walk_b=6, bike=12)
vt, vx = best(36, 4, 6, 12)
assert (vt, vx) == (5, 24), (vt, vx)
assert times(18, **VA) == (6, F(9, 2))                   # halfway: Amy 1.5 + 4.5 = 6, Ben 3 + 1.5 = 4.5
assert F(18, 12) == F(3, 2) and F(18, 4) == F(9, 2) and F(18, 6) == 3
assert (6 - F(9, 2)) * 60 == 90                          # gap 1.5 h = 90 min
assert 15 - 5 == 10 and 60 / 6 == 10 and 10 - 5 == 5     # Amy saves 10 min/km, Ben loses 5 min/km
assert 90 / (10 + 5) == 6 and 18 + 6 == 24
assert F(24, 12) == 2 and F(12, 4) == 3 and F(24, 6) == 4 and F(12, 12) == 1
assert times(24, **VA) == (5, 5)
# equal split is NOT best in the variant (needs real work)
assert max(times(18, **VA)) == 6 > vt
# other order (Ben bikes first): drop at 12 km, Ben 1 + 4, Amy 3 + 2 -> 5 h too
assert times(12, L=36, walk_a=6, walk_b=4, bike=12) == (5, 5)
print("variant: answer", vt, "hours, drop at", vx, "km")

# --- off-scale checks for figures drawn before the pauses ---
def nearest(v):
    return min(CHOICES, key=lambda c: abs(c - v))

DROP_FRAC = F(7, 10)   # main figure: bike icon drawn at 70% of the road (unlabelled)
m = max(times(24 * DROP_FRAC))
assert nearest(m) != 4, m
print("main figure: drop drawn at 70% -> measured later arrival", float(m), "nearest choice", nearest(m))
VDROP = F(2, 5)        # variant figure: bike at 40% of the 36 km road
vm = max(times(36 * VDROP, **VA))
assert abs(vm - 5) > F(1, 2), vm
print("variant figure: drop drawn at 40% -> measured", float(vm), "(answer 5)")
print("all checks passed")
