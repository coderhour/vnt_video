"""Checks for 2026-12-24-one-lake-two-maps (amc_practice_amc8_mixed_template:c1-967).
Map A 1:40000; road 9 cm on A, 6 cm on B; lake 25 cm^2 on B; real area in km^2?"""
import json
from fractions import Fraction as F
q = None
def walk(o):
    global q
    if isinstance(o, dict):
        if o.get("id") == "c1-967": q = o
        for v in o.values(): walk(v)
    elif isinstance(o, list):
        for v in o: walk(v)
walk(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json")))
CH = [4, 6, 9, 10, 15]
assert [f"\\({c}\\)" for c in CH] == q["choices"]
def solve(scaleA, roadA, roadB, area):            # exact, in cm then km^2
    scaleB = F(scaleA * roadA, roadB)
    return scaleB, area * scaleB**2 / F(100000) ** 2
sB, ans = solve(40000, 9, 6, 25)
assert sB == 60000 and ans == 9 and CH.index(9) == 2 == q["correct_index"]
# any shape: an L-shaped 25 cm^2 lake, scaled corner by corner, shoelace area
def shoe(p): return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / F(2)
Lsh = [(0, 0), (8, 0), (8, 2), (3, 2), (3, 5), (0, 5)]
assert shoe(Lsh) == 25 and shoe([(x * F(3, 5), y * F(3, 5)) for x, y in Lsh]) == 9
# solution 1, in meters
assert F(40000, 100) == 400 and 9 * 400 == 3600 and F(3600, 6) == 600 and 600 * 600 == 360000
assert F(36_000_000, 1000 * 1000) == 36 and F(36, 4) == 9 and F(25, 100) == F(1, 4)
assert 100 * 360000 == 36_000_000 and F(36_000_000, 4) == 25 * 360000 and F(36_000_000, 4) / (1000 * 1000) == 9
# solution 2
assert 5 * 5 == 25 and F(5, 6) * 3600 == 3000 and 3 * 3 == 9
# traps
assert F(5 * 400, 1000) == 2 and 2 * 2 == CH[0]                 # A: map A's scale
assert F(5 * 600, 1000) == 3 and 2 * 3 == CH[1]                 # B: one scale each way
assert F(400, 1000) == F(2, 5) and F(2, 5) * 25 == CH[3]        # D: map A's length scale once
assert F(600, 1000) == F(3, 5) and F(3, 5) * 25 == CH[4]        # E: map B's length scale once
# variant
vB, v = solve(50000, 8, 20, 75)
assert v == 3 and vB == 20000 and 50000 // 100 == 500 and 8 * 500 == 4000 and 4000 // 20 == 200
assert 5 * 200 == 1000 and 5 * 5 == 25 and 75 // 25 == 3
# figure before the pause (brief): roads drawn 9:6; the lake is drawn with a drawn area of 14 road-centimeters squared,
# so measuring it with the road as a ruler does NOT land nearest the answer
fake = 14 * F(3, 5) ** 2
assert min(CH, key=lambda c: abs(c - fake)) != 9

lines = [l for s in json.load(open(__file__.replace("verify.py", "narration.json")))["scenes"] for l in s["lines"]]
r = lines.index("Nine square kilometers, choice C!")
assert not any("nine square kilo" in l.lower() or "nine million" in l.lower() for l in lines[:r])
print("OK: 9 km^2 (choice C); variant 3 km^2")
