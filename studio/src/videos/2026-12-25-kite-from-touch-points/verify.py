"""Checks for 2026-12-25-kite-from-touch-points (amc_practice_amc10_geometry_template:c2-003).
Isosceles trapezoid, bases 10 and 40, tangent to a circle; touch points P Q R S -> area 160 (B).
Run from anywhere: python3 verify.py"""
import json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent
QID = "amc_practice_amc10_geometry_template:c2-003"


def near(a, b, e=1e-7): return abs(a - b) < e


def shoelace(p):
    return abs(sum(x1*y2 - x2*y1 for (x1, y1), (x2, y2) in zip(p, p[1:] + p[:1]))) / 2


def foot(o, a, b):
    """Closest point to o on line ab."""
    dx, dy = b[0]-a[0], b[1]-a[1]
    t = ((o[0]-a[0])*dx + (o[1]-a[1])*dy) / (dx*dx + dy*dy)
    return a[0]+t*dx, a[1]+t*dy


def solve(top, bottom):
    """Bisect on the height until the circle that touches both bases also touches the legs.
    Uses no tangent lengths and no Pythagoras on the leg."""
    lo, hi = 1e-6, 1e4
    for _ in range(200):
        h = (lo + hi) / 2
        A, D, O = (-top/2, h), (-bottom/2, 0), (0, h/2)
        if math.dist(O, foot(O, A, D)) > h/2: lo = h   # flat: the leg is farther than the radius
        else: hi = h
    S = foot(O, A, D)
    return h, S, [(0, h), (-S[0], S[1]), (0, 0), S]


# main
h, S, kite = solve(10, 40)
A, B, C, D, O, R, P, Q = (-5, 20), (5, 20), (20, 0), (-20, 0), (0, 10), (0, 0), (0, 20), (8, 16)
assert near(h, 20) and near(S[0], -8) and near(S[1], 16) and near(shoelace(kite), 160)
S = (-8, 16)
# solution 1
assert math.dist(A, P) == math.dist(A, S) == 5 and math.dist(D, R) == math.dist(D, S) == 20 and math.dist(A, D) == 25
assert 625 - 225 == 400 == 20**2 and 5 + 15/5 == 8 and 2 * (20*8/2) == 160
assert math.dist(P, Q) == math.dist(P, S) and math.dist(R, Q) == math.dist(R, S)   # really a kite
# guess: just over half of the circle
half = 50 * math.pi
assert 157 < half < 157.5 < 160
# solution 2
assert shoelace([A, B, C, D]) == 500 == (10+40)/2*20
assert shoelace([A, P, S]) == 10 == 5*4/2 and shoelace([D, R, S]) == 160 == 20*16/2
assert 2*(10 + 160) == 340 and 500 - 340 == 160
# solution 3: leg vector (-15, -20), quarter turn clockwise -> (-20, 15), times 2/5 = center -> S
v = (D[0]-A[0], D[1]-A[1]); w = (v[1], -v[0])
assert v == (-15, -20) and w == (-20, 15) and (w[0]*2/5, w[1]*2/5) == (S[0]-O[0], S[1]-O[1]) == (-8, 6)
# traps
assert [20*w/2 for w in (10, 16, 20, 25)] == [100, 160, 200, 250] and 20*16 == 320 and 25 > 20 and S[1] > O[1] and S[0] < A[0]
# variant
h, S2, kite = solve(10, 90)
assert near(h, 30) and near(S2[0], -9) and near(S2[1], 27) and near(shoelace(kite), 270)
assert 50**2 - 40**2 == 30**2 and 5 + 40/10 == 9 and 2 * (30*9/2) == 270 and 30*18 == 540

# bank
f = Path("/home/brad/code/vnt/priv/quiz_banks") / (QID.split(":")[0] + ".json")
if f.exists():
    stack, q = [json.loads(f.read_text())], None
    while stack:
        x = stack.pop()
        if isinstance(x, dict):
            if x.get("id") == "c2-003" and "prompt" in x: q = x
            stack += x.values()
        elif isinstance(x, list): stack += x
    assert q["correct_index"] == 1 and q["choices"][1] == "\\(160\\)"
n = json.loads((HERE / "narration.json").read_text())
assert sum(len(s["lines"]) for s in n["scenes"]) <= 60
print("all checks pass")
