"""Verify amc_practice_amc10_mock_test_template:c2-020 (each side cut at one quarter, middle triangle).

BD = BC/4, CE = CA/4, AF = AB/4. AD, BE, CF form a small triangle. Answer: 4/13 (choice C, correct_index 2).
Run: python3 verify.py (from any directory)
"""
import json
import random
import re
from fractions import Fraction as Fr
from pathlib import Path

CHOICES = [Fr(1, 7), Fr(1, 4), Fr(4, 13), Fr(5, 16), Fr(3, 8)]
CORRECT_INDEX = 2


def lerp(P, Q, t):
    return (P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t)


def cross(P1, P2, P3, P4):
    """Intersection of line P1P2 with line P3P4; returns (point, t along P1P2)."""
    x1, y1 = P1; x2, y2 = P2; x3, y3 = P3; x4, y4 = P4
    den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den
    return lerp(P1, P2, t), t


def area(*pts):
    s = 0
    for i in range(len(pts)):
        x1, y1 = pts[i]; x2, y2 = pts[(i + 1) % len(pts)]
        s += x1 * y2 - x2 * y1
    return abs(s) / 2


def setup(A, B, C, k):
    D, E, F = lerp(B, C, k), lerp(C, A, k), lerp(A, B, k)
    P, tP = cross(A, D, B, E)
    Q, tQ = cross(B, E, C, F)
    R, tR = cross(C, F, A, D)
    return dict(A=A, B=B, C=C, D=D, E=E, F=F, P=P, Q=Q, R=R, tP=tP, tQ=tQ, tR=tR)


def share(s, names):
    return area(*(s[n] for n in names)) / area(s["A"], s["B"], s["C"])


# ---- 1. Answer, solution 1, trap B on random triangles (exact) -------------
q = Fr(1, 4)
rng = random.Random(7)
done = 0
while done < 300:
    pts = [(Fr(rng.randint(-50, 50)), Fr(rng.randint(-50, 50))) for _ in range(3)]
    if area(*pts) == 0:
        continue
    done += 1
    s = setup(*pts, q)
    assert share(s, "PQR") == Fr(4, 13) == CHOICES[CORRECT_INDEX]
    assert s["tP"] == s["tQ"] == s["tR"] == Fr(12, 13)
    assert share(s, "ABD") == share(s, "BCE") == share(s, "CAF") == q
    assert share(s, "ABP") == share(s, "BCQ") == share(s, "CAR") == Fr(3, 13)
    # the overlaps ABD & CAF, ABD & BCE, BCE & CAF are the corner triangles
    assert share(s, "AFR") == share(s, "BDP") == share(s, "CEQ") == Fr(1, 52)
    assert share(setup(*pts, Fr(1, 3)), "PQR") == Fr(1, 7) == CHOICES[0]
# weights: A=1, C=3 (CE:EA = 1:3), B=9 (BD:DC = 1:3), D=12, total 13 at P
wA, wC, wB = 1, 3, 9
P = tuple(Fr(wA * a + wB * b + wC * c, 13) for a, b, c in zip(s["A"], s["B"], s["C"]))
assert P == s["P"] and wB + wC == 12
assert Fr(12, 13) * q == Fr(3, 13) and 1 - 3 * Fr(3, 13) == Fr(4, 13)

# ---- 2. Solution 2: legs of 13 ---------------------------------------------
g = setup((Fr(0), Fr(0)), (Fr(13), Fr(0)), (Fr(0), Fr(13)), q)
assert g["D"] == (Fr(39, 4), Fr(13, 4)) and g["E"] == (0, Fr(39, 4)) and g["F"] == (Fr(13, 4), 0)
assert (g["P"], g["Q"], g["R"]) == ((9, 3), (1, 9), (3, 1))
assert all(x == 3 * y for x, y in (g[n] for n in "ADPR"))
assert all(3 * x + 4 * y == 39 for x, y in (g[n] for n in "BEPQ"))
assert all(y == 13 - 4 * x for x, y in (g[n] for n in "CFQR"))
xs, ys = zip(g["P"], g["Q"], g["R"])
assert (min(xs), max(xs), min(ys), max(ys)) == (1, 9, 1, 9)
cuts = area(g["P"], (9, 9), g["Q"]), area(g["Q"], (1, 1), g["R"]), area(g["R"], (9, 1), g["P"])
assert cuts == (24, 8, 6) and 8 * 8 - sum(cuts) == 26 == area(g["P"], g["Q"], g["R"])
assert area(g["A"], g["B"], g["C"]) == Fr(169, 2) and 26 == Fr(52, 2)
assert Fr(52, 169) == Fr(4, 13) and (52 // 13, 169 // 13) == (4, 13)

# ---- 3. Wrong choices --------------------------------------------------------
assert 1 - 3 * q == q == CHOICES[1]                                  # B: overlaps forgotten
assert q - Fr(3, 13) == Fr(1, 52)
assert q == Fr(13, 52) and q + Fr(3, 52) == Fr(16, 52) == Fr(4, 13)   # B repaired
assert q + q * q == Fr(5, 16) == CHOICES[3]                          # D
assert Fr(3, 4) / 2 == Fr(3, 8) == CHOICES[4]                        # E

# ---- 4. Variant: area 105, every side 1:4 -> 45 ------------------------------
v = setup((Fr(3), Fr(17)), (Fr(0), Fr(0)), (Fr(21), Fr(0)), Fr(1, 5))
assert v["tP"] == Fr(20, 21)   # A=1, C=4, B=16, D=20
assert share(v, "ABD") * 105 == 21
assert [share(v, n) * 105 for n in ("ABP", "BCQ", "CAR")] == [20, 20, 20]
assert share(v, "PQR") * 105 == 45 == 105 - 3 * 20

# ---- 5. Script format ----------------------------------------------------------
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for sc in n["scenes"] for l in sc["lines"]]
assert len(lines) <= 58
caps = [re.sub(r"<[^>]*> ?", "", l) for l in lines]
assert len(n["title"]) <= 60

print(f"all checks passed: answer 4/13 (C); variant 45; {len(lines)} lines")
for c in caps:
    if len(c) > 95:
        print("long caption", len(c), c)
