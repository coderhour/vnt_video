"""Verification for 2026-12-28-two-incenters-legs-15-20 (amc_practice_amc10_geometry_template:c5-001).

Right triangle ABC, right angle at C, AC = 15, BC = 20, altitude CD. Distance between the incenters of ACD and BCD
= 5*sqrt(2) (choice C, index 2). Variant AC = 45, BC = 60: 15*sqrt(2).
Run: python3 verify.py  (asserts; checks the bank question when the vnt repo is there; prints figure coordinates)
"""
import json
import math
from pathlib import Path

R2 = math.sqrt(2)
CHOICES = {"A": 1, "B": 7, "C": 5 * R2, "D": 7 * R2, "E": 12}
close = lambda a, b: abs(a - b) < 1e-9


def incircle(P, Q, R):
    """Incenter (weighted by opposite sides) and inradius (area / s)."""
    a, b, c = math.dist(Q, R), math.dist(P, R), math.dist(P, Q)
    s = (a + b + c) / 2
    I = tuple((a * P[i] + b * Q[i] + c * R[i]) / (2 * s) for i in (0, 1))
    area = abs((Q[0] - P[0]) * (R[1] - P[1]) - (R[0] - P[0]) * (Q[1] - P[1])) / 2
    return I, area / s


def setup(AC, BC):
    """D at the origin, A to the left, B to the right, C up; built from the legs alone."""
    AB = math.hypot(AC, BC)
    CD = AC * BC / AB
    A, B, C, D = (-math.sqrt(AC**2 - CD**2), 0), (math.sqrt(BC**2 - CD**2), 0), (0, CD), (0, 0)
    assert close(math.dist(A, B), AB) and close(math.dist(A, C), AC) and close(math.dist(B, C), BC)
    assert abs((A[0] - C[0]) * (B[0] - C[0]) + (A[1] - C[1]) * (B[1] - C[1])) < 1e-6   # right angle at C
    return A, B, C, D


def check(AC, BC, AB, CD, AD, BD, r1, r2, r):
    A, B, C, D = setup(AC, BC)
    assert all(close(g, w) for g, w in [(math.dist(A, B), AB), (math.dist(C, D), CD), (-A[0], AD), (B[0], BD)])
    (I1, g1), (I2, g2), (I, g) = incircle(A, C, D), incircle(B, C, D), incircle(A, B, C)
    assert close(g1, r1) and close(g2, r2) and close(g, r)
    assert close(math.dist(I1, (-r1, r1)), 0) and close(math.dist(I2, (r2, r2)), 0)   # corner squares at D
    # radius = (leg + leg - hypotenuse) / 2 in all three triangles; radii go like the hypotenuses
    assert (AD + CD - AC, BD + CD - BC, AC + BC - AB) == (2 * r1, 2 * r2, 2 * r)
    assert r1 * AB == r * AC and r2 * AB == r * BC
    # right angle at D between the diagonals r1*sqrt2 and r2*sqrt2
    assert close(math.dist(D, I1), r1 * R2) and close(math.dist(D, I2), r2 * R2)
    assert close(I1[0] * I2[0] + I1[1] * I2[1], 0) and r1**2 + r2**2 == r**2
    return math.dist(I1, I2), I


# ---------- main question ----------
dist, Ibig = check(15, 20, 25, 12, 9, 16, 3, 4, 5)
assert [k for k, v in CHOICES.items() if close(v, dist)] == ["C"]
assert 15**2 + 20**2 == 625 == 25**2 and 15 * 20 / 2 == 150 == 25 * 12 / 2
assert 15**2 - 12**2 == 81 == 9**2 and 25 - 9 == 16
assert (9 - 3) + (12 - 3) == 15 == 9 + 12 - 2 * 3 and 16 + 12 - 20 == 8 == 2 * 4 and 15 + 20 - 25 == 10
assert 7**2 + 1**2 == 50 == 25 * 2 and (3 + 4, 4 - 3) == (7, 1)

# ---------- traps ----------
assert CHOICES["A"] == 4 - 3 and CHOICES["B"] == 3 + 4 and CHOICES["E"] == 15 * 20 / 25
assert close(3 * R2 + 4 * R2, CHOICES["D"])
assert dist > 3 + 4                      # the circles do not touch (they'd need centers 7 apart)
assert dist - 7 < 0.08                   # ... but only just

# ---------- variant ----------
dv, _ = check(45, 60, 75, 36, 27, 48, 9, 12, 15)
assert close(dv, 15 * R2) and 45 + 60 - 75 == 30
assert (9 + 12, 12 - 9) == (21, 3) and 21**2 + 3**2 == 450 == 225 * 2

# ---------- bank and script ----------
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c5-001" and "prompt" in o:
                return o
            o = list(o.values())
        return next((r for r in map(find, o) if r), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == "ABCDE".index("C")
    assert q["choices"] == [r"\(1\)", r"\(7\)", r"\(5\sqrt2\)", r"\(7\sqrt2\)", r"\(12\)"]
scenes = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())["scenes"]
assert sum(len(s["lines"]) for s in scenes) <= 58

# ---------- figure coordinates ----------
def show(name, unit, pts):
    print(name, {k: (round(388 + unit * x, 1), round(700 - unit * y, 1)) for k, (x, y) in pts.items()})

show("main, 32 px/unit:", 32, dict(A=(-9, 0), B=(16, 0), C=(0, 12), D=(0, 0), I1=(-3, 3), I2=(4, 4), Ibig=Ibig))
show("variant, 32/3 px/unit:", 32 / 3, dict(A=(-27, 0), B=(48, 0), C=(0, 36), D=(0, 0), I1=(-9, 9), I2=(12, 12)))
print("gap between the circles on screen:", round(32 * (dist - 7), 2), "px")
print("all checks passed: 5*sqrt(2), choice C; variant 15*sqrt(2)")
