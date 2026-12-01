"""Verify 2026-11-30-sum-six-squares-fourteen (amc_practice_amc10_mixed_template:c4-099).

x + y + z = 6, x^2 + y^2 + z^2 = 14. Largest xyz? Answer 6 + 2*sqrt(3)/9 (choice D, index 3).
Variant: x + y + z = 6, x^2 + y^2 + z^2 = 18. Largest xyz = 4 at (1, 1, 4).
"""
import math
import sympy as sp

r3 = math.sqrt(3)
CHOICES = [6 - 2 * r3 / 9, 6, 6 + r3 / 9, 6 + 2 * r3 / 9, 6 + r3 / 3]
CORRECT_INDEX = 3


def max_min_product(S, Q, n=400000):
    """Brute force: parametrise the circle {x+y+z=S, sum sq=Q} and scan the product."""
    m = S / 3
    R = math.sqrt(Q - S * S / 3)  # radius of the circle around (m,m,m)
    u = (1 / math.sqrt(2), -1 / math.sqrt(2), 0)
    v = (1 / math.sqrt(6), 1 / math.sqrt(6), -2 / math.sqrt(6))
    best, worst, arg = -1e18, 1e18, None
    for k in range(n):
        th = 2 * math.pi * k / n
        p = [m + R * (math.cos(th) * u[i] + math.sin(th) * v[i]) for i in range(3)]
        assert abs(sum(p) - S) < 1e-9 and abs(sum(q * q for q in p) - Q) < 1e-9
        prod = p[0] * p[1] * p[2]
        if prod > best:
            best, arg = prod, p
        worst = min(worst, prod)
    return best, worst, arg


# --- main question: brute force -------------------------------------------
best, worst, arg = max_min_product(6, 14)
print("brute max", best, "at", [round(t, 4) for t in arg], " min", worst)
assert abs(best - CHOICES[CORRECT_INDEX]) < 1e-8
assert max(range(5), key=lambda i: -abs(CHOICES[i] - best)) == CORRECT_INDEX
assert abs(worst - CHOICES[0]) < 1e-8  # trap A = the minimum
# every solution has all three numbers positive (so the box story is exact)
lo = 2 - 2 * r3 / 3
print("every number lies in", lo, 2 + 2 * r3 / 3)
assert lo > 0

# --- solution 1: shift by the average 2 ------------------------------------
a, b, c, t = sp.symbols("a b c t", real=True)
prod = sp.expand((2 + a) * (2 + b) * (2 + c))
assert sp.expand(prod - (8 + 4 * (a + b + c) + 2 * (a * b + b * c + c * a) + a * b * c)) == 0
assert sp.expand((2 + a) ** 2 - (4 + 4 * a + a ** 2)) == 0
# sum 0 and squares 12 + 0 + (a^2+b^2+c^2) = 14 -> squares = 2
# (a+b+c)^2 = 0 = 2 + 2*pairs -> pairs = -1 -> product = 8 - 2 + abc = 6 + abc
pairs = sp.Rational(0 - 2, 2)
assert pairs == -1 and 8 + 2 * pairs == 6
# two equal: a = b = t, c = -2t, 6t^2 = 2
sols = sp.solve(sp.Eq(t ** 2 + t ** 2 + 4 * t ** 2, 2), t)
assert set(sols) == {sp.sqrt(3) / 3, -sp.sqrt(3) / 3}
tn = -sp.sqrt(3) / 3
cv = -2 * tn
assert sp.simplify(cv - 2 * sp.sqrt(3) / 3) == 0
abc = sp.simplify(tn * tn * cv)
assert sp.simplify(abc - 2 * sp.sqrt(3) / 9) == 0
assert sp.simplify(tn ** 2 - sp.Rational(1, 3)) == 0
x_best = [2 + tn, 2 + tn, 2 + cv]
assert sp.simplify(sum(x_best) - 6) == 0 and sp.simplify(sum(q ** 2 for q in x_best) - 14) == 0
assert sp.simplify(x_best[0] * x_best[1] * x_best[2] - (6 + 2 * sp.sqrt(3) / 9)) == 0

