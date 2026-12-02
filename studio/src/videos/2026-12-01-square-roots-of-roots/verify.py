"""Verification for 2026-12-01-square-roots-of-roots
Question amc_practice_amc10_mock_test_template:c4-051:
x^3 - 18x^2 + 69x - 1 = 0 has positive roots r, s, t. Find sqrt r + sqrt s + sqrt t.
Choices 3, 4, 5, 6, 9; correct_index 3 -> 6.
"""
import itertools, math
import numpy as np
import sympy as sp

CHOICES = [3, 4, 5, 6, 9]
CORRECT_INDEX = 3

def roots_of(S, P, Q):
    rs = np.roots([1, -S, P, -Q])
    assert all(abs(z.imag) < 1e-9 for z in rs)
    rs = sorted(float(z.real) for z in rs)
    assert all(z > 0 for z in rs)
    return rs

# ---------- Numeric brute check ----------
r = roots_of(18, 69, 1)
print("roots:", [round(z, 4) for z in r])
u_num = sum(math.sqrt(z) for z in r)
v_num = sum(math.sqrt(a * b) for a, b in itertools.combinations(r, 2))
print("u =", u_num, " v =", v_num)
assert abs(u_num - 6) < 1e-9 and abs(v_num - 9) < 1e-9
assert CHOICES[CORRECT_INDEX] == 6

# Exact: sqrt-roots are roots of y^3 - 6y^2 + 9y - 1; squaring them gives the original cubic
y, x = sp.symbols("y x")
g = y**3 - 6*y**2 + 9*y - 1
# resultant eliminating y with x = y^2 gives polynomial whose roots are y_i^2
res = sp.expand(sp.resultant(g, x - y**2, y))
assert sp.expand(res - (x**3 - 18*x**2 + 69*x - 1)) == 0 or sp.expand(res + (x**3 - 18*x**2 + 69*x - 1)) == 0
gr = [float(z) for z in sp.Poly(g).nroots() if abs(sp.im(z)) < 1e-12]
assert len(gr) == 3 and all(z > 0 for z in gr)  # all three sqrt-roots real and positive

# ---------- Solution 1: square twice ----------
# u^2 = (r+s+t) + 2v = 18 + 2v ; v^2 = (rs+st+tr) + 2*sqrt(rst)*u = 69 + 2u
assert abs(u_num**2 - (18 + 2*v_num)) < 1e-9
assert abs(v_num**2 - (69 + 2*1*u_num)) < 1e-9
# product of roots = 1 -> sqrt(rst) = 1
assert abs(r[0]*r[1]*r[2] - 1) < 1e-9
# cross-term identity: sqrt(rs)sqrt(st)+... = sqrt(rst)(sqrt r+sqrt s+sqrt t)
a, b, c = [math.sqrt(z) for z in r]
assert abs((a*b)*(b*c) + (b*c)*(c*a) + (c*a)*(a*b) - (a*b*c)*(a+b+c)) < 1e-9
# sqrt(18) ~ 4.24: v > 0 forces u > 4.24, kills 3 and 4
assert 4 < math.sqrt(18) < 5
# Test each choice: v = (u^2-18)/2 must be positive and v^2 must equal 69+2u
table = {}
for u in CHOICES:
    v = sp.Rational(u*u - 18, 2)
    table[u] = (v, v*v if v > 0 else None, 69 + 2*u)
    print(f"u={u}: v={v}, v^2={v*v}, 69+2u={69+2*u}")
assert table[3][0] == sp.Rational(-9, 2) and table[4][0] == -1
assert table[5][0] == sp.Rational(7, 2) and table[5][1] == sp.Rational(49, 4) and table[5][2] == 79
assert table[6][0] == 9 and table[6][1] == 81 and table[6][2] == 81
assert table[9][0] == sp.Rational(63, 2) and table[9][1] == sp.Rational(3969, 4) and table[9][2] == 87
assert [u for u in CHOICES if table[u][0] > 0 and table[u][1] == table[u][2]] == [6]
# Full system uniqueness (not needed on screen): u^4 - 36u^2 - 8u + 48 = (u-6)(u^3+6u^2-8)
U = sp.symbols("U")
quart = sp.expand((U**2 - 18)**2 - 4*(69 + 2*U))
assert sp.expand(quart - (U - 6)*(U**3 + 6*U**2 - 8)) == 0
for z in sp.Poly(U**3 + 6*U**2 - 8).nroots():
    if abs(sp.im(z)) < 1e-12 and sp.re(z) > 0:
        assert sp.re(z)**2 < 18  # gives v < 0, impossible

