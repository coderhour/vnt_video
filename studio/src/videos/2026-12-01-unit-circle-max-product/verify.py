"""Verify 2026-12-01-unit-circle-max-product (amc_practice_amc10_mixed_template:c2-017)."""
import cmath, math
from fractions import Fraction as F

# Question: |z| = 1, max |z^3 + 3z^2 - 4|
def g(z): return abs(z**3 + 3*z**2 - 4)
N = 200000
best = max(g(cmath.exp(2j*math.pi*k/N)) for k in range(N))
assert abs(best - 3*math.sqrt(6)) < 1e-6, best
choices = [4*math.sqrt(3), 5*math.sqrt(2), 3*math.sqrt(6), 3*math.sqrt(7), 8]
assert min(range(5), key=lambda i: abs(choices[i]-best)) == 2  # correct_index 2 = C
assert [round(c*c) for c in choices] == [48, 50, 54, 63, 64]

# Factoring: z^3+3z^2-4 = (z-1)(z+2)^2 ; root z=1: 1+3-4=0
for z in [0.3+0.7j, -2.1+1j, 5]:
    assert abs((z**3+3*z**2-4) - (z-1)*(z+2)**2) < 1e-9
assert 1 + 3 - 4 == 0

# Distances with z = x + iy, x^2+y^2 = 1
for k in range(100):
    z = cmath.exp(1j*k*0.0628); x = z.real
    assert abs(abs(z-1)**2 - (2-2*x)) < 1e-9
    assert abs(abs(z+2)**2 - (5+4*x)) < 1e-9
    assert abs(g(z)**2 - (2-2*x)*(5+4*x)**2) < 1e-9

f = lambda x: (2-2*x)*(5+4*x)**2
# table
assert f(F(-1)) == 4 and f(F(0)) == 50 and f(F(1, 2)) == 49 and f(F(1)) == 0 and f(F(1, 4)) == 54
assert F(3, 2) * 36 == 54 and 2 - 2*F(1, 4) == F(3, 2) and 5 + 4*F(1, 4) == 6
# 54 - f(x) = 2(4x-1)^2 (x+2) identically
for x in [F(n, 7) for n in range(-20, 20)]:
    assert 54 - f(x) == 2*(4*x-1)**2*(x+2)
# x + 2 > 0 on [-1, 1]
assert -1 + 2 > 0

# AM-GM: (8-8x) + (5+4x) + (5+4x) = 18, product <= 6^3 = 216, so f <= 216/4 = 54
for x in [F(n, 13) for n in range(-13, 14)]:
    a, b = 8 - 8*x, 5 + 4*x
    assert a + 2*b == 18 and a >= 0 and b > 0
    assert a*b*b <= 216 and a*b*b == 4*f(x)
assert 8 - 8*F(1, 4) == 5 + 4*F(1, 4) == 6 and F(216, 4) == 54
assert 54 == 9*6 and math.isclose(math.sqrt(54), 3*math.sqrt(6))

# Trap E: triangle inequality 1+3+4 = 8, not reached: needs z^3 = z^2 = -1 -> z = z^3/z^2 = 1, but 1^2 != -1
assert 1 + 3 + 4 == 8 and best < 8
# Trap B: z = i gives -7 - i, size sqrt 50 (x = 0 row)
assert (1j)**3 + 3*(1j)**2 - 4 == -7 - 1j and abs(abs(-7-1j)**2 - 50) < 1e-9
# Trap A: sqrt 48 < sqrt 54, reached somewhere (f continuous from f(1)=0 to f(1/4)=54)
assert 0 < 48 < 54
xs = [k/100000 for k in range(25000, 100001)]
assert any(abs(f(x) - 48) < 1e-3 for x in xs)
# Trap D: 63 > 54 unreachable
assert 63 > 54 and max(f(k/1000) for k in range(-1000, 1001)) <= 54 + 1e-9

# Variant: |z| = 1, max |z^3 - 3z + 2| ; = (z-1)^2 (z+2)
def h(z): return abs(z**3 - 3*z + 2)
for z in [0.3+0.7j, -2.1+1j, 5]:
    assert abs((z**3 - 3*z + 2) - (z-1)**2*(z+2)) < 1e-9
assert 1 - 3 + 2 == 0
vb = max(h(cmath.exp(2j*math.pi*k/N)) for k in range(N))
assert abs(vb - 3*math.sqrt(3)) < 1e-6, vb
fv = lambda x: (2-2*x)**2*(5+4*x)
for x in [F(n, 11) for n in range(-11, 12)]:
    a, b = 2 - 2*x, 5 + 4*x
    assert a + a + b == 9 and a*a*b <= 27 and a*a*b == fv(x)
assert fv(F(-1, 2)) == 27 and 2 - 2*F(-1, 2) == 3 == 5 + 4*F(-1, 2)
assert math.isclose(math.sqrt(27), 3*math.sqrt(3))
print("all checks pass: answer 3*sqrt(6) (C); variant 3*sqrt(3)")
