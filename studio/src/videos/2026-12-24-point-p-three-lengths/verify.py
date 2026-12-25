"""Verify amc_practice_amc8_mock_test_template:c2-491: P inside rectangle ABCD, PA=2, PB=6, PC=9, find PD.
Gaps from P: x to the left side, y to the right side, h above the bottom, k below the top (A bottom-left, B bottom-right, C top-right, D top-left)."""
import json, random
from math import hypot, isclose, sqrt

d = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json"))
q = next(x for x in (d if isinstance(d, list) else d["questions"]) if x["id"] == "c2-491")
CH = [int(c.strip("\\()")) for c in q["choices"]]
assert CH == [5, 6, 7, 9, 13]

# Brute force over every kind of rectangle with PA = 2, PB = 6, PC = 9: PD never changes
random.seed(1)
for _ in range(20000):
    h = random.uniform(1e-3, 2 - 1e-3); x = sqrt(4 - h*h); y = sqrt(36 - h*h); k = sqrt(81 - y*y)
    assert isclose(hypot(x, h), 2) and isclose(hypot(y, h), 6) and isclose(hypot(y, k), 9)
    assert isclose(hypot(x, k), 7)
assert CH[q["correct_index"]] == 7 and q["correct_index"] == 2
# Bank figure (after the pause): to scale
u = hypot(36.8, 36.8) / 2
assert all(abs(v / u - w) < .02 for v, w in ((hypot(151.6, 36.8), 6), (hypot(151.6, 178.2), 9), (hypot(36.8, 178.2), 7)))
print("true figure: x %.2f y %.2f h %.2f k %.2f" % (36.8/u, 151.6/u, 36.8/u, 178.2/u))
# Solution 1
assert (2**2, 9**2, 4 + 81, 6**2, 85 - 36, 7 * 7) == (4, 81, 85, 36, 49, 49)
# Solution 2
assert 36 - 4 == 32 and 81 - 32 == 49 and 81 - 49 == 32
# Traps
assert CH[1] == 6 and CH[3] == 9 and 36 + 81 == 117 > 85 and 36 + 36 == 72 < 85
assert 2 + 9 - 6 == 5 == CH[0] and 6 + 9 - 2 == 13 == CH[4] and 36 + 49 == 85
# Variant: PA = 3, PB = 7, PD = 9, find PC
x, h = 2.4, 1.8; y, k = sqrt(49 - h*h), sqrt(81 - x*x)
assert isclose(hypot(x, h), 3) and isclose(hypot(y, k), 11) and 49 + 81 == 130 and 130 - 9 == 121 == 11**2
print("variant figure: x 2.4 y %.2f h 1.8 k %.2f" % (y, k))
# Off-scale figure before both pauses: no labelled length used as a ruler gives the answer
x, y, h, k = 3.2, 4.4, 1.6, 7.0
a, b, c, e = hypot(x, h), hypot(y, h), hypot(y, k), hypot(x, k)
R = [e * w / v for v, w in ((a, 2), (b, 6), (c, 9))]; print("PD by ruler", [round(r, 1) for r in R])
assert all(min(CH, key=lambda t: abs(t - r)) != 7 for r in R)
R = [c * w / v for v, w in ((a, 3), (b, 7), (e, 9))]; print("variant PC by ruler", [round(r, 1) for r in R])
assert all(abs(r - 11) > 1 for r in R)
# Rules as spoken, for any rectangle and any inside point: opposite corners balance; the two gaps are both y^2 - x^2
for _ in range(2000):
    x, y, h, k = (random.uniform(.1, 20) for _ in range(4))
    a, b, c, e = (hypot(*t) ** 2 for t in ((x, h), (y, h), (y, k), (x, k)))
    assert isclose(a + c, b + e) and isclose(b - a, y*y - x*x, abs_tol=1e-9) and isclose(c - e, y*y - x*x, abs_tol=1e-9)
print("ok: 7 (C), variant 11")
