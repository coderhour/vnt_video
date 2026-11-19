"""Verify 2026-11-18-disc-rolls-in-square (amc_practice_amc8_mock_test_template:c2-538).

A radius-1 disc rolls around the inside of a 6 by 6 square, always touching a side, all the way round.
Area it passes over = 28 + pi (choice D, correct_index 3).
Run: python3 verify.py
"""
import json
import math
import os
import subprocess

PI = math.pi
CHOICES = {"A": 28 - PI, "B": 24 + PI, "C": 32 - PI, "D": 28 + PI, "E": 32 + PI}


def dist_to_seg(px, py, ax, ay, bx, by):
    dx, dy = bx - ax, by - ay
    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - (ax + t * dx), py - (ay + t * dy))


def swept_area(side, r, n):
    """Grid (midpoint) estimate of the area within r of the centre's path.
    The centre must stay r from the wall it touches, so it runs along the boundary of [r, side-r]^2."""
    lo, hi = r, side - r
    segs = [(lo, lo, hi, lo), (hi, lo, hi, hi), (hi, hi, lo, hi), (lo, hi, lo, lo)]
    h = side / n
    hit = 0
    for i in range(n):
        x = (i + 0.5) * h
        for j in range(n):
            y = (j + 0.5) * h
            if min(dist_to_seg(x, y, *s) for s in segs) <= r:
                hit += 1
    return hit * h * h


def exact(side, r):
    hole = (side - 4 * r) ** 2          # middle square never reached (needs side > 4r)
    corner_gap = r * r - PI * r * r / 4  # r-by-r corner square minus a quarter circle
    return side * side - hole - 4 * corner_gap


def check(name, got, want, tol=1e-9):
    ok = abs(got - want) <= tol
    print(f"{'ok ' if ok else 'BAD'} {name}: {got:.6f} (want {want:.6f})")
    assert ok, name


# --- the bank question ---------------------------------------------------------------
q = json.loads(subprocess.run(
    ["python3", "../../../../.claude/skills/math-explainer/scripts/pick_question.py", "--show",
     "amc_practice_amc8_mock_test_template:c2-538"], capture_output=True, text=True,
    cwd=os.path.dirname(os.path.abspath(__file__))).stdout)
assert q["correct_index"] == 3, q["correct_index"]
print("bank correct_index = 3 -> choice D =", q["choices"][3])

# brute force: grid estimate (error ~ perimeter * h, so 0.02 is generous at n=1200)
est = swept_area(6, 1, 1200)
check("grid estimate of swept area (6x6, r=1)", est, 28 + PI, tol=0.02)
nearest = min(CHOICES, key=lambda k: abs(CHOICES[k] - est))
assert nearest == "D", nearest
print("nearest choice to the grid estimate:", nearest)

# --- solution 1: whole square minus what it misses -----------------------------------
check("centre path side 6-1-1", 6 - 1 - 1, 4)
check("disc reaches 2 from the wall: hole side 6-2-2", 6 - 2 - 2, 2)
check("hole area 2*2", 2 * 2, 4)
check("quarter circle radius 1 = pi/4", PI * 1 * 1 / 4, PI / 4)
check("one corner gap 1 - pi/4", 1 - PI / 4, 1 - PI / 4)
check("four corner gaps 4 - pi", 4 * (1 - PI / 4), 4 - PI)
check("whole square 6*6", 6 * 6, 36)
check("36 - 4", 36 - 4, 32)
check("32 - (4 - pi) = 28 + pi", 32 - (4 - PI), 28 + PI)
check("exact formula", exact(6, 1), 28 + PI)
# corner gap really is 1 - pi/4: grid inside the corner unit square [0,1]^2
n, h, miss = 1000, 1 / 1000, 0
for i in range(n):
    for j in range(n):
        x, y = (i + .5) * h, (j + .5) * h
        if math.hypot(x - 1, y - 1) > 1:   # nearest centre position to a corner-square point is (1,1)
            miss += 1
check("grid corner gap", miss * h * h, 1 - PI / 4, tol=2e-3)

# --- solution 2: rounded outer shape minus hole --------------------------------------
centre_sq = 4 * 4
strips = 4 * (4 * 1)
quarters = 4 * (PI / 4)
check("centre square 4x4", centre_sq, 16)
check("four strips 4 by 1", strips, 16)
check("four quarter circles = pi", quarters, PI)
outer = centre_sq + strips + quarters
check("outer shape 32 + pi", outer, 32 + PI)
check("outer = 36 - corner gaps", 36 - (4 - PI), 32 + PI)
check("outer - hole = 28 + pi", outer - 4, 28 + PI)

# --- traps (each story must land on its choice) --------------------------------------
check("E: forgot the hole: 36 - (4 - pi)", 36 - (4 - PI), CHOICES["E"])
check("C: corner gap taken as quarter circle: 36 - 4 - 4*(pi/4)", 36 - 4 - 4 * (PI / 4), CHOICES["C"])
check("A: dropped brackets: 32 - 4 - pi", 32 - 4 - PI, CHOICES["A"])
check("B: hole taken away twice: 36 - 4 - 4 - (4 - pi)", 36 - 4 - 4 - (4 - PI), CHOICES["B"])
assert len(set(round(v, 9) for v in CHOICES.values())) == 5

# --- variant: radius 2 in a 10 by 10 square -----------------------------------------
check("variant diameter 2*2", 2 * 2, 4)
check("variant hole side 10-4-4", 10 - 4 - 4, 2)
check("variant hole area", 2 * 2, 4)
check("variant circle radius 2 = 4 pi", PI * 2 * 2, 4 * PI)
check("variant quarter = pi", PI * 2 * 2 / 4, PI)
check("variant corner gap 2*2 - pi", 2 * 2 - PI, 4 - PI)
check("variant four gaps 16 - 4 pi", 4 * (4 - PI), 16 - 4 * PI)
check("variant 10*10", 10 * 10, 100)
check("variant 100 - 4 - (16 - 4 pi) = 80 + 4 pi", 100 - 4 - (16 - 4 * PI), 80 + 4 * PI)
check("variant exact formula", exact(10, 2), 80 + 4 * PI)
check("variant grid estimate", swept_area(10, 2, 1000), 80 + 4 * PI, tol=0.05)
# variant solution-2 cross-check: centre square 6x6 + strips 6 by 2 + full circle r=2, minus hole
check("variant outline 36 + 48 + 4pi - 4", 6 * 6 + 4 * (6 * 2) + 4 * PI - 4, 80 + 4 * PI)

# five untouched patches (hook): middle hole + 4 corner gaps, all with positive area
assert (6 - 4) ** 2 > 0 and 1 - PI / 4 > 0
print("hook: 1 hole + 4 corner gaps = 5 untouched patches")
print("all checks passed")
