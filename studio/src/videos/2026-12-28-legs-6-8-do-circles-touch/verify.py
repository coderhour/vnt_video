"""Verification for 2026-12-28-legs-6-8-do-circles-touch (amc_practice_amc10_mixed_template:c4-078).

Right triangle ABC, right angle at C, AC = 6, BC = 8, altitude CD. Distance between the incenters of ACD and BCD
= 2*sqrt(2) (choice C, index 2). Run: python3 verify.py  (asserts; prints figure coordinates for the builder)
"""
import json
import math
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
R2 = math.sqrt(2)
CHOICES = {"A": 2, "B": 14 / 5, "C": 2 * R2, "D": 3, "E": 2 * math.sqrt(3)}
close = lambda a, b: abs(a - b) < 1e-9
dist = math.dist


def incircle(P, Q, R):
    a, b, c = dist(Q, R), dist(P, R), dist(P, Q)
    s = (a + b + c) / 2
    area = abs((Q[0] - P[0]) * (R[1] - P[1]) - (R[0] - P[0]) * (Q[1] - P[1])) / 2
    return tuple((a * P[i] + b * Q[i] + c * R[i]) / (2 * s) for i in (0, 1)), area / s


def setup(AC, BC):
    """D at the origin, A left, B right, C up: independent of the similar-triangle argument."""
    AB = math.hypot(AC, BC)
    h = AC * BC / AB
    A, B, C, D = (-math.sqrt(AC**2 - h**2), 0), (math.sqrt(BC**2 - h**2), 0), (0, h), (0, 0)
    assert close(dist(A, B), AB)
    return A, B, C, D, incircle(A, C, D), incircle(B, C, D), incircle(A, B, C)


# ---------- main ----------
A, B, C, D, (I1, r1), (I2, r2), (I, r) = setup(6, 8)
d = dist(I1, I2)
assert close(d, CHOICES["C"]) and [k for k in CHOICES if close(CHOICES[k], d)] == ["C"]
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c4-078":
                return o
            o = list(o.values())
        return next((x for v in o if isinstance(v, (dict, list)) and (x := find(v))), None) if isinstance(o, list) else None
    assert find(json.loads(bank.read_text()))["correct_index"] == 2
assert close(dist(A, B), 10) and 6 == 2 * 3 and 8 == 2 * 4 and 10 == 2 * 5
assert close(dist(A, D), 3.6) and close(dist(B, D), 6.4) and close(dist(C, D), 4.8)
# big radius: r/2 * (6 + 8 + 10) = 12r = 24
assert 6 + 8 + 10 == 24 and F(24, 2) == 12 and F(6 * 8, 2) == 24 and close(r, 2)
# scale factors and small radii
assert F(6, 10) * 2 == F(6, 5) and F(8, 10) * 2 == F(8, 5) and F(6, 10) == F(3, 5) and F(8, 10) == F(4, 5)
assert close(r1, 1.2) and close(r2, 1.6)
# corner squares
for got, want in zip(I1 + I2, (-1.2, 1.2, 1.6, 1.6)):
    assert close(got, want)
# solution 1
across, up = F(6, 5) + F(8, 5), F(8, 5) - F(6, 5)
assert (across, up) == (F(14, 5), F(2, 5)) and 14**2 + 2**2 == 196 + 4 == 200
assert across**2 + up**2 == F(200, 25) == 8 == 4 * 2
# solution 2
assert close(I1[0] * I2[0] + I1[1] * I2[1], 0)
assert close(dist(D, I1), 6 * R2 / 5) and close(dist(D, I2), 8 * R2 / 5) and close(d, 10 * R2 / 5)

# ---------- traps ----------
assert close(r1 + r2, CHOICES["B"]) and F(14, 5) ** 2 == F(196, 25) < 8          # B: tangent circles
assert 0 < d - r1 - r2 < 0.03                                                    # a real, tiny gap
assert close(r, CHOICES["A"])                                                    # A: big inradius
assert round(math.sqrt(8)) == 3 == math.sqrt(9)                                  # D: rounding
assert close(math.hypot(1.2 * math.sqrt(3), 1.6 * math.sqrt(3)), CHOICES["E"])   # E: root three in the diagonals

# ---------- variant: legs 9 and 12 ----------
*_, (J1, s1), (J2, s2), (_, s) = setup(9, 12)
assert close(dist(J1, J2), 3 * R2) and close(s, 3) and close(s1, 9 / 5) and close(s2, 12 / 5)
assert F(9, 15) == F(3, 5) and F(12, 15) == F(4, 5) and math.hypot(9, 12) == 15 and F(9 * 12, 2) == 54 == F(9 + 12 + 15, 2) * 3 and 9 + 12 + 15 == 36
assert F(3, 5) * 3 == F(9, 5) and F(4, 5) * 3 == F(12, 5)
assert F(9, 5) + F(12, 5) == F(21, 5) and F(12, 5) - F(9, 5) == F(3, 5)
assert 21**2 + 3**2 == 441 + 9 == 450 and F(450, 25) == 18 == 9 * 2

# ---------- script shape ----------
n = json.loads((HERE / "narration.json").read_text())
lines = [l for sc in n["scenes"] for l in sc["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines), (len(lines), set(n["captions"]) - set(lines))

# ---------- figure: 80 px per unit, D at (388, 700) ----------
px = lambda P: (round(388 + 80 * P[0], 1), round(700 - 80 * P[1], 1))
for name, P in dict(A=A, B=B, C=C, D=D, I1=I1, I2=I2, I=I).items():
    print(f"  {name}: {px(P)}")
print("  radii px:", 80 * r1, 80 * r2, 80 * r)
u = ((I2[0] - I1[0]) / d, (I2[1] - I1[1]) / d)
e1, e2 = (I1[0] + r1 * u[0], I1[1] + r1 * u[1]), (I2[0] - r2 * u[0], I2[1] - r2 * u[1])
print("  gap between the circles:", px(e1), px(e2), round(80 * dist(e1, e2), 2), "px")
# touching points of the big circle and where the small circles touch AC and BC
foot = lambda P, Q, X: (lambda t: (P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])))(
    ((X[0] - P[0]) * (Q[0] - P[0]) + (X[1] - P[1]) * (Q[1] - P[1])) / dist(P, Q) ** 2)
print("  big circle touches AB, AC, BC:", px(foot(A, B, I)), px(foot(A, C, I)), px(foot(B, C, I)))
print(f"all checks passed ({len(lines)} lines)")
