"""Verify amc_practice_amc10_mock_test_template:c4-105 and its variant.

Question: sum of all real x with sqrt(x + 2) = x^2 - 2.
Answer: (3 - sqrt5)/2 (choice C, index 2). Variant: sqrt(x + 3) = x^2 - 3 -> (sqrt13 - 3)/2.
Run: python3 verify.py
"""
import json
import math
import sympy as sp

x, y = sp.symbols("x y", real=True)
s5, s13 = sp.sqrt(5), sp.sqrt(13)


def real_solutions(k):
    """All real x with sqrt(x + k) = x^2 - k, found exactly via the squared quartic."""
    quartic = sp.expand((x**2 - k) ** 2 - (x + k))
    cands = sp.solve(quartic, x)
    good = [r for r in cands
            if r.is_real and sp.simplify(sp.sqrt(r + k) - (r**2 - k)) == 0]
    return quartic, cands, good


# ---------- main question ----------
quartic, cands, good = real_solutions(2)
assert quartic == x**4 - 4 * x**2 - x + 2
# easy roots: integer roots divide 2
assert [c for c in (1, -1, 2, -2) if quartic.subs(x, c) == 0] == [-1, 2]
assert quartic.subs(x, 1) == -2 and quartic.subs(x, -2) == 4
# factoring shown on screen
assert sp.expand((x - 2) * (x + 1) * (x**2 + x - 1) - quartic) == 0
assert sp.expand((x - 2) * (x + 1)) == x**2 - x - 2
# missing-factor step: (x^2 - x - 2)(x^2 + b x + c): c = 2 / (-2) = -1, x^3: b - 1 = 0
assert sp.expand((x**2 - x - 2) * (x**2 + x - 1)) == quartic
assert set(cands) == {2, -1, (-1 + s5) / 2, (-1 - s5) / 2}
assert sum(cands) == 0 or sp.simplify(sum(cands)) == 0  # all four add to 0 (no x^3 term)

# the right side x^2 - 2 at each candidate
rhs = {c: sp.nsimplify(sp.simplify(c**2 - 2)) for c in cands}
assert rhs[2] == 2 and rhs[-1] == -1
# for roots of x^2 + x - 1: x^2 = 1 - x, so x^2 - 2 = -1 - x
for c in ((-1 + s5) / 2, (-1 - s5) / 2):
    assert sp.simplify(c**2 - (1 - c)) == 0
    assert sp.simplify((c**2 - 2) - (-1 - c)) == 0
assert sp.simplify(((-1 + s5) / 2) ** 2 - 2 - (-1 - s5) / 2) == 0   # = (-1-sqrt5)/2 < 0
assert sp.simplify(((-1 - s5) / 2) ** 2 - 2 - (-1 + s5) / 2) == 0   # = (-1+sqrt5)/2 > 0
assert float((-1 - s5) / 2) < -1 < float((-1 + s5) / 2)
assert set(good) == {2, (-1 - s5) / 2}
# the kept root checks: sqrt(x+2) = (sqrt5 - 1)/2 since x+2 = (3 - sqrt5)/2 = ((sqrt5-1)/2)^2
assert sp.simplify(((s5 - 1) / 2) ** 2 - (3 - s5) / 2) == 0
answer = sp.simplify(sum(good))
assert sp.simplify(answer - (3 - s5) / 2) == 0
print("answer:", answer, "=", float(answer))

# numeric brute force: scan for sign changes of f(x) = sqrt(x+2) - (x^2 - 2) on [-2, 10]
f = lambda t: math.sqrt(t + 2) - (t * t - 2)
roots, N, lo, hi = [], 1_200_000, -2.0, 10.0
prev_t, prev_v = lo, f(lo)
for i in range(1, N + 1):
    t = lo + (hi - lo) * i / N
    v = f(t)
    if prev_v == 0 or prev_v * v < 0:
        a, b = prev_t, t
        for _ in range(80):
            m = (a + b) / 2
            if f(a) * f(m) <= 0:
                b = m
            else:
                a = m
        roots.append((a + b) / 2)
    prev_t, prev_v = t, v
assert len(roots) == 2, roots
assert abs(sum(roots) - float(answer)) < 1e-9
# beyond x = 10 the right side x^2 - 2 >= 98 > sqrt(x+2): no more roots
print("brute force roots:", roots)

# choices
choices = [(-1 - s5) / 2, (1 - s5) / 2, (3 - s5) / 2, (3 + s5) / 2, (5 + s5) / 2]
idx = [i for i, c in enumerate(choices) if sp.simplify(c - answer) == 0]
assert idx == [2]
bank = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json"
try:
    d = json.load(open(bank))
    qs = d if isinstance(d, list) else d.get("questions", d)
    q = next(q for q in qs if q["id"] == "c4-105")
    assert q["correct_index"] == 2
