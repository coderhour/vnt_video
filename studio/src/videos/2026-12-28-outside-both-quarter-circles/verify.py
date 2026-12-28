"""Verify amc_practice_amc10_mock_test_template:c2-134.

Square A(0,0) B(1,0) C(1,1) D(0,1), P uniform inside.
Want: BC contains X with XA = XP, and CD contains X with XB = XP.
"""
import json
import re
from pathlib import Path

import numpy as np
import sympy as sp

HERE = Path(__file__).resolve().parent
A, B, C, D = (0, 0), (1, 0), (1, 1), (0, 1)
N = 1500
t = (np.arange(N) + 0.5) / N
px, py = np.meshgrid(t, t)


def d2(X, Y):
    return (X[0] - Y[0]) ** 2 + (X[1] - Y[1]) ** 2


def has_point(U, V, Q, P):
    """Side UV has X with XQ = XP: solve the (linear) equation for X = U + s(V-U), 0 <= s <= 1."""
    f0, f1 = d2(U, Q) - d2(U, P), d2(V, Q) - d2(V, P)
    with np.errstate(divide="ignore", invalid="ignore"):
        s = np.asarray(f0 / (f0 - f1))
    return (s >= 0) & (s <= 1)


P = (px, py)
bp, cp = np.sqrt(d2(P, B)), np.sqrt(d2(P, C))
bc, cd = has_point(B, C, A, P), has_point(C, D, B, P)
assert (d2(C, P) < 2).all() and (d2(D, P) < 2).all()   # C nearer P than A; D nearer P than B
assert (bc == (bp > 1)).all() and (cd == (cp > 1)).all()

pi, r3 = sp.pi, sp.sqrt(3)
near = lambda mask, exact: abs(mask.mean() - float(exact)) < 1e-3
ans = 1 - pi / 6 - r3 / 4
assert near(bc & cd, ans) and round(100 * float(ans)) == 4

# exact area by integration: left of both arcs; arcs meet at E = (1 - r3/2, 1/2)
y = sp.symbols("y")
exact = 2 * sp.integrate(1 - sp.sqrt(1 - y ** 2), (y, 0, sp.Rational(1, 2)))  # width at height y is 1 - sqrt(1 - min(y, 1-y)^2)
assert sp.simplify(exact - ans) == 0
E = (1 - r3 / 2, sp.Rational(1, 2))
assert sp.simplify(d2(E, B)) == 1 and sp.simplify(d2(E, C)) == 1 and d2(B, C) == 1

# solution 1 pieces
tri = sp.Rational(1, 2) * r3 / 2
assert tri == r3 / 4
overlap = 2 * pi / 6 - tri
cover = pi / 2 - overlap
assert overlap == pi / 3 - r3 / 4 and sp.simplify(cover - (pi / 6 + r3 / 4)) == 0
assert near((bp < 1) & (cp < 1), overlap) and near((bp < 1) | (cp < 1), cover)
# angles measured at B from BC and at C from CB (degrees)
angB = np.degrees(np.arctan2(1 - px, py))
angC = np.degrees(np.arctan2(1 - px, 1 - py))
sB, sC = (bp < 1) & (angB < 60), (cp < 1) & (angC < 60)
intri = (angB < 60) & (angC < 60)
assert ((sB | sC) == ((bp < 1) & (cp < 1))).all()      # two 60-degree slices cover the overlap
assert ((sB & sC) == intri).all()                      # and share exactly the triangle
assert near(sB, pi / 6) and near(intri, r3 / 4)

# solution 2: triangle + two 30-degree slices tile the covered part
tB, tC = (bp < 1) & (angB >= 60), (cp < 1) & (angC >= 60)
assert ((intri.astype(int) + tB + tC) == ((bp < 1) | (cp < 1))).all()
assert near(tB, pi / 12) and near(tC, pi / 12)

# choices and trap stories
choices = [ans, 1 - pi / 4, 1 + pi / 6 - r3 / 2, 1 - pi / 6 + r3 / 4, pi / 6 + r3 / 4]
assert len({round(float(c), 6) for c in choices}) == 5
assert near(bc, choices[1])                                                    # B: only BC
assert sp.simplify(1 - (pi / 2 - 2 * overlap) - choices[2]) == 0               # C: the full lens
assert sp.simplify(1 - (pi / 2 - (pi / 3 + r3 / 4)) - choices[3]) == 0         # D: triangle added
assert near(~(bc & cd), choices[4])                                            # E: at least one side fails

# variant: AB with (A, P) and BC with (B, P)
v = has_point(A, B, A, P) & has_point(B, C, B, P)
assert (v == ((bp < 1) & (cp < 1))).all() and near(v, pi / 3 - r3 / 4)
assert abs(float(pi / 3 - r3 / 4 - ans)) > .1 and abs(float(pi / 3 - r3 / 4 - pi / 4)) > .1  # not this answer / parent's variant

# brief's example spots: (BC works, CD works)
for Q, want in {(.15, .75): (True, False), (.15, .25): (False, True), (.05, .5): (True, True), (.5, .5): (False, False)}.items():
    assert (bool(has_point(B, C, A, Q)), bool(has_point(C, D, B, Q))) == want, Q
near_pt = lambda X, U, V: abs(d2(X, U) - d2(X, V)) < .01
assert near_pt((1, .19), A, (.15, .75)) and near_pt((.832, 1), B, (.15, .25))
assert near_pt((1, .1525), A, (.05, .5)) and near_pt((.92, 1), B, (.05, .5))

# script limits
lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and max(map(len, lines)) <= 97, [l for l in lines if len(l) > 97]
assert not re.search(r"\d", " ".join(lines))
print("all checks passed: A, about", round(float(ans), 4), "| lines", len(lines))
