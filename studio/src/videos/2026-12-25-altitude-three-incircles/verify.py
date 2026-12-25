"""Checks for 2026-12-25-altitude-three-incircles (amc_practice_amc10_geometry_template:c1-091).
Right triangle ABC, C = 90, altitude CD. Inradii of ACD, BCD are 6, 8 -> inradius of ABC = 10 (B).
Run from anywhere: python3 verify.py"""
import json, math, random
from pathlib import Path

HERE = Path(__file__).resolve().parent
QID = "amc_practice_amc10_geometry_template:c1-091"


def near(a, b, e=1e-7): return abs(a - b) < e


def incircle(P, Q, R):
    a, b, c = math.dist(Q, R), math.dist(P, R), math.dist(P, Q)
    p = a + b + c
    area = abs((Q[0]-P[0])*(R[1]-P[1]) - (R[0]-P[0])*(Q[1]-P[1])) / 2
    return ((a*P[0]+b*Q[0]+c*R[0])/p, (a*P[1]+b*Q[1]+c*R[1])/p), 2*area/p


def tri(ad, db):
    """D at the origin, AB flat, C above it; CD^2 = AD*DB is exactly angle C = 90."""
    A, B, C, D = (-ad, 0), (db, 0), (0, math.sqrt(ad*db)), (0, 0)
    assert near((A[0]*B[0] + C[1]**2) / (ad*db), 0)
    return A, B, C, D


def radii(ad, db):
    A, B, C, D = tri(ad, db)
    return incircle(A, C, D)[1], incircle(B, C, D)[1], incircle(A, B, C)[1]


def solve(r1, r2):
    """Search for the triangle from the two piece radii alone (no Pythagoras on radii)."""
    lo, hi = 1e-6, 1e6                       # shape: DB/AD, r2/r1 grows with it
    for _ in range(200):
        m = math.sqrt(lo*hi); a, b, _r = radii(1, m)
        lo, hi = (m, hi) if b/a < r2/r1 else (lo, m)
    k = r1 / radii(1, m)[0]
    return k, m*k


# main answer, by search
ad, db = solve(6, 8)
assert near(ad, 18) and near(db, 32) and near(radii(ad, db)[2], 10)
for _ in range(2000):                        # rule holds for every right triangle
    r1, r2, r = radii(random.uniform(.1, 50), random.uniform(.1, 50))
    assert near(r1*r1 + r2*r2, r*r, 1e-6)

# solution 1: hypotenuses in the ratio of the radii
A, B, C, D = tri(18, 32)
assert (math.dist(A, C), math.dist(B, C), math.dist(A, B)) == (30, 40, 50)
assert 30/6 == 40/8 == 50/10
# solution 2: shares (area / r^2 is the same); one share = 6 square units
assert 18*24/2 / 36 == 24*32/2 / 64 == 30*40/2 / 100 == 6 and 36 + 64 == 100
# solution 3: 3-4-5 has radius 1; tangent lengths 1, 2, 3
assert near(incircle((0, 0), (3, 0), (0, 4))[1], 1) and (3-1) + (4-1) == 5
assert [6*x for x in (3, 4, 5)] == [18, 24, 30] and [8*x for x in (3, 4, 5)] == [24, 32, 40]
assert 18 + 32 == 50 == 10*5

# figure
for T, c, r in [((A, C, D), (-6, 6), 6), ((B, C, D), (8, 8), 8), ((A, B, C), (2, 10), 10)]:
    I, rr = incircle(*T); assert near(rr, r) and near(I[0], c[0]) and near(I[1], c[1])
# touch points of the big circle on AC, BC, AB
assert near(math.dist((-6, 16), (2, 10)), 10) and near(math.dist((8, 18), (2, 10)), 10)
assert near(-6*24 - 16*18 + 432, 0) and near(8*24 + 18*32 - 768, 0)
# angles for the lined-up copies: A <-> A <-> C(in BCD); C(in ACD) <-> B <-> B
ang = lambda P, Q, R: math.acos(((Q[0]-P[0])*(R[0]-P[0])+(Q[1]-P[1])*(R[1]-P[1]))/math.dist(P, Q)/math.dist(P, R))
assert near(ang(A, B, C), ang(C, B, D)) and near(ang(B, A, C), ang(C, A, D))

# traps
assert 6 + 8 == 14 and 14**2 == 196 > 100 and (6+8)/2 == 7 < 8 and 24/2 == 12 and 2*10 == 20
for P, on in [((-11.52, 8.64), lambda x, y: 24*x - 18*y + 432), ((11.52, 15.36), lambda x, y: 24*x + 32*y - 768)]:
    assert near(math.dist(P, (0, 12)), 12) and near(on(*P), 0)      # radius-12 circle crosses both legs
# variant: whole 17, piece 8 -> 15 (search on the shape)
ad, db = solve(8, 15)
assert near(radii(ad, db)[2], 17) and near(ad, 64/3) and near(db, 75) and 289 - 64 == 225 == 15**2 and 17 - 8 == 9
A, B, C, D = tri(64/3, 75)
for T, c in [((A, C, D), (-8, 8)), ((B, C, D), (15, 15)), ((A, B, C), (7, 17))]:
    assert math.dist(incircle(*T)[0], c) < 1e-7

# bank
f = Path("/home/brad/code/vnt/priv/quiz_banks") / (QID.split(":")[0] + ".json")
if f.exists():
    stack = [json.loads(f.read_text())]; q = None
    while stack:
        x = stack.pop()
        if isinstance(x, dict):
            if x.get("id") == "c1-091" and "prompt" in x: q = x
            stack += x.values()
        elif isinstance(x, list): stack += x
    assert q["choices"][q["correct_index"]] == "\\(10\\)" and q["correct_index"] == 1
n = json.loads((HERE / "narration.json").read_text())
assert sum(len(s["lines"]) for s in n["scenes"]) <= 60
print("all checks pass")
