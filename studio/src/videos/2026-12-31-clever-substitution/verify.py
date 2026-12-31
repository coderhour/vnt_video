"""AMC 10 Core Strategies #3: Clever substitution. Independent checks for every number said in the video.
Sources: demo, ex1, ex2, traps, tips = own examples (ex1 has the shape of amc_practice_amc10_algebra_template:c1-447,
with other numbers and one impossible t value);
ex3 = own numbers in the shape of amc_practice_amc10_mock_test_template:c1-022 (floor of x in a quadratic), asking for the sum of squares;
challenge = own numbers in the shape of amc_practice_amc10_mock_test_template:c1-495 (sum and product).
Real roots are found by sign changes on a fine grid, not by the substitution the video uses."""
from fractions import Fraction as F
from math import floor, isclose, isqrt, sqrt


def real_roots(f, lo, hi, n=200_000):
    """All sign-change roots of a continuous f on [lo, hi]; the irrational-ish offset keeps roots off grid points."""
    lo -= 0.00012345
    h = (hi - lo) / n
    out, a, fa = [], lo, f(lo)
    for k in range(1, n + 1):
        b = lo + k * h
        fb = f(b)
        if fa * fb < 0:
            l, r = a, b
            for _ in range(60):
                m = (l + r) / 2
                l, r = (m, r) if f(l) * f(m) > 0 else (l, m)
            out.append((l + r) / 2)
        a, fa = b, fb
    return out


def close(xs, ys):
    return len(xs) == len(ys) and all(isclose(a, b, abs_tol=1e-6) for a, b in zip(sorted(xs), sorted(ys)))


def poly(cs, x):
    r = 0
    for c in cs:
        r = r * x + c
    return r


def mul(p, q):
    r = [0] * (len(p) + len(q) - 1)
    for i, a in enumerate(p):
        for j, b in enumerate(q):
            r[i + j] += a * b
    return r


def power(p, n):
    r = [1]
    for _ in range(n):
        r = mul(r, p)
    return r


# demo: x - sqrt(x) = 6 (x >= 0; beyond 100 the left side is over 90 and growing)
assert close(real_roots(lambda x: x - sqrt(abs(x)) - 6, 0.001, 100), [9])
assert mul([1, -3], [1, 2]) == [1, -1, -6] and 9 - 3 == 6
# trap 2: t = -2 would give x = 4, and 4 - 2 = 2, not 6
assert (-2) ** 2 == 4 and 4 - isqrt(4) == 2 != 6
assert [x for x in range(-10, 11) if x * x == 9] == [-3, 3]  # trap 3

# ex1: (x^2-4x)^2 - 7(x^2-4x) = 60; for |x| > 20 the left side is far above 60
g = lambda x: x * x - 4 * x
r1 = real_roots(lambda x: g(x) ** 2 - 7 * g(x) - 60, -20, 20)
assert close(r1, [-2, 6]) and isclose(sum(r1), 4, abs_tol=1e-6)
assert mul([1, -2], [1, -2]) == [1, -4, 4]  # x^2-4x = (x-2)^2 - 4, so t >= -4
assert mul([1, -12], [1, 5]) == [1, -7, -60] and mul([1, -6], [1, 2]) == [1, -4, -12]
assert (-4) ** 2 - 4 * 5 < 0  # x^2-4x+5 = 0 (t = -5) has no real x
assert 4 + 4 == 8  # each quadratic's roots add to 4: keeping t = -5 gives 8

