"""Verify amc_practice_amc10_mixed_template:c4-095 and its variant.
(x+1)(x+3)(x+5)(x+7) = k has four different real solutions for how many integers k?  Answer 24 (choice D).
Variant: (x+1)(x+3)(x+7)(x+9) = k  ->  99.
"""
import sympy as sp

x, u, t = sp.symbols("x u t", real=True)


def distinct_real_roots(poly_expr, k):
    p = sp.Poly(sp.expand(poly_expr - k), x)
    return len(set(sp.real_roots(p)))


# --- Brute force: original -------------------------------------------------
P = (x + 1) * (x + 3) * (x + 5) * (x + 7)
counts = {k: distinct_real_roots(P, k) for k in range(-40, 41)}
good = [k for k, c in counts.items() if c == 4]
assert good == list(range(-15, 9)), good
assert len(good) == 24
choices = [9, 16, 23, 24, 25]
assert choices[3] == len(good)  # correct_index 3
# edge cases named in the narration
assert counts[9] == 3          # beam touches the hump: two solutions merge
assert counts[10] == 2         # above the hump: two crossings
assert counts[-16] == 2        # beam touches both dips
assert counts[-17] == 0        # below the dips: none
assert counts[0] == 4          # zeros -1,-3,-5,-7

# --- Solution 1: pair and substitute ---------------------------------------
assert sp.expand((x + 1) * (x + 7)) == x**2 + 8 * x + 7
assert sp.expand((x + 3) * (x + 5)) == x**2 + 8 * x + 15
assert (7 + 15) // 2 == 11
U = x**2 + 8 * x + 11
assert sp.expand((U - 4) - (x**2 + 8 * x + 7)) == 0
assert sp.expand((U + 4) - (x**2 + 8 * x + 15)) == 0
assert sp.expand((u - 4) * (u + 4)) == u**2 - 16
assert sp.expand(P - (U**2 - 16)) == 0
assert sp.expand((x + 4) ** 2) == x**2 + 8 * x + 16
assert sp.expand(U - ((x + 4) ** 2 - 5)) == 0  # u = (x+4)^2 - 5 >= -5
# k+16 > 0 and sqrt(k+16) < 5  <=>  -16 < k < 9
assert [k for k in range(-40, 41) if 0 < k + 16 < 25] == good
assert 15 + 1 + 8 == 24
# each u > -5 gives two x, u = -5 gives one, u < -5 none
for uv, n in [(-4, 2), (-5, 1), (-6, 0), (3, 2)]:
    assert len(set(sp.real_roots(sp.Poly(U - uv, x)))) == n

# --- Solution 2: mirror / graph --------------------------------------------
Pt = sp.expand(P.subs(x, t - 4))
assert sp.expand(Pt - (t - 3) * (t - 1) * (t + 1) * (t + 3)) == 0
assert sp.expand(Pt - (t**2 - 1) * (t**2 - 9)) == 0
assert Pt.subs(t, 0) == 9                      # hump
assert Pt.subs(t, sp.sqrt(5)) == -16           # dips at t^2 = 5
# two numbers eight apart: product a(a+8) minimal at a = -4, value -16
assert min(a * (a + 8) for a in [sp.Rational(n, 100) for n in range(-1000, 200)]) == -16
crit = sp.solve(sp.diff(Pt, t), t)
assert set(crit) == {0, sp.sqrt(5), -sp.sqrt(5)}
assert sp.Rational(-1 + -7, 2) == -4  # zeros evenly spaced around -4

# --- Traps ------------------------------------------------------------------
assert len([k for k in good if k >= 0]) == 9          # A: only k >= 0
assert 8 - (-15) == 23                                # C: subtract the ends
assert len(good) + 1 == 25 and counts[9] == 3         # E: include k = 9

# --- Variant ----------------------------------------------------------------
V = (x + 1) * (x + 3) * (x + 7) * (x + 9)
assert sp.expand((x + 1) * (x + 9)) == x**2 + 10 * x + 9
assert sp.expand((x + 3) * (x + 7)) == x**2 + 10 * x + 21
UV = x**2 + 10 * x + 15
assert (9 + 21) // 2 == 15
assert sp.expand(V - (UV**2 - 36)) == 0
assert sp.expand(UV - ((x + 5) ** 2 - 10)) == 0
vgood = [k for k in range(-60, 90) if distinct_real_roots(V, k) == 4]
assert vgood == list(range(-35, 64)), vgood
assert len(vgood) == 99
assert [k for k in range(-60, 90) if 0 < k + 36 < 100] == vgood
assert V.subs(x, -5) == 64

print("all checks pass: answer 24 (D), variant 99")
