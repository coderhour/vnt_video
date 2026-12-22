"""Verify amc_practice_amc10_mock_test_template:c2-004 and its variant.

f(x) = x^2 - 2. How many real x satisfy f(f(f(x))) = x?  Bank answer: 8 (choice E, index 4).
Run: python3 verify.py   (a few seconds)
"""
import math
import sympy as sp

x = sp.symbols('x')
f = lambda t: t**2 - 2
choices = [2, 4, 6, 7, 8]
CORRECT_INDEX = 4


def iterate(g, n, t):
    for _ in range(n):
        t = g(t)
    return t


# ---------- 1. exact count: real roots of the degree-8 polynomial ----------
P = sp.expand(iterate(f, 3, x) - x)
assert sp.degree(P, x) == 8
roots = sp.Poly(P, x).real_roots()
assert len(roots) == 8 and len(set(roots)) == 8          # 8 distinct real roots
assert choices[CORRECT_INDEX] == 8
print("f(f(f(x))) = x: degree", sp.degree(P, x), "->", len(roots), "real roots")
nums = sorted(float(sp.re(r)) for r in sp.Poly(P, x).nroots(n=30, maxsteps=200))
print("roots:", [round(r, 4) for r in nums])
assert all(-2 <= r <= 2 for r in nums)                   # all inside the box [-2, 2]

# ---------- 2. brute force: sign changes of g(x) - x on a fine grid ----------
def count_sign_changes(h, lo, hi, N=400001):
    # grid offset by half a step so no grid point lands exactly on a root; the right end hi is checked apart
    pts = [lo + (hi - lo) * (i + 0.5) / N for i in range(N)]
    vals = [h(t) for t in pts]
    assert all(v != 0 for v in vals)
    cnt = sum(1 for a, b in zip(vals, vals[1:]) if (a < 0) != (b < 0))
    return cnt + (1 if h(hi) == 0 else 0)

h = lambda t: iterate(f, 3, t) - t
assert count_sign_changes(h, -2, 2) == 8                 # x = 2 is hit exactly on the grid

# ---------- 3. outside the box: no solutions ----------
# x > 2: f(x) - x = (x - 2)(x + 1) > 0 and f(x) > 2, so values climb: f(f(f(x))) > x.
# x < -2: f(x) = x^2 - 2 > 2, then it keeps growing, so f(f(f(x))) > 2 > x.
for t in [2.0001, 2.5, 3, 10, -2.0001, -2.5, -3, -10]:
    assert iterate(f, 3, t) > t
assert sp.factor(f(x) - x) == (x - 2) * (x + 1)

# ---------- 4. the sweeps: f^n on [-2, 2] has 2^n monotone pieces, each running the full height ----------
def pieces(n):
    # turning points of f^n on [-2, 2]: where some inner value hits 0, i.e. critical points; check numerically
    N = 200000
    xs = [-2 + 4 * i / N for i in range(N + 1)]
    ys = [iterate(f, n, t) for t in xs]
    dirs, ends = [], [ys[0]]
    cur = None
    for i in range(1, len(ys)):
        d = ys[i] > ys[i - 1]
        if cur is None:
            cur = d
        elif d != cur:
            ends.append(ys[i - 1]); cur = d
    ends.append(ys[-1])
    return ends

for n, k in [(1, 2), (2, 4), (3, 8)]:
    e = pieces(n)
    assert len(e) == k + 1, (n, len(e))
    assert all(abs(abs(v) - 2) < 1e-3 for v in e)        # every piece runs between -2 and 2
    print(f"f applied {n} time(s): {k} pieces, ends {[round(v) for v in e]}")
# f: ends 2, -2, 2 (down then up); f(f): 2,-2,2,-2,2; f^3 starts at f^3(-2) = 2
assert iterate(f, 3, -2) == 2 and iterate(f, 3, 2) == 2 and iterate(f, 3, 0) == 2
# piece ends of f(f(f)): where f(f(f(x))) = +-2; the only one with f^3(x) = x is x = 2
ends_x = [r for r in sp.Poly(sp.expand(iterate(f, 3, x)**2 - 4), x).real_roots()]
assert sorted(set(float(r) for r in ends_x)) == sorted(set(float(r) for r in ends_x))
end_xs = sorted(set(round(float(r), 9) for r in ends_x))
assert len(end_xs) == 9                                  # 9 piece ends -> 8 pieces
fixed_at_end = [e for e in end_xs if abs(iterate(f, 3, e) - e) < 1e-7]
assert fixed_at_end == [2.0]
print("piece ends (x):", [round(e, 3) for e in end_xs])

# ---------- 5. Solution 2: x = 2cos(theta), f doubles the angle ----------
for th in [0.1, 0.7, 1.3, 2.9]:
    assert abs(f(2 * math.cos(th)) - 2 * math.cos(2 * th)) < 1e-12
# cos(8 th) = cos(th), th in [0, 180] degrees: th = 360k/7 or 360k/9
from fractions import Fraction as Fr
angles = sorted(set([Fr(360 * k, 7) for k in range(4)] + [Fr(360 * k, 9) for k in range(5)]))
assert len(angles) == 8   # 4 + 5, angle 0 shared
assert len([a for a in [360 * k / 7 for k in range(10)] if a <= 180]) == 4
assert len([a for a in [360 * k / 9 for k in range(10)] if a <= 180]) == 5
vals = sorted(2 * math.cos(math.radians(float(a))) for a in angles)
for a in angles:
    t = math.radians(float(a))
    assert abs(math.cos(8 * t) - math.cos(t)) < 1e-12
assert all(abs(a - b) < 1e-9 for a, b in zip(vals, nums))
print("angles (deg):", [round(float(a), 2) for a in angles])
print("2cos values match the roots")
# the 2cos map is one-to-one on [0, 180]: different angles give different x
assert len(set(round(v, 9) for v in vals)) == 8

# ---------- 6. traps ----------
# 2 = solutions of f(x) = x
assert len(sp.Poly(f(x) - x, x).real_roots()) == 2       # x = 2, x = -1
# 4 = solutions of f(f(x)) = x
assert len(set(sp.Poly(sp.expand(f(f(x)) - x), x).real_roots())) == 4
# 6 = 8 minus the two fixed points
assert 8 - 2 == 6
# 7 = 8 if x = 2 (the edge of the box) is thrown out
assert iterate(f, 3, 2) == 2 and 8 - 1 == 7
# the two fixed points ARE among the 8 roots
assert sp.rem(P, f(x) - x, x) == 0

# ---------- 7. variant: g(x) = 2x^2 - 1, g applied four times = x ----------
g = lambda t: 2 * t**2 - 1
Q = sp.expand(iterate(g, 4, x) - x)
assert sp.degree(Q, x) == 16
qr = sp.Poly(Q, x).real_roots()
assert len(set(qr)) == 16 and all(-1 <= float(r) <= 1 for r in qr)
hv = lambda t: iterate(g, 4, t) - t
assert count_sign_changes(hv, -1, 1) == 16
for t in [1.0001, 1.5, 3, -1.0001, -1.5, -3]:
    assert iterate(g, 4, t) > t
assert sp.factor(g(x) - x) == (2 * x + 1) * (x - 1)
print("variant g(x)=2x^2-1, four times:", len(qr), "real roots")

print("ALL CHECKS PASSED: answer 8 (E); variant 16")