# ex2: x^4 + (x-4)^4 = 136; for x outside [-10, 10] the left side is far above 136
r2 = real_roots(lambda x: x ** 4 + (x - 4) ** 4 - 136, -10, 10)
assert close(r2, [2 - sqrt(2), 2 + sqrt(2)]) and isclose(r2[0] * r2[1], 2, abs_tol=1e-6)
assert power([1, 1], 4) == [1, 4, 6, 4, 1]
assert power([1, 2], 4) == [1, 8, 24, 32, 16] and power([1, -2], 4) == [1, -8, 24, -32, 16]
both = [a + b for a, b in zip(power([1, 2], 4), power([1, -2], 4))]
assert both == [2, 0, 48, 0, 32] and (136 - 32) // 2 == 52 and 48 // 2 == 24
assert mul([1, -2], [1, 26]) == [1, 24, -52]
full = [a + b for a, b in zip(power([1, 0], 4), power([1, -4], 4))]
full[-1] -= 136
assert full == [2, -16, 96, -256, 120]  # "expand it, and it gets worse"
wrong2 = {-52: 2 * -26, -2: -2, 4: round(sum(r2)), 60: full[-1] // full[0]}  # u values, t values, sum, all 4 roots
assert all(k == v for k, v in wrong2.items()) and (4 - 2) * (4 + 26) == 60
assert [-52, -2, 2, 4, 60].index(2) == 2  # C

# ex3: x^2 - 12*floor(x) + 20 = 0. On each interval [n, n+1) solve x^2 = 12n - 20 exactly, both signs of x.
sols = []
for n in range(-200, 201):
    v = 12 * n - 20
    if v < 0:
        continue
    for sign in (1, -1):
        x = sign * sqrt(v)
        fl = isqrt(v) if sign == 1 else -isqrt(v) - (isqrt(v) ** 2 != v)  # exact floor
        if fl == n:
            sols.append((n, v, x))
# outside: x^2 + 20 = 12*floor(x) <= 12x forces 2 <= x <= 10, so the search range is complete
assert [s[0] for s in sols] == [2, 8, 9, 10] and [s[1] for s in sols] == [4, 76, 88, 100]
assert all(isclose(x * x - 12 * floor(x) + 20, 0, abs_tol=1e-9) for _, _, x in sols)
ans3 = sum(s[1] for s in sols)
assert ans3 == 268
assert mul([1, -2], [1, -10]) == [1, -12, 20]
assert [n for n in range(-50, 51) if n * n <= 12 * n - 20] == list(range(2, 11)) and len(range(2, 11)) == 9
assert [n for n in range(-50, 51) if 12 * n - 20 >= 0][0] == 2
table = [(12 * n - 20, (n + 1) ** 2) for n in range(2, 11)]
assert table == [(4, 9), (16, 16), (28, 25), (40, 36), (52, 49), (64, 64), (76, 81), (88, 100), (100, 121)]
assert [a < b for a, b in table] == [True] + [False] * 5 + [True] * 3
whole = sum(x * x for x in range(-100, 101) if x * x - 12 * x + 20 == 0)
ties = ans3 + sum(a for a, b in table if a == b)
assert (whole, ties, sum(a for a, _ in table), 2 * ans3) == (104, 348, 468, 536)
assert isqrt(16) == 4 != 3 and isqrt(64) == 8 != 7
assert [104, 268, 348, 468, 536].index(ans3) == 1  # B

# when NOT to: roots of x^2 - 7x + 5 are real and add to 7
assert close([sum(real_roots(lambda x: x * x - 7 * x + 5, -20, 20))], [7]) and 49 - 20 > 0

# tip: s = x+y, p = xy: x^2+y^2 = s^2-2p and s^2-4p = (x-y)^2 >= 0
for a in range(-12, 13):
    for b in range(-12, 13):
        x, y = F(a, 3), F(b, 5)
        s, p = x + y, x * y
        assert x * x + y * y == s * s - 2 * p and s * s - 4 * p == (x - y) ** 2 >= 0

# challenge: x+y+xy = 5, x^2+y^2 = 14 (circle walked by y = +-sqrt(14-x^2))
found = set()
for sg in (1, -1):
    h = lambda x: x + sg * sqrt(max(14 - x * x, 0)) * (1 + x) - 5
    for x in real_roots(h, -sqrt(14) + 0.001, sqrt(14) - 0.001):
        y = sg * sqrt(14 - x * x)
        assert isclose(x + y + x * y, 5, abs_tol=1e-6)
        found.add(round(x + y, 6))
assert found == {4.0}
assert mul([1, -4], [1, 6]) == [1, 2, -24] and 14 + 2 * 5 == 24
assert (-6) ** 2 == 36 < 4 * 11 == 44 and 5 - (-6) == 11 and 5 - 4 == 1 and 4 ** 2 - 2 * 1 == 14
assert mul([1, 4], [1, -6]) == [1, -2, -24]  # the sign slip behind -4 and 6

print("clever-substitution: all checks pass")
