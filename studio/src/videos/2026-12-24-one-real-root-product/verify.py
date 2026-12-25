"""Checks for amc_practice_amc10_mixed_template:c3-001 (product 13, choice C) and the variant (6)."""
import json
import re
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")


def mul(p, q):  # polynomials: coefficients from the highest power down
    out = [0] * (len(p) + len(q) - 1)
    for i, a in enumerate(p):
        for j, b in enumerate(q):
            out[i + j] += a * b
    return out


def sub(p, q):
    n = max(len(p), len(q))
    p, q = [0] * (n - len(p)) + p, [0] * (n - len(q)) + q
    return [a - b for a, b in zip(p, q)]


def at(p, x):
    v = 0
    for c in p:
        v = v * x + c
    return v


def disc(p):
    a, b, c, d = p
    return 18 * a * b * c * d - 4 * b**3 * d + b * b * c * c - 4 * a * c**3 - 27 * a * a * d * d


def roots(p):  # all complex roots of a monic cubic (Durand-Kerner)
    z = [(0.4 + 0.9j) ** k for k in range(3)]
    for _ in range(500):
        for i in range(3):
            w = 1
            for j in range(3):
                if j != i:
                    w *= z[i] - z[j]
            z[i] -= at(p, z[i]) / w
    assert all(abs(at(p, r)) < 1e-9 for r in z)
    return z


def product(p, q):
    v = 1
    for r in roots(p):
        v *= at(q, r)
    return v


def norm(p, q):  # exact: det of q(companion matrix) = product of q(root)
    C = [[F(0), F(0), F(-p[3])], [F(1), F(0), F(-p[2])], [F(0), F(1), F(-p[1])]]
    mm = lambda A, B: [[sum(A[i][k] * B[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
    M = [[F(0)] * 3 for _ in range(3)]
    for c in q:
        M = mm(M, C)
        for i in range(3):
            M[i][i] += c
    (a, b, c), (d, e, f), (g, h, i) = M
    return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g)


P, Q = [1, -5, 10, -17], [1, -2, 5]
assert norm(P, Q) == 13 and abs(product(P, Q) - 13) < 1e-8


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c3-001" and "prompt" in o:
            return o
        o = list(o.values())
    return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None


q = find(json.loads(BANK.read_text()))
choices = [int(re.sub(r"\D", "", c)) for c in q["choices"]]
assert "x^3 - 5x^2 + 10x - 17" in q["prompt"] and "r^2 - 2r + 5" in q["prompt"]
assert choices == [9, 11, 13, 15, 17] and choices[q["correct_index"]] == 13

# hook: exactly one real root (negative discriminant), between 3 and 4, not whole; the graph always climbs
assert disc(P) < 0 and at(P, 3) == -5 and at(P, 4) == 7 and 10**2 - 4 * 3 * 10 < 0
real = [r.real for r in roots(P) if abs(r.imag) < 1e-9]
assert len(real) == 1 and 3.531 < real[0] < 3.532, real

# solution 1
assert mul([1, 0], Q) == [1, -2, 5, 0] and mul([3], Q) == [3, -6, 15]
assert mul([1, -3], Q) == [1, -5, 11, -15] and sub(mul([1, -3], Q), [1, 2]) == P
assert (-8 - 20 - 20 - 17, 27 - 45 + 30 - 17) == (at(P, -2), at(P, 3)) == (-65, -5)
assert all(abs(at(Q, r) - (r + 2) / (r - 3)) < 1e-8 for r in roots(P))
assert norm(P, [1, 2]) == 65 and norm(P, [1, -3]) == 5

# solution 2: y = x - 1, then u = y^2 + 4
y3 = [1, 3, 3, 1]
Y = [a - 5 * b + 10 * c - 17 * d for a, b, c, d in zip(y3, [0, 1, 2, 1], [0, 0, 1, 1], [0, 0, 0, 1])]
assert Y == [1, -2, 3, -11]
U = sub(mul([1, -4], mul([1, -1], [1, -1])), mul([2, 3], [2, 3]))
assert U == [1, -10, -3, -13] and at(U, 0) == -4 * 1 - 9 == -13
assert disc(U) != 0  # the three brackets are different numbers, so they are all the roots
assert all(abs(at(U, at(Q, r))) < 1e-6 for r in roots(P))

# traps
assert norm(P, [1, 0]) == 17 and 3 * 5 == 15 and norm(P, [1, -1]) == 11
assert F(8 + 20 + 17, 5) == 9

# variant
V, W = [1, -3, 5, -9], [1, -1, 4]
assert mul([1, -2], W) == [1, -3, 6, -8] and sub([1, -3, 6, -8], [1, 1]) == V
assert (at(V, -1), at(V, 2)) == (-1 - 3 - 5 - 9, 8 - 12 + 10 - 9) == (-18, -3)
assert norm(V, W) == 6 and abs(product(V, W) - 6) < 1e-8

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
cap = lambda l: n["captions"].get(l, l)
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(cap(l)) <= 100 for l in lines), [l for l in lines if len(cap(l)) > 100]
print("all checks pass:", len(lines), "lines; product 13 (C); variant 6; real root", round(real[0], 4))
