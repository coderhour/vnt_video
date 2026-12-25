"""Verify 2026-12-24-triangle-minus-its-circle (amc_practice_amc8_mock_test_template:c2-536): answer 210 - 36 pi (B), variant 600 - 100 pi"""
import json, math
from fractions import Fraction as F
B = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json"
Q = next(q for q in json.load(open(B))["questions"] if q["id"] == "c2-536")
near = lambda a, b: abs(a - b) < 1e-9
nums = lambda q: [int(c.strip("\\()")) for c in q["choices"]]
import re
C = [tuple(map(int, re.findall(r"\d+", c))) for c in Q["choices"]]
assert C == [(210, 49), (210, 36), (210, 25), (210, 16), (420, 36)] and Q["correct_index"] == 1

def incircle(a, b):
    """Bisection, no formula: the r whose centre (r, r) is exactly r from the long side."""
    c = math.hypot(a, b); lo, hi = 0.0, min(a, b) / 2
    for _ in range(100):
        r = (lo + hi) / 2
        lo, hi = (r, hi) if (a * b - b * r - a * r) / c > r else (lo, r)
    return lo, c

r, c = incircle(21, 20)
assert near(r, 6) and near(c, 29) and (F(20 * 21, 2), round(r) ** 2) == C[1]
# solution 1
assert 20 * 21 == 420 and 420 // 2 == 210 and 20 ** 2 == 400 and 21 ** 2 == 441 and 400 + 441 == 841 == 29 ** 2
assert 20 + 21 + 29 == 70 and 70 // 2 == 35 and 35 * 6 == 210 and 6 * 6 == 36
# solution 2
assert 20 + 21 == 41 and 41 - 29 == 12 == 2 * 6 and (20 - 6) + (21 - 6) == 29
# traps: E = whole rectangle; A, C, D: the radius each needs, tested with the slices
assert C[4] == (20 * 21, 36) and C[4][0] == 2 * 210
got = {math.isqrt(k): 35 * math.isqrt(k) for a, k in C[:4]}
assert got == {7: 245, 6: 210, 5: 175, 4: 140} and got[7] > 210 > got[5]
assert [x for x in range(1, 100) if 35 * x == 210] == [6]
# variant 30, 40
r2, c2 = incircle(40, 30)
assert near(r2, 10) and near(c2, 50) and F(30 * 40, 2) == 600 and 30 ** 2 + 40 ** 2 == 2500 == 50 ** 2
assert 30 + 40 == 70 and 70 - 50 == 20 == 2 * 10 and 10 * 10 == 100 and F(30 + 40 + 50, 2) * 10 == 600
# off-scale figures before the pauses: measured radius against either labelled leg
R = [round(math.sqrt(k)) for _, k in C[:4]]
rr = incircle(900, 540)[0]; m = [rr * 21 / 900, rr * 20 / 540]
assert abs(rr - 195.2) < .1 and all(min(R, key=lambda x: abs(x * x - v * v)) != 6 for v in m), m
rr = incircle(900, 450)[0]; mv = [rr * 40 / 900, rr * 30 / 450]
assert abs(rr - 171.9) < .1 and all(abs(v - 10) > 1 for v in mv), mv
print("all checks pass: 210 - 36pi (B); variant 600 - 100pi; rulers", m, mv)
