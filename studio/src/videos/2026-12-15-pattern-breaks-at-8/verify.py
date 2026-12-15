"""Checks for 2026-12-15-pattern-breaks-at-8 (amc_practice_amc10_algebra_template:c3-009).

P has degree <= 5 and P(k) = 1/k for k = 1..6. Find P(8).  Answer: -3/4 (choice B, correct_index 1).
Run: python3 verify.py
"""
from fractions import Fraction as F
from math import factorial, prod


def lagrange(pts):
    def P(x):
        x = F(x)
        s = F(0)
        for i, (xi, yi) in enumerate(pts):
            t = F(yi)
            for j, (xj, _) in enumerate(pts):
                if j != i:
                    t *= (x - xj) / F(xi - xj)
            s += t
        return s
    return P


def diff_table(vals):
    rows = [list(vals)]
    while len(rows[-1]) > 1:
        r = rows[-1]
        rows.append([r[i + 1] - r[i] for i in range(len(r) - 1)])
    return rows


def extend(rows, steps):
    """Extend a difference table whose last row is constant; returns new values."""
    rows = [list(r) for r in rows]
    out = []
    for _ in range(steps):
        rows[-1].append(rows[-1][-1])
        for d in range(len(rows) - 2, -1, -1):
            rows[d].append(rows[d][-1] + rows[d + 1][-1])
        out.append(rows[0][-1])
    return rows, out


# ---------- main question ----------
pts = [(k, F(1, k)) for k in range(1, 7)]
P = lagrange(pts)
for k in range(1, 7):
    assert P(k) == F(1, k)
assert P(8) == F(-3, 4)
assert P(7) == 0  # the surprise in solution 1

# degree check: brute-force coefficients via solving with 6 points gives degree <= 5 (unique)
# (Lagrange on 6 points is the unique degree<=5 interpolant.)

choices = [F(-7, 8), F(-3, 4), F(1, 8), F(3, 4), F(1)]
correct_index = 1
assert choices[correct_index] == P(8)
assert len(set(choices)) == 5

# ---------- solution 1: difference table, values times 60 ----------
sq = [1, 4, 9, 16, 25]
sqrows = diff_table(sq)
assert sqrows[1] == [3, 5, 7, 9] and sqrows[2] == [2, 2, 2]

vals = [60 * F(1, k) for k in range(1, 7)]
assert vals == [60, 30, 20, 15, 12, 10]
rows = diff_table(vals)
assert rows[1] == [-30, -10, -5, -3, -2]
assert rows[2] == [20, 5, 2, 1]
assert rows[3] == [-15, -3, -1]
assert rows[4] == [12, 2]
assert rows[5] == [-10]
ext, new = extend(rows, 2)
# column for x = 7 (spoken: 2-10=-8, -1-8=-9, 1-9=-8, -2-8=-10, 10-10=0)
assert [ext[d][-2] for d in range(5, -1, -1)] == [-10, -8, -9, -8, -10, 0]
# column for x = 8 (-8-10=-18, -9-18=-27, -8-27=-35, -10-35=-45, 0-45=-45)
assert [ext[d][-1] for d in range(5, -1, -1)] == [-10, -18, -27, -35, -45, -45]
assert new == [0, -45]
assert F(-45, 60) == F(-3, 4) == P(8)

# ---------- solution 2: Q(x) = x P(x) - 1 ----------
Q = lambda x: F(x) * P(x) - 1
for k in range(1, 7):
    assert Q(k) == 0
assert Q(0) == -1
assert prod(0 - k for k in range(1, 7)) == 720
c = F(-1, 720)
for x in [F(0), F(1, 2), F(7), F(8), F(9), F(-3), F(5, 3)]:
    assert Q(x) == c * prod(x - k for k in range(1, 7))
assert prod(8 - k for k in range(1, 7)) == 5040 == factorial(7)
assert c * 5040 == -7 == Q(8)
assert 8 * P(8) == -6
assert Q(7) == c * 720 == -1  # 7 P(7) = 0, matches the table

# ---------- traps (what you'd get if ...) ----------
assert F(Q(8), 8) == F(-7, 8)                       # A: forgot to add the 1 back
assert F(1, 8) == choices[2]                        # C: trusts the 1/k pattern
c_wrong = F(1, 720)
assert c_wrong * 5040 == 7 and F(7 + 1, 8) == 1     # E: c with the wrong sign
assert F(6, 8) == F(3, 4)                            # D: dropped the minus on -6/8

# ---------- variant: degree <= 4, P(k) = 1/k for k = 1..5, find P(6) ----------
vp = [(k, F(1, k)) for k in range(1, 6)]
V = lagrange(vp)
assert V(6) == F(1, 3)
assert prod(0 - k for k in range(1, 6)) == -120
cv = F(1, 120)
assert cv * prod(0 - k for k in range(1, 6)) == -1
assert prod(6 - k for k in range(1, 6)) == 120
assert cv * 120 == 1 == 6 * V(6) - 1
assert 6 * V(6) == 2
# table check of the variant (times 60)
vr = diff_table([60 * F(1, k) for k in range(1, 6)])
assert vr[-1] == [12]
_, vnew = extend(vr, 1)
assert vnew == [20] and F(20, 60) == F(1, 3)

# ---------- graph samples for the builder (P on [0.4, 8.2]) ----------
if __name__ == "__main__":
    print("all checks pass; P(8) =", P(8), " P(7) =", P(7), " variant P(6) =", V(6))
    for x in [F(i, 4) for i in range(2, 34)]:
        print(f"x={float(x):5.2f}  P={float(P(x)):+.4f}  1/x={1/float(x):.4f}")
