"""Checks for 2026-12-15-w-inside-a-w (amc_practice_amc10_mock_test_template:c3-003).

f(x) = |2x^2 - 12x + 11|. For how many integers k does f(f(x)) = k have at least 6 distinct real solutions?
Choices 8, 10, 11, 12, 25; correct_index 3 -> 12 (k = 0..11).
Variant: g(x) = |x^2 - 10x + 14| -> 15 (k = 0..14).

Method A (brute force, exact): f(f(x)) = |p(|p(x)|)| with p the inner quadratic. Split on the sign s of p(x)
and the sign t inside the outer bars: p(s*p(x)) = t*k, a quartic in x; keep exact real roots with s*p(x) >= 0.
Method B (the video's layers): roots y >= 0 of f(y) = k, each worth N(y) x's (N = 2 at y = 0, 4 inside the bump,
3 at the bump top, 2 above it), done in exact sympy arithmetic.
Method C (numeric scan): count sign changes / touches of f(f(x)) - k on a fine grid, for non-tangent k.
"""
import sympy as sp
import numpy as np

x = sp.symbols('x', real=True)
P = 2 * x**2 - 12 * x + 11          # original inner quadratic = 2(x-3)^2 - 7
Q = x**2 - 10 * x + 14              # variant = (x-5)^2 - 11


def count_exact(p, k):
    if k < 0:
        return 0
    sols = []
    for s in (1, -1):
        for t in (1, -1):
            expr = sp.expand(p.subs(x, s * p) - t * k)
            for r in sp.Poly(expr, x).real_roots():
                if sp.sign(sp.nsimplify(s * p.subs(x, r)).evalf(60)) >= 0 or abs(sp.N(s * p.subs(x, r), 60)) < 1e-50:
                    v = sp.N(r, 50)
                    if all(abs(v - w) > 1e-40 for w in sols):
                        sols.append(v)
    return len(sols)


def layers(c, a, b, k):
    """f(x) = |c(x-a)^2 - b| with bump height b; exact count of f(f(x)) = k via roots y >= 0."""
    if k < 0:
        return 0, []
    ys = set()
    for v in (b + k, b - k):
        if v >= 0:
            d = sp.sqrt(sp.Rational(v, c))
            ys |= {sp.nsimplify(a + d), sp.nsimplify(a - d)}
    ys = [y for y in ys if y >= 0]

    def N(y):
        if y == 0:
            return 2
        if y < b:
            return 4
        if y == b:
            return 3
        return 2
    return sum(N(y) for y in ys), sorted(ys, key=lambda y: float(y))


def count_scan(fn, k, lo=-2 + 1e-7 * np.pi, hi=10, n=2_000_001):  # offset: no grid point lands on a root
    xs = np.linspace(lo, hi, n)
    v = fn(fn(xs)) - k
    sgn = np.sign(v)
    return int(np.sum(sgn[:-1] * sgn[1:] < 0))


f = lambda t: np.abs(2 * t**2 - 12 * t + 11)
g = lambda t: np.abs(t**2 - 10 * t + 14)

# ---- f(x) = y table (layer 1) ----
assert sp.expand(2 * (x - 3)**2 - 7 - P) == 0
assert sp.expand(2 * (x**2 - 6 * x) + 11 - P) == 0
assert sp.expand(2 * (x - 3)**2 - 18 + 11 - P) == 0
for y, want in [(0, 2), (1, 4), (sp.Rational(13, 2), 4), (7, 3), (8, 2), (25, 2)]:
    got = len(set(sp.N(r, 30) for s in (1, -1) for r in sp.Poly(P - s * y, x).real_roots()))
    assert got == want, (y, got)
assert P.subs(x, 0) == 11 and abs(P.subs(x, 7)) == 25 and P.subs(x, 3) == -7 and P.subs(x, 6) == 11
zeros = sorted(float(r) for r in sp.solve(P, x))
assert abs(zeros[0] - (3 - np.sqrt(3.5))) < 1e-12 and abs(zeros[1] - (3 + np.sqrt(3.5))) < 1e-12  # 1.129, 4.871

# ---- original: the sweep table ----
expected = {0: 8, **{k: 16 for k in range(1, 7)}, 7: 12, 8: 8, 9: 8, 10: 8, 11: 6,
            **{k: 4 for k in range(12, 25)}, 25: 3, 26: 2, 27: 2, 30: 2}
