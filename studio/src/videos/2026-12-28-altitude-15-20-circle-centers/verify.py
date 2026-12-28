"""Verification for 2026-12-28-altitude-15-20-circle-centers
(amc_practice_amc10_mock_test_template:c1-581).

Right triangle ABC, right angle at C, AC = 15, BC = 20, altitude CD. Distance between the incenters
of ACD and BCD = 5*sqrt(2) (choice B, index 1). Run: python3 verify.py (asserts; prints figure coordinates)
"""
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
R2, R3 = math.sqrt(2), math.sqrt(3)
CHOICES = {"A": 4 * R2, "B": 5 * R2, "C": 3 * math.sqrt(6), "D": 5 * R3, "E": 7 * R2}
close = lambda a, b: abs(a - b) < 1e-9


def incircle(P, Q, R):
    a, b, c = math.dist(Q, R), math.dist(P, R), math.dist(P, Q)
    p = a + b + c
    I = tuple((a * P[i] + b * Q[i] + c * R[i]) / p for i in (0, 1))
    area = abs((Q[0] - P[0]) * (R[1] - P[1]) - (R[0] - P[0]) * (Q[1] - P[1])) / 2
    return I, 2 * area / p


def setup(AC, BC):
    """Bank orientation, y up: C at the origin, A above it, B to its right."""
    C, A, B = (0.0, 0.0), (0.0, float(AC)), (float(BC), 0.0)
    t = AC * AC / (AC * AC + BC * BC)                       # foot of the altitude, as a fraction of A -> B
    D = (t * BC, AC - t * AC)
    assert close(D[0] * (B[0] - A[0]) + D[1] * (B[1] - A[1]), 0)       # CD perpendicular to AB
    I1, r1 = incircle(A, C, D)
    I2, r2 = incircle(B, C, D)
    return dict(A=A, B=B, C=C, D=D, I1=I1, r1=r1, I2=I2, r2=r2)


def flat(g):
    """Coordinates with D at the origin, DC up, by rotation only (no mirror)."""
    D, C = g["D"], g["C"]
    h = math.dist(C, D)
    v = ((C[0] - D[0]) / h, (C[1] - D[1]) / h)               # up
    u = (v[1], -v[0])                                        # right = up turned 90 deg clockwise
    f = lambda P: ((P[0] - D[0]) * u[0] + (P[1] - D[1]) * u[1], (P[0] - D[0]) * v[0] + (P[1] - D[1]) * v[1])
    return {k: f(g[k]) for k in ("A", "B", "C", "D", "I1", "I2")}


def same(P, Q):
    return all(close(a, b) for a, b in zip(P, Q))


# ---------- main question ----------
g = setup(15, 20)
dist = math.dist(g["I1"], g["I2"])
assert [k for k, v in CHOICES.items() if close(v, dist)] == ["B"]
F = flat(g)
# sol1-sides. After the rotation A is on the RIGHT of D and B on the LEFT.
assert same(F["A"], (9, 0)) and same(F["B"], (-16, 0)) and same(F["C"], (0, 12))
assert (15, 20, 25) == (3 * 5, 4 * 5, 5 * 5) and 15 ** 2 + 20 ** 2 == 25 ** 2
assert 15 * 20 == 300 == 25 * 12 and (9, 12, 15) == (3 * 3, 4 * 3, 5 * 3) and 25 - 9 == 16
# sol1-radii
assert close(g["r1"], 3) and close(g["r2"], 4)
assert (9 - 3) + (12 - 3) == 15 and 9 + 12 == 21 and 21 - 2 * 3 == 15
assert 12 + 16 - 20 == 8 == 2 * 4
# touching points: x along each leg from D; from A 6 and 6, from C 9 and 9 along the hypotenuse AC
ux = ((F["C"][0] - F["A"][0]) / 15, (F["C"][1] - F["A"][1]) / 15)
T = (F["A"][0] + 6 * ux[0], F["A"][1] + 6 * ux[1])
assert close(math.dist(T, F["I1"]), 3) and close(math.dist(T, F["C"]), 9)
assert close((T[0] - F["I1"][0]) * ux[0] + (T[1] - F["I1"][1]) * ux[1], 0)
# sol1-dist
assert same(F["I1"], (3, 3)) and same(F["I2"], (-4, 4))
assert 3 + 4 == 7 and 4 - 3 == 1 and 7 ** 2 + 1 ** 2 == 49 + 1 == 50 == 25 * 2
# sol2
d1, d2 = math.dist(F["D"], F["I1"]), math.dist(F["D"], F["I2"])
assert 3 ** 2 + 3 ** 2 == 18 and close(d1, 3 * R2) and close(d1, math.sqrt(18)) and close(d2, 4 * R2)
assert close(F["I1"][0] * F["I2"][0] + F["I1"][1] * F["I2"][1], 0)     # right angle at D
assert close(math.hypot(d1, d2), 5 * R2)

# ---------- traps ----------
assert close(CHOICES["A"], d2)                                         # D to the big center
assert close(CHOICES["E"], math.hypot(7, 3 + 4))                       # heights added
assert close(CHOICES["C"], math.sqrt(54)) and 9 * 12 / 2 == 54         # root of the area of ACD
assert close(CHOICES["D"], math.hypot(3 * R3, 4 * R3))                 # root 3 in the diagonals

# ---------- variant: legs 45 and 60 ----------
w = setup(45, 60)
W = flat(w)
assert (45, 60) == (15 * 3, 20 * 3)
assert same(W["A"], (27, 0)) and same(W["B"], (-48, 0)) and same(W["C"], (0, 36))
assert close(w["r1"], 9) and close(w["r2"], 12) and (9 + 12, 12 - 9) == (21, 3)
assert 21 ** 2 + 3 ** 2 == 441 + 9 == 450 == 225 * 2 and 15 ** 2 == 225
assert close(math.dist(w["I1"], w["I2"]), 15 * R2) and close(15 * R2, 3 * dist)

# ---------- recap: any right triangle (3000 shapes) ----------
for a in range(1, 51):
    for b in range(1, 61):
        h = flat(q := setup(a, b))
        assert same(h["I1"], (q["r1"], q["r1"])) and same(h["I2"], (-q["r2"], q["r2"]))

# ---------- figure 1 (before the pauses) is off scale: neither labelled leg, used as a ruler, lands nearest B ----------
o = setup(390, 640)
gap = math.dist(o["I1"], o["I2"])
for px, units in ((390, 15), (640, 20)):
    got = gap / px * units
    assert min(CHOICES, key=lambda k: abs(CHOICES[k] - got)) != "B", got

# ---------- narration shape ----------
scenes = json.loads((HERE / "narration.json").read_text())["scenes"]
assert sum(len(s["lines"]) for s in scenes) <= 58

# ---------- figure coordinates, 32 px per unit ----------
print("Answer 5*sqrt(2) (B), variant 15*sqrt(2)")
for k in ("A", "B", "C", "D", "I1", "I2"):
    print(k, "fig 1", (round(200 + o[k][0], 1), round(720 - o[k][1], 1)),
          "| fig 2", (round(612 + 32 * F[k][0], 1), round(700 - 32 * F[k][1], 1)))
print("T on AC, fig 2", (round(612 + 32 * T[0], 1), round(700 - 32 * T[1], 1)))
ang = lambda P, Q: math.degrees(math.atan2(-(Q[1] - P[1]), Q[0] - P[0]))   # screen angle, y down
print("clockwise turn fig 1 -> fig 2:", round((ang(F["D"], F["A"]) - ang(o["D"], o["A"])) % 360, 2))
print("all checks passed")
