"""Checks for 2026-12-24-circle-through-square-8 (amc_practice_amc8_mixed_template:c1-825). Run: python3 verify.py"""
import json
from math import *
BANK, QID = "amc_practice_amc8_mixed_template", "c1-825"
d = json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/{BANK}.json"))
def find(o):
    if isinstance(o, dict):
        if o.get("id") == QID and "prompt" in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            r = find(x)
            if r: return r
q = find(d)
CH = [16, 20, 25, 32, 64]                   # times pi
assert q["choices"] == [f"\\({c}\\pi\\)" for c in CH] and q["correct_index"] == 2
from fractions import Fraction as F
def radius(w, h):                            # circle through (0,0), (w,0), touching y = h: r^2 = (w/2)^2 + (h-r)^2
    return (F(w, 2)**2 + F(h)**2) / (2 * h)
def search(w, h):                            # independent: bisect the centre height k until dist to A == dist to the top side
    lo, hi = -10.0 * h, float(h)
    for _ in range(200):
        k = (lo + hi) / 2
        lo, hi = (k, hi) if hypot(w / 2, k) < h - k else (lo, k)
    return h - lo
r = radius(8, 8)
assert r == 5 and isclose(search(8, 8), 5) and r*r == 25 == CH[q["correct_index"]]
# solution 1
assert all((8 - t)**2 == 64 - 16*t + t*t for t in range(-9, 20)) and 4**2 == 16 and 16 + 64 == 80 == 16 * 5
assert 8 - 5 == 3 and 3**2 + 4**2 == 5**2
assert 4**2 + (6 - 3)**2 == 5**2 and 3 - 5 == -2   # true figure: crosses the sides again at height 6, lowest point y = -2
# solution 2: distance from centre (4, 8-r) to A must equal r
assert sqrt(16) == 4 and 8 - 4 == 4 and 5.5 < hypot(4, 4) < 6
assert sqrt(25) == 5 and hypot(4, 3) == 5
for c in CH: assert isclose(hypot(4, 8 - sqrt(c)), sqrt(c)) == (c == 25)
# traps
assert 8 // 2 == 4                           # A: half the side
assert 8 - 8 == 0 and hypot(4, 0) == 4       # E: centre on AB, only 4 from A
assert hypot(4, 4)**2 - 32 < 1e-9 and hypot(4, 4) > 4   # D: centre of the square, through all 4 corners, above CD
assert isclose(hypot(4, 2)**2, 20) and 2 + sqrt(20) < 8 # B: centre 2 above AB, top at 6.47, short of CD
# variant: AB = 12, AD = 18
assert radius(12, 18) == 10 and isclose(search(12, 18), 10)
assert 6*6 == 36 and 18**2 == 324 and 36 + 324 == 360 == 36 * 10 and 18 - 10 == 8 and 6**2 + 8**2 == 10**2
# OFF-scale figure before the pause: "square" drawn 12 wide : 10 tall, circle truly through A, B and tangent to CD.
# Reading either side as "8" must not give an area nearest 25 pi.
w, h = 12, 10
rd = radius(w, h)
for ruler in (w, h):
    m = float(rd) * 8 / ruler
    assert min(CH, key=lambda c: abs(sqrt(c) - m)) != 25 and min(CH, key=lambda c: abs(c - m*m)) != 25, m
assert rd == F(34, 5)                        # centre (6, 3.2), crosses the two sides again at height 6.4
assert h - rd == F(16, 5)
# variant figure before its pause: 12 wide : 14 tall, neither ruler reads 10
rv = radius(12, 14)
assert rv == F(58, 7) and all(abs(float(rv) * n / k - 10) > .5 for n, k in ((12, 12), (18, 14)))
print("OK: 25 pi (C), variant 100 pi")
