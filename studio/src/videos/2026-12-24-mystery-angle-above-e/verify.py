"""Verify 2026-12-24-mystery-angle-above-e (amc_practice_amc8_mixed_template:c1-618): answer 150, variant 30"""
import json, math
from fractions import Fraction as F
B = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json"
Q = next(q for q in json.load(open(B))["questions"] if q["id"] == "c1-618")
near = lambda a, b: abs(a - b) < 1e-9
nums = lambda q: [int(c.strip("\\()")) for c in q["choices"]]
C = nums(Q); assert C == [105, 120, 135, 150, 165] and Q["correct_index"] == 3
A, B_, C_, D = (0, 0), (1, 0), (1, 1), (0, 1)

def ang(p, v, q):
    a = math.degrees(math.atan2(p[1] - v[1], p[0] - v[0]) - math.atan2(q[1] - v[1], q[0] - v[0])) % 360
    return min(a, 360 - a)

E = (.5, math.sqrt(3) / 2); assert near(math.dist(A, E), 1) and near(math.dist(B_, E), 1)
x = ang(D, E, C_); assert abs(x - C[3]) < 1e-6 and 0 < E[1] < 1
eq = lambda a, b: abs(a - b) < 1e-6
# solution 1
assert eq(ang(E, B_, C_), 90 - 60) and eq(ang(B_, E, C_), 75) and eq(ang(B_, C_, E), 75) and 2 * 90 - 30 == 2 * (90 - 15) and 90 - 15 == 75
assert eq(ang(A, E, D), 75) and 60 + 75 + 75 == 210 and 360 - 210 == 150
# solution 2
assert eq(ang(D, C_, E), 90 - 75) and eq(ang(C_, D, E), 15) and 180 - 15 - 15 == 150
# traps
assert 360 - 60 - 75 - 90 == C[2] and 360 - 60 - 90 - 90 == C[1] and 180 - 75 == C[0] and 180 - 15 == C[4]
assert eq(ang(D, E, B_), 135)                         # D, E, B is bent, not straight
assert eq(ang(A, E, D), 75) and eq(ang(B_, E, C_), 75) and 75 < 90   # the angles on each side of x
# variant: E below AB
E2 = (.5, -math.sqrt(3) / 2)
assert eq(ang(E2, B_, C_), 90 + 60) and eq(ang(B_, E2, C_), 15) and eq(ang(A, E2, D), 15) and 150 + 15 + 15 == 180
assert eq(ang(A, E2, B_), 60) and eq(ang(D, E2, C_), 60 - 15 - 15) and eq(ang(D, E2, C_), 30)
# off-scale figures before the pauses: square 500 px, E 400 px above AB; variant square 380 px, E 220 px below AB
m = ang(D, (.5, 400 / 500), C_); assert min(C, key=lambda c: abs(c - m)) == 135 and abs(m - 136.4) < .1
mv = ang(D, (.5, -220 / 380), C_); assert mv - 30 > 4
# composition constants (Composition.tsx FQ, FVO): the off-scale figures keep the same ratios
assert min(C, key=lambda c: abs(c - ang(D, (.5, 400 / 500), C_))) == 135 and 191 / 330 - 220 / 380 < 1e-3
# reviewer: resized variant figure (315 px, E 182.3 px below AB) and the thumb (450 px, E 345 px above AB)
assert abs(182.3 / 315 - 220 / 380) < 1e-3 and abs(272.8 / 315 - math.sqrt(3) / 2) < 1e-3
assert min(C, key=lambda c: abs(c - ang(D, (.5, 345 / 450), C_))) != 150
print("all checks pass: 150; variant 30; protractor", round(m, 1), round(mv, 1))