for k in list(range(-3, 31)):
    a = count_exact(P, k)
    b_, ys = layers(2, 3, 7, k)
    assert a == b_, (k, a, b_)
    if k in expected:
        assert a == expected[k], (k, a)
    if k < 0:
        assert a == 0
good = [k for k in range(-5, 40) if layers(2, 3, 7, k)[0] >= 6]
assert good == list(range(0, 12)), good
assert len(good) == 12
assert ["8", "10", "11", "12", "25"].index(str(len(good))) == 3  # correct_index 3
assert all(count_exact(P, k) < 6 for k in range(12, 31))  # beyond: at most 4 (k <= 25: 4/3, then 2)

# numeric scan agrees away from tangent k (k = 7 has touch points, k = 25 a double root)
for k in [1, 3, 6, 8, 10, 12, 20, 26]:  # k = 0, 7, 11, 25 have touch points a sign scan misses
    assert count_scan(f, k) == count_exact(P, int(k)), k

# the roots y the video shows
assert layers(2, 3, 7, 0)[1] == [3 - sp.sqrt(sp.Rational(7, 2)), 3 + sp.sqrt(sp.Rational(7, 2))]
assert layers(2, 3, 7, 7)[1] == [3 - sp.sqrt(7), 3, 3 + sp.sqrt(7)]                 # all three in (0, 7)
assert 0 < 3 - sp.sqrt(7) and 3 + sp.sqrt(7) < 6
assert layers(2, 3, 7, 11)[1] == [0, 6]                                               # 2 + 4 = 6
assert len(layers(2, 3, 7, 12)[1]) == 1 and 6 < float(layers(2, 3, 7, 12)[1][0]) < 7   # one y, 4 x's
assert layers(2, 3, 7, 3)[1] == [3 - sp.sqrt(5), 3 - sp.sqrt(2), 3 + sp.sqrt(2), 3 + sp.sqrt(5)]
for k, want in [(8, 0.261), (9, 0.172), (10, 0.085)]:
    assert abs(float(layers(2, 3, 7, k)[1][0]) - want) < 1e-3
assert abs(float(3 - sp.sqrt(sp.Rational(19, 2))) + 0.082) < 1e-3   # k = 12: left root just past the wall
# solution 2 inequalities
kk = sp.symbols('k', real=True)
assert sp.solve(sp.Eq((7 + kk) / 2, 9), kk) == [11]
assert sp.solve(sp.Eq(3 + sp.sqrt((7 + kk) / 2), 7), kk) == [25]
for k in range(0, 8):   # every root y of f(y)=k lies in [3-sqrt7, 3+sqrt7] subset (0, 7) -> each worth 4
    for y in layers(2, 3, 7, k)[1]:
        assert 3 - sp.sqrt(7) <= y <= 3 + sp.sqrt(7)
    assert len(layers(2, 3, 7, k)[1]) >= 2
for k in range(8, 12):  # two outer roots, both in [0, 6]
    ys = layers(2, 3, 7, k)[1]
    assert len(ys) == 2 and ys[0] >= 0 and ys[1] <= 6

# ---- traps ----
assert len(range(0, 8)) == 8          # A: stop at the bump height 7
assert len(range(1, 11)) == 10        # B: drop both ends 0 and 11
assert len(range(1, 12)) == 11 == len(range(0, 11))   # C: drop one end
assert len(range(1, 26)) == 25        # E: count 1..f(7) = 25
assert count_exact(P, 0) == 8 and count_exact(P, 11) == 6

# ---- variant: g(x) = |x^2 - 10x + 14| = |(x-5)^2 - 11| ----
assert sp.expand((x - 5)**2 - 11 - Q) == 0 and Q.subs(x, 0) == 14
vexp = {0: 8, 5: 16, 11: 12, 12: 8, 13: 8, 14: 6, 15: 4, 24: 4}
for k in range(-2, 40):
    a = count_exact(Q, k)
    assert a == layers(1, 5, 11, k)[0], k
    if k in vexp:
        assert a == vexp[k], (k, a)
vgood = [k for k in range(-5, 60) if layers(1, 5, 11, k)[0] >= 6]
assert vgood == list(range(0, 15)) and len(vgood) == 15
assert layers(1, 5, 11, 14)[1] == [0, 10]          # 2 + 4 = 6
assert 5 + sp.sqrt(11 + 14) < 11                    # y = 10 is inside the bump zone (0, 11)
for k in [4, 12, 15]:
    assert count_scan(g, k) == count_exact(Q, int(k)), k

print("all checks pass: answer 12 (k = 0..11), variant 15 (k = 0..14)")