# --- solution 2: fix c ----------------------------------------------------------
# a+b = -c, a^2+b^2 = 2 - c^2 -> 2ab = c^2 - (2 - c^2) -> ab = c^2 - 1
ab = sp.expand((c ** 2 - (2 - c ** 2)) / 2)
assert ab == c ** 2 - 1
assert sp.expand(ab * c) == c ** 3 - c
# (a-b)^2 = (a+b)^2 - 4ab = 4 - 3c^2 >= 0 -> c^2 <= 4/3 -> |c| <= 2*sqrt(3)/3
assert sp.expand(c ** 2 - 4 * ab) == 4 - 3 * c ** 2
assert sp.simplify(sp.sqrt(sp.Rational(4, 3)) - 2 * sp.sqrt(3) / 3) == 0
# factor: c^3 - c - 2sqrt3/9 = (c + sqrt3/3)^2 (c - 2sqrt3/3)
lhs = c ** 3 - c - 2 * sp.sqrt(3) / 9
rhs = (c + sp.sqrt(3) / 3) ** 2 * (c - 2 * sp.sqrt(3) / 3)
assert sp.expand(lhs - rhs) == 0
f = lambda s: s ** 3 - s
hump, end = f(-r3 / 3), f(2 * r3 / 3)
print("hump", hump, "right end", end, "target", 2 * r3 / 9)
assert abs(hump - 2 * r3 / 9) < 1e-12 and abs(end - 2 * r3 / 9) < 1e-12
assert abs(f(r3 / 3) + 2 * r3 / 9) < 1e-12 and abs(f(-2 * r3 / 3) + 2 * r3 / 9) < 1e-12
# numerical: on the window, max of c^3 - c is 2sqrt3/9
W = 2 * r3 / 3
mx = max(f(-W + 2 * W * k / 200000) for k in range(200001))
assert abs(mx - 2 * r3 / 9) < 1e-9

# --- traps ------------------------------------------------------------------------
# A: a = b = +sqrt3/3, c = -2sqrt3/3 -> abc = -2sqrt3/9 (minimum)
assert abs((r3 / 3) ** 2 * (-2 * r3 / 3) - (-2 * r3 / 9)) < 1e-12
# B: (1,2,3) works, product 6; shifted (-1,0,1), abc = 0
assert 1 + 2 + 3 == 6 and 1 + 4 + 9 == 14 and 1 * 2 * 3 == 6 and (-1) * 0 * 1 == 0
# C: cubing t = sqrt3/3 gives sqrt3/9 (half the true abc)
assert abs((r3 / 3) ** 3 - r3 / 9) < 1e-12 and abs(2 * (r3 / 9) - 2 * r3 / 9) < 1e-12
# E: adding |t| = sqrt3/3 instead of abc; above the max, unreachable
assert 6 + r3 / 3 > best + 1e-6
for i, v in enumerate(CHOICES):
    if i != CORRECT_INDEX:
        assert v != CHOICES[CORRECT_INDEX]
assert all(v <= best + 1e-9 for i, v in enumerate(CHOICES) if i in (0, 1, 2))

# --- variant: sum 6, squares 18 -> max 4 at (1,1,4) ------------------------------
vb, vw, varg = max_min_product(6, 18)
print("variant brute max", vb, "at", [round(t, 4) for t in varg], " min", vw)
assert abs(vb - 4) < 1e-8 and abs(vw - 0) < 1e-8
assert 1 + 1 + 4 == 6 and 1 + 1 + 16 == 18 and 1 * 1 * 4 == 4
# shifted: squares 18 - 12 = 6, pairs (0 - 6)/2 = -3, product 8 - 6 + abc = 2 + abc
assert 18 - 12 == 6 and (0 - 6) // 2 == -3 and 8 + 2 * (-3) == 2
# a = b = -1, c = 2: squares 1+1+4 = 6, abc = 2
assert 1 + 1 + 4 == 6 and (-1) * (-1) * 2 == 2
abv = sp.expand((c ** 2 - (6 - c ** 2)) / 2)
assert abv == c ** 2 - 3 and sp.expand(c ** 2 - 4 * abv) == 12 - 3 * c ** 2  # c <= 2
assert sp.expand(c ** 3 - 3 * c - 2 - (c + 1) ** 2 * (c - 2)) == 0

# --- figure checks ------------------------------------------------------------------
# intro box drawn with a valid but unremarkable triple (shift c = 0.3): not the max, not 1,2,3
cc = 0.3
s1 = (-cc + math.sqrt(cc * cc - 4 * (cc * cc - 1))) / 2
s2 = -cc - s1
box = (2 + s1, 2 + s2, 2 + cc)
print("box figure edges", [round(e, 3) for e in box], "product", round(box[0] * box[1] * box[2], 3))
assert abs(sum(box) - 6) < 1e-12 and abs(sum(e * e for e in box) - 14) < 1e-9
assert abs(box[0] * box[1] * box[2] - best) > 0.5
# graph panel mapping: X = 580 + 300c, Y = 500 - 700 f
X = lambda cv: 580 + 300 * cv
Y = lambda fv: 500 - 700 * fv
for name, cv in [("left end", -W), ("hump", -r3 / 3), ("valley", r3 / 3), ("right end", W)]:
    print(name, round(X(cv), 1), round(Y(f(cv)), 1))
print("all checks passed")
