"""Verify every number in the SAT parabola-meets-line video (run: python3 verify.py)."""
from fractions import Fraction as F
import sympy as sp

x, c, k = sp.symbols("x c k")


def meets(par, line):
    """Real meeting x-values of y=par and y=line."""
    return sorted(r for r in sp.solve(sp.Eq(par, line), x) if r.is_real)


# --- Main question: y = x^2 - 4x + c, y = 2x - 3, exactly one meeting point ---
diff = sp.expand((x**2 - 4*x + c) - (2*x - 3))
assert diff == x**2 - 6*x + c + 3
disc = sp.discriminant(diff, x)
assert sp.expand(disc) == 36 - 4*(c + 3) == sp.expand(24 - 4*c)
assert sp.solve(disc, c) == [6]
# brute force over integer c: only c = 6 gives one point
assert [cc for cc in range(-50, 51) if len(meets(x**2 - 4*x + cc, 2*x - 3)) == 1] == [6]
assert meets(x**2 - 4*x + 6, 2*x - 3) == [3] and 2*3 - 3 == 3          # touch point (3, 3)
# Solution 2: completing the square, x^2 - 6x + (c+3) = (x-3)^2 + (c-6)
assert sp.expand((x - 3)**2 + (c - 6)) == diff
# Desmos-style slider: c = 5 two points, c = 7 none
assert len(meets(x**2 - 4*x + 5, 2*x - 3)) == 2 and len(meets(x**2 - 4*x + 7, 2*x - 3)) == 0
assert meets(x**2 - 4*x + 5, 2*x - 3) == [2, 4]

# --- Traps (choices -2, 4, 6, 12; correct index 2) ---
choices = [-2, 4, 6, 12]
assert choices[2] == 6
# -2: added 2x instead of subtracting -> x^2 - 2x + (c+3); disc 4 - 4(c+3) = 0
assert sp.solve(4 - 4*(c + 3), c) == [-2]
assert len(meets(x**2 - 4*x - 2, 2*x - 3)) == 2                       # really meets twice
# 4: used the parabola alone (touches the x-axis), disc 16 - 4c = 0
assert sp.solve(16 - 4*c, c) == [4]
assert meets(x**2 - 4*x + 4, 0) == [2] and len(meets(x**2 - 4*x + 4, 2*x - 3)) == 2  # two points, x = 3 ± √2
assert meets(x**2 - 4*x + 4, 2*x - 3) == [3 - sp.sqrt(2), 3 + sp.sqrt(2)]
# 12: moved -3 without the sign change -> x^2 - 6x + (c-3); disc 36 - 4(c-3) = 0
assert sp.solve(36 - 4*(c - 3), c) == [12]
assert len(meets(x**2 - 4*x + 12, 2*x - 3)) == 0                      # never meets

# --- Variant: y = x^2 + 2x + 5 and y = 4x + k meet at exactly one point. k? ---
vd = sp.expand((x**2 + 2*x + 5) - (4*x + k))
assert vd == x**2 - 2*x + 5 - k
assert sp.solve(sp.discriminant(vd, x), k) == [4]
assert sp.expand(sp.discriminant(vd, x)) == 4 - 4*(5 - k)
assert [kk for kk in range(-50, 51) if len(meets(x**2 + 2*x + 5, 4*x + kk)) == 1] == [4]
assert meets(x**2 + 2*x + 5, 4*x + 4) == [1] and 4*1 + 4 == 8             # touch point (1, 8)
assert sp.expand((x - 1)**2 + (4 - k)) == vd
# variant trap: sign slip 5 + k gives 4 - 4(5 + k) = 0 -> k = -4
assert sp.solve(4 - 4*(5 + k), k) == [-4]
print("all checks pass")
