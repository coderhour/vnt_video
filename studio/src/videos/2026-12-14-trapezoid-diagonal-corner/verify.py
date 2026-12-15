"""Verify c1-365 (isosceles trapezoid, diagonal AC perpendicular to leg BC) and every spoken number."""
import json, math, subprocess
from fractions import Fraction as F

CHOICES = [96, 150, 192, 240, 300]
CORRECT_INDEX = 2


def solve_numeric(base, leg):
    """Brute force: slide the top corner C along the leg circle around B and find where angle ACB is 90 degrees."""
    best = None
    N = 200000
    for i in range(1, N):
        th = math.pi * i / N           # angle of BC above AB, measured at B
        cx, cy = base - leg * math.cos(th), leg * math.sin(th)
        dot = (0 - cx) * (base - cx) + (0 - cy) * (0 - cy)
        if best is None or abs(dot) < best[0]:
            best = (abs(dot), cx, cy)
    _, cx, cy = best
    off = base - cx
    top = base - 2 * off
    assert top > 0
    return cy, off, top, (top + base) / 2 * cy


def solve_exact(base, leg):
    ac2 = base ** 2 - leg ** 2
    ac = math.isqrt(ac2); assert ac * ac == ac2
    h = F(leg * ac, base)          # two areas of triangle ABC
    off = F(leg ** 2, base)        # EB
    assert off ** 2 + h ** 2 == leg ** 2
    top = base - 2 * off
    area = (top + base) / 2 * h
    return ac, h, off, top, area


# ---- main question ----
ac, h, off, top, area = solve_exact(25, 15)
assert (ac, h, off, top, area) == (20, 12, 9, 7, 192)
hn, offn, topn, arean = solve_numeric(25, 15)
assert abs(hn - 12) < 1e-3 and abs(offn - 9) < 1e-3 and abs(topn - 7) < 1e-3 and abs(arean - 192) < 0.05
assert CHOICES[CORRECT_INDEX] == 192

# bank cross-check
bank = subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
                       "amc_practice_amc8_geometry_template:c1-365"], capture_output=True, text=True).stdout
q = json.loads(bank[bank.index("{"):])
assert q["correct_index"] == CORRECT_INDEX and q["choices"][CORRECT_INDEX] == "\\(192\\)"

# ---- spoken numbers, solution 1 ----
assert 15 ** 2 == 225 and 25 ** 2 == 625 and 625 - 225 == 400 and math.isqrt(400) == 20
assert 15 * 20 / 2 == 150 and 25 * 12 / 2 == 150 and 25 * 12 == 300 and 300 / 25 == 12
assert 15 ** 2 - 12 ** 2 == 81 and 12 ** 2 == 144 and 225 - 144 == 81 and math.isqrt(81) == 9
assert 25 - 9 - 9 == 7
assert 7 + 25 == 32 and 32 / 2 == 16 and 16 * 12 == 192

# ---- solution 2: 3-4-5 copies, two triangles ----
assert (15, 20, 25) == (3 * 5, 4 * 5, 5 * 5)
assert (9, 12, 15) == (3 * 3, 4 * 3, 5 * 3)
# small triangle CEB similar to ABC: EB/BC = BC/AB, CE/BC = AC/AB
assert F(9, 15) == F(15, 25) and F(12, 15) == F(20, 25)
assert 7 * 12 / 2 == 42 and 150 + 42 == 192

# ---- traps AS SPOKEN ----
assert (25 + 15) / 2 == 20 and 20 * 12 == 240            # D: average base with slanted side
assert 25 * 12 == 300                                     # E: long base times height, no averaging
assert 15 * 20 / 2 == 150                                 # B: stop at triangle ABC
assert 16 * 12 / 2 == 96                                  # A: halve one extra time (triangle formula)
assert set([240, 300, 150, 96, 192]) == set(CHOICES)

# ---- variant: AB = 50, legs 30 ----
vac, vh, voff, vtop, varea = solve_exact(50, 30)
assert (vac, vh, voff, vtop, varea) == (40, 24, 18, 14, 768)
hn, offn, topn, arean = solve_numeric(50, 30)
assert abs(arean - 768) < 0.2
assert (30, 40, 50) == (3 * 10, 4 * 10, 5 * 10) and (18, 24, 30) == (3 * 6, 4 * 6, 5 * 6)
assert 50 - 18 - 18 == 14 and 14 + 50 == 64 and 64 / 2 == 32 and 32 * 24 == 768

# ---- off-scale pre-pause figure (units): A(0,0) B(25,0) C(19,12) D(6,12) ----
A, B, C, D = (0, 0), (25, 0), (19, 12), (6, 12)
dist = lambda p, q: math.hypot(p[0] - q[0], p[1] - q[1])
assert abs(dist(A, D) - dist(B, C)) < 1e-9                # still isosceles
drawn_area = (dist(D, C) + dist(A, B)) / 2 * 12          # 228 in drawn units
nearest = lambda x: min(CHOICES, key=lambda c: abs(c - x))
# ruler 1: AB labelled 25 -> 1 unit = 1
m1 = drawn_area
# ruler 2: slanted side labelled 15
s = 15 / dist(B, C)
m2 = drawn_area * s * s
# ruler 3: mixed (AB ruler for bases, leg ruler for height)
m3 = (dist(D, C) + 25) / 2 * 12 * s
for m in (m1, m2, m3):
    assert nearest(m) != 192 and abs(m - 192) > 25, m
ang = math.degrees(math.acos(((A[0]-C[0])*(B[0]-C[0]) + (A[1]-C[1])*(B[1]-C[1])) / (dist(A, C) * dist(B, C))))
assert 80 < ang < 86                                      # not an accidental true right angle at C
# drawing: top DC 13 (true 7), corner offset 6 (true 9)
print(f"off-scale measures: {m1:.0f} {m2:.0f} {m3:.0f} -> nearest {nearest(m1)} {nearest(m2)} {nearest(m3)}; angle C {ang:.1f}")

# variant drawing uses the same off-scale proportions, labels 50 / 30: measured x4 = 912 / ~1140
vm1 = drawn_area * 4; vm2 = m2 * 4
assert abs(vm1 - 768) > 100 and abs(vm2 - 768) > 100
print("all checks pass: answer 192 (choice C), variant 768")
