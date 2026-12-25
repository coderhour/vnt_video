"""Verify amc_practice_amc8_geometry_template:c1-346: two strips of width 6 cross, overlap = rhombus of side 10; area."""

import json, os
_1 = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_10 = "- - twenty thirty forty fifty sixty seventy eighty ninety".split()
def say(n):
    n = int(n)
    if n < 20: return _1[n]
    if n < 100: return _10[n // 10] + ("-" + _1[n % 10] if n % 10 else "")
    return _1[n // 100] + " hundred" + (" " + say(n % 100) if n % 100 else "")
SC = {s["id"]: " ".join(s["lines"]) for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"]}
def spoken(scene, phrase):  # the narration really says this derived phrase
    assert phrase.lower() in SC[scene].lower(), (scene, phrase)
BEFORE = " ".join(SC[k] for k in ("intro", "asked", "try1")).lower()

from math import isclose, hypot, sqrt
CH, IDX = [36, 48, 50, 60, 100], 3
shoe = lambda P: abs(sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P)))) / 2
def rhomb(side, h):  # flat strip 0 <= y <= h; slanted strip edges through (0,0) and (side,0)
    o = sqrt(side * side - h * h); return [(0, 0), (side, 0), (side + o, h), (o, h)], o
P, o = rhomb(10, 6)
assert isclose(o, 8) and all(isclose(hypot(P[i][0] - P[(i + 1) % 4][0], P[i][1] - P[(i + 1) % 4][1]), 10) for i in range(4))
assert isclose(abs(P[3][0] * P[1][1] - P[3][1] * P[1][0]) / 10, 6)  # slanted strip is 6 wide too (distance from (10,0) to line through 0 and (8,6))
# independent area: slice the intersection of the two strips by whole numbers (midpoint rule, exact for lines)
N = 6000; area = 0
for k in range(N):
    y = 6 * (k + .5) / N
    lo, hi = y * 8 / 6, y * 8 / 6 + 60 / 6  # slanted strip: |6x - 8y| / 10 between 0 and 6  ->  0 <= 6x - 8y <= 60
    area += (hi - lo) * 6 / N
assert isclose(area, 60) and isclose(shoe(P), 60) and CH[IDX] == 60 == 10 * 6
# solution 1: cut (0,0),(8,0),(8,6), slide right by 10 -> rectangle x 8..18, y 0..6
assert 0 < o < 10 and [(x + 10, y) for x, y in [(0, 0), (8, 0), (8, 6)]] == [(10, 0), (18, 0), (18, 6)] and 18 - 8 == 10
# solution 2
assert 10**2 - 6**2 == 64 == 8**2 and 10 + 8 == 18 and 18 * 6 == 108 and 2 * (8 * 6 / 2) == 48 and 108 - 48 == 60
# traps
assert 6 * 6 == CH[0] and 8 * 6 == CH[1] and 10 * 10 / 2 == CH[2] and 10 * 10 == CH[4]
d1, d2 = hypot(18, 6), hypot(2, 6)
assert isclose(d1 * d2 / 2, 60) and not isclose(d1, 10) and not isclose(d2, 10)
assert shoe([(0, 0), (6, 0), (6, 6), (0, 6)]) == 36  # right-angle crossing
# off-scale figure before the reveal: side 10 units, drawn height 8.2; neither label as a ruler lands nearest 60
h = 8.2; near = lambda a: min(CH, key=lambda c: abs(c - a))
Q, oo = rhomb(10, h); assert 5.7 < oo < 5.75
assert near(10 * h) == 100 and near(6 * (10 * 6 / h)) == 48
# variant
assert 15 * 12 == 180 and [w for w in range(1, 15) if 15 * w == 180] == [12] and 10 * 12 == 120 and 5 * 12 == 60
vq, vo = rhomb(15, 12); assert isclose(vo, 9) and isclose(shoe(vq), 180)
assert round(9.5) != 12 and 11.6 < rhomb(15, 9.5)[1] < 11.62  # variant drawn height 9.5
spoken("question", ", ".join(map(say, CH[:4])) + ", or one hundred")
spoken("sol1-slide", say(CH[IDX]) + " square units"); spoken("sol2", say(108) + " minus " + say(48)); spoken("sol2", say(18) + " wide"); spoken("variant-answer", say(12) + " units")
assert "sixty" not in BEFORE + SC["sol1-height"].lower() and "twelve" not in (SC["variant"] + SC["try2"]).lower()
print("area", area, "| variant 12 | OK")
