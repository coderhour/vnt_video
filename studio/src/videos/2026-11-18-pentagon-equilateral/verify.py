"""Verify 2026-11-18-pentagon-equilateral (amc_practice_amc8_geometry_template:c1-006).

ABCDE is a regular pentagon. Triangle ABF is equilateral with F inside the pentagon.
Find angle BCF. Checked with real coordinates (measured angles), then every number the
narration says: Solution 1 (angle chase + isosceles), Solution 2 (circle centered at B,
inscribed angle), every trap story, and the variant (square + equilateral triangle).
"""
import json
import math

BANK = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json"
CHOICES = [48, 54, 60, 66, 72]


def check(name, got, want, tol=1e-9):
    ok = abs(got - want) < tol
    print(f"{'ok ' if ok else 'BAD'} {name}: {got:.6f} (want {want})")
    assert ok, name


def ang(P, V, Q):
    """Angle PVQ in degrees, measured from coordinates."""
    a = math.atan2(P[1] - V[1], P[0] - V[0])
    b = math.atan2(Q[1] - V[1], Q[0] - V[0])
    d = abs(math.degrees(a - b)) % 360
    return min(d, 360 - d)


def dist(P, Q):
    return math.hypot(P[0] - Q[0], P[1] - Q[1])


def inside(P, poly):
    """Point strictly inside a convex polygon listed counter-clockwise (y up)."""
    n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % n]
        if (x2 - x1) * (P[1] - y1) - (y2 - y1) * (P[0] - x1) <= 0:
            return False
    return True


# --- the bank question -------------------------------------------------------
bank = json.load(open(BANK))
q = next(x for x in bank["questions"] if x["id"] == "c1-006")
bank_choices = [int(c.strip("\\()")) for c in q["choices"]]
assert bank_choices == CHOICES, bank_choices
correct = CHOICES[q["correct_index"]]
print("bank correct_index", q["correct_index"], "->", correct)

# --- coordinates (y up), side 1; pentagon counter-clockwise from A -------------
A = (0.0, 0.0)
B = (1.0, 0.0)
P = [A, B]
heading = 0.0
for _ in range(3):  # walk the pentagon: turn 72 degrees left at each corner
    heading += 72
    x, y = P[-1]
    P.append((x + math.cos(math.radians(heading)), y + math.sin(math.radians(heading))))
C, D, E = P[2], P[3], P[4]
check("pentagon closes (E to A is one side)", dist(E, A), 1)
F = (0.5, math.sqrt(3) / 2)  # equilateral apex on the inside (above AB)
assert inside(F, [A, B, C, D, E]), "F must be inside the pentagon"
print("ok  F is inside the pentagon")

measured = ang(B, C, F)
check("measured angle BCF", measured, 66, 1e-6)
assert round(measured) == correct == 66, "answer disagrees with bank"
print("ok  answer 66 = choice", "ABCDE"[CHOICES.index(66)])

# --- Solution 1: angle chase + isosceles --------------------------------------
check("3 triangles x 180", 3 * 180, 540)
check("540 / 5 (each corner)", 540 / 5, 108)
check("measured corner at B", ang(A, B, C), 108, 1e-6)
check("angle ABF (equilateral)", ang(A, B, F), 60, 1e-6)
check("angle FBC = 108 - 60", ang(F, B, C), 108 - 60, 1e-6)
check("BF = AB", dist(B, F), dist(A, B))
check("AB = BC", dist(A, B), dist(B, C))
check("180 - 48", 180 - 48, 132)
check("132 / 2", 132 / 2, 66)
check("angle BFC = angle BCF (isosceles)", ang(B, F, C), ang(B, C, F), 1e-6)

# --- Solution 2: circle centered at B -------------------------------------------
for name, Pt in [("A", A), ("F", F), ("C", C)]:
    check(f"B{name} = 1 (on circle at B)", dist(B, Pt), 1)
check("center angle ABF", ang(A, B, F), 60, 1e-6)
check("angle ACF = 60 / 2 (inscribed)", ang(A, C, F), 30, 1e-6)
# C is not on the short arc AF: short arc AF spans 60 deg at B, C sits 108 deg from A.
assert ang(A, B, C) > ang(A, B, F)
print("ok  C is off the short arc between A and F")
check("180 - 108", 180 - 108, 72)
check("angle BCA = 72 / 2", ang(B, C, A), 36, 1e-6)
check("ray CA lies between CB and CF: 36 + 30", ang(B, C, A) + ang(A, C, F), ang(B, C, F), 1e-6)
check("36 + 30", 36 + 30, 66)

# --- traps (each story must give exactly its choice) ---------------------------
check("trap A: stop at angle FBC", ang(F, B, C), 48, 1e-6)
check("trap B: CF halves the corner at C, 108 / 2", 108 / 2, 54)
check("  (real) other part FCD = 108 - 66", ang(F, C, D), 42, 1e-6)
check("trap C: triangle FBC equilateral -> 60", 180 / 3, 60)
check("  (real) top angle of FBC is 48, not 60", ang(F, B, C), 48, 1e-6)
check("trap E: angle BFC taken as 60 -> 180 - 48 - 60", 180 - 48 - 60, 72)
check("  (real) the 60 at F is AFB", ang(A, F, B), 60, 1e-6)
check("  (real) BFC is 66", ang(B, F, C), 66, 1e-6)
for v in (48, 54, 60, 72):
    assert v in CHOICES and v != correct
print("ok  every wrong choice has a story")

# --- variant: square ABCD, equilateral ABE inside, angle BCE ---------------------
SA, SB, SC, SD = (0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)
SE = (0.5, math.sqrt(3) / 2)
assert inside(SE, [SA, SB, SC, SD])
check("variant: 90 - 60 = angle EBC", ang(SE, SB, SC), 30, 1e-6)
check("variant: BE = BC", dist(SB, SE), dist(SB, SC))
check("variant: 180 - 30", 180 - 30, 150)
check("variant: 150 / 2", 150 / 2, 75)
check("variant: measured angle BCE", ang(SB, SC, SE), 75, 1e-6)

# --- recap challenge (not answered on screen): triangle ABF flipped outside -------
Fo = (0.5, -math.sqrt(3) / 2)
assert not inside(Fo, [A, B, C, D, E])
check("outside: angle FBC = 108 + 60", ang(Fo, B, C) if ang(Fo, B, C) > 90 else 360 - ang(Fo, B, C), 168, 1e-6)
check("outside: angle BCF = (180 - 168) / 2", ang(B, C, Fo), 6, 1e-6)

print("\nall checks passed: angle BCF = 66 (choice D); variant angle BCE = 75")