except FileNotFoundError:
    pass

# trap choices
assert sp.simplify(choices[0] - (-1 - s5) / 2) == 0                    # A: dropped x = 2
assert sp.simplify(choices[1] - (2 + (-1) + (-1 - s5) / 2)) == 0       # B: kept x = -1 too
assert sp.simplify(choices[3] - (2 + (-1 + s5) / 2)) == 0              # D: kept the wrong golden root
assert sp.simplify(choices[4] - (2 + (1 + s5) / 2)) == 0               # E: x^2 - x - 1, positive root
assert sp.expand((x - 2) * (x + 1) * (x**2 - x - 1)) != quartic         # E's factor is wrong
# A's sum is about -1.62, choice values numerically
print("choices:", [round(float(c), 4) for c in choices])

# ---------- solution 2: the mirror (y = sqrt(x+2)) ----------
# y >= 0, y^2 = x + 2  ->  x = y^2 - 2 ; equation says y = x^2 - 2
# subtract: y - x = x^2 - y^2 = (x - y)(x + y)  ->  (x - y)(x + y + 1) = 0
assert sp.expand((x**2 - 2 - y) - (y**2 - 2 - x) - (x - y) * (x + y + 1)) == 0
# case y = x: x^2 - x - 2 = 0 -> 2, -1 ; need y = x >= 0 -> 2
assert set(sp.solve(x**2 - 2 - x, x)) == {2, -1}
# case y = -1 - x: x^2 + x - 1 = 0 ; need y = -1 - x >= 0 -> x <= -1
case2 = sp.solve(x**2 - 2 - (-1 - x), x)
assert set(case2) == {(-1 + s5) / 2, (-1 - s5) / 2}
kept2 = [r for r in case2 if float(-1 - r) >= 0]
assert kept2 == [(-1 - s5) / 2]
# the 4 meeting points of y = x^2 - 2 and the sideways parabola x = y^2 - 2
pts = sp.solve([y - (x**2 - 2), x - (y**2 - 2)], [x, y], dict=True)
P = {(sp.nsimplify(p[x]), sp.nsimplify(p[y])) for p in pts}
assert P == {(2, 2), (-1, -1), ((-1 + s5) / 2, (-1 - s5) / 2), ((-1 - s5) / 2, (-1 + s5) / 2)}
upper = [p for p in P if float(p[1]) >= 0]
assert sorted(float(p[0]) for p in upper) == sorted([float((-1 - s5) / 2), 2.0])
print("mirror points:", [(round(float(a), 3), round(float(b), 3)) for a, b in P])

# ---------- variant: sqrt(x + 3) = x^2 - 3 ----------
vq, vc, vg = real_solutions(3)
assert vq == x**4 - 6 * x**2 - x + 6
assert [c for c in (1, -1, 2, -2, 3, -3, 6, -6) if vq.subs(x, c) == 0] == [1, -2]
assert sp.expand((x - 1) * (x + 2) * (x**2 - x - 3) - vq) == 0
assert set(vc) == {1, -2, (1 + s13) / 2, (1 - s13) / 2}
assert set(vg) == {-2, (1 + s13) / 2}
# mirror view: y = x -> x^2 - x - 3 = 0, keep x >= 0 ; y = -1 - x -> x^2 + x - 2 = 0 -> 1, -2, keep x <= -1
assert set(sp.solve(x**2 - 3 - x, x)) == {(1 + s13) / 2, (1 - s13) / 2}
assert set(sp.solve(x**2 - 3 - (-1 - x), x)) == {1, -2}
assert 1**2 - 3 == -2 and (-2) ** 2 - 3 == 1 and math.sqrt(-2 + 3) == 1
assert float((1 - s13) / 2) < 0 < float((1 + s13) / 2)
v_ans = sp.simplify(sum(vg))
assert sp.simplify(v_ans - (s13 - 3) / 2) == 0
# brute force the variant too
g = lambda t: math.sqrt(t + 3) - (t * t - 3)
vr, prev_t, prev_v = [], -3.0, g(-3.0)
for i in range(1, N + 1):
    t = -3.0 + 13.0 * i / N
    v = g(t)
    if prev_v == 0 or prev_v * v < 0:
        a, b = prev_t, t
        for _ in range(80):
            m = (a + b) / 2
            if g(a) * g(m) <= 0:
                b = m
            else:
                a = m
        vr.append((a + b) / 2)
    prev_t, prev_v = t, v
assert len(vr) == 2 and abs(sum(vr) - float(v_ans)) < 1e-9
print("variant answer:", v_ans, "=", float(v_ans), "roots", vr)
print("all checks passed")