# ---------- Solution 2: estimate the roots ----------
# tiny root: x(x^2 - 18x + 69) = 1, x near 0 -> x ~ 1/69
assert abs(r[0] - 1/69) < 0.001
# big roots ~ roots of x^2 - 18x + 69 = 9 +/- sqrt 12
big = [9 - math.sqrt(12), 9 + math.sqrt(12)]
print("estimates:", big, 1/69)
assert abs(big[0] - 5.54) < 0.01 and abs(big[1] - 12.46) < 0.01
assert abs(r[1] - big[0]) < 0.03 and abs(r[2] - big[1]) < 0.03  # close, not exact
est = math.sqrt(1/69) + math.sqrt(big[0]) + math.sqrt(big[1])
print("estimate sum:", est, "sides:", math.sqrt(1/69), math.sqrt(big[0]), math.sqrt(big[1]))
assert abs(math.sqrt(big[1]) - 3.53) < 0.01 and abs(math.sqrt(big[0]) - 2.35) < 0.01
assert abs(math.sqrt(1/69) - 0.12) < 0.005
assert abs(est - 6.0) < 0.01  # 3.53 + 2.35 + 0.12 = 6.00
assert abs(3.53 + 2.35 + 0.12 - 6.00) < 1e-9
# rough bounds a kid can check: 3.5^2=12.25<12.46<12.96=3.6^2 ; 2.3^2=5.29<5.54<5.76=2.4^2
assert 3.5 < math.sqrt(big[1]) < 3.6 and 2.3 < math.sqrt(big[0]) < 2.4

# ---------- Traps ----------
assert round(math.sqrt(18), 2) == 4.24          # choice 4: sqrt of the sum
assert math.sqrt(9) == 3                         # choice 3: sqrt of the other sum v=9
assert math.floor(math.sqrt(big[0]) + math.sqrt(big[1])) == 5   # choice 5: drop tiny root, round down 5.88
assert round(math.sqrt(big[0]) + math.sqrt(big[1]), 2) == 5.88
# choice 9 = v, the other sum

# ---------- Variant: x^3 - 13x^2 + 26x - 1 ----------
rv = roots_of(13, 26, 1)
uv = sum(math.sqrt(z) for z in rv)
vv = sum(math.sqrt(p*q) for p, q in itertools.combinations(rv, 2))
print("variant roots", rv, "u", uv, "v", vv)
assert abs(uv - 5) < 1e-9 and abs(vv - 6) < 1e-9
# Kid's check: u^2 = 13 + 2v, v^2 = 26 + 2u ; u=5 -> v=6 -> 36 = 26+10
assert 5**2 == 13 + 2*6 and 6**2 == 26 + 2*5
assert 3 < math.sqrt(13) < 4
VCH = [3, 4, 5, 6, 7]
ok = [u for u in VCH if (u*u - 13) > 0 and sp.Rational(u*u - 13, 2)**2 == 26 + 2*u]
assert ok == [5]
print("ALL CHECKS PASS")

# Variant uniqueness without choices: (u^2-13)^2 = 4(26+2u)
qv = sp.expand((U**2 - 13)**2 - 4*(26 + 2*U))
pos = [sp.re(z) for z in sp.Poly(qv, U).nroots() if abs(sp.im(z)) < 1e-12 and sp.re(z) > 0 and sp.re(z)**2 > 13]
assert len(pos) == 1 and abs(pos[0] - 5) < 1e-9
# variant u=4 check shown on screen: v = 3/2, v^2 = 9/4 vs 26+8 = 34
assert sp.Rational(16 - 13, 2) == sp.Rational(3, 2) and 26 + 8 == 34
# u = 6 in the variant: v = 23/2, way too big (529/4 vs 38)
assert sp.Rational(36 - 13, 2)**2 == sp.Rational(529, 4)
print("VARIANT UNIQUE")
