"""Verify amc_practice_amc8_mixed_template:c1-745: triangle 10, 17, 21. Answer 84 (B). Variant 25, 29, 36 -> 360."""
import json
from fractions import Fraction as F
from itertools import combinations, permutations

def find(o, i):
    if isinstance(o, dict):
        if o.get("id") == i: return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v, i)
            if r: return r
def bank(b, i, choices, idx):
    q = find(json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_{b}_template.json")), i)
    assert q["correct_index"] == idx and [int(c.strip("\\()")) for c in q["choices"]] == choices

from math import hypot
CH, IDX = [42, 84, 85, 105, 168], 1
bank('mixed', 'c1-745', CH, IDX)
def area2(a, b, c): return F((a+b+c)*(-a+b+c)*(a-b+c)*(a+b-c), 16)     # Heron, area squared
assert area2(10, 17, 21) == 84**2 and CH[IDX] == 84
def split(a, b, c):                                     # c = base; short piece x, height squared
    x = F(a*a - b*b + c*c, 2*c); return x, a*a - x*x
assert split(10, 17, 21) == (6, 8**2) and 21-6 == 15 and 0 < 6 < 21
assert 6**2+8**2 == 10**2 and 8**2+15**2 == 17**2 and [k*2 for k in (3, 4, 5)] == [6, 8, 10]
assert 21*8 == 168 and 168//2 == 84
# solution 2
assert 10**2 == 100 and 17**2 == 289 and 289-100 == 189 and 189//21 == 9 and 21*9 == 189 and (21-9)//2 == 6
for x in range(-9, 30): assert (21-x)**2 - x*x == (21-2*x)*21
assert 100-6**2 == 64 == 8**2
# traps
assert CH[4] == 21*8 and 2*CH[0] == 84 and CH[3]*2 == 21*10 and 8 < 10 and CH[2]*2 == 10*17
assert 10**2+17**2 == 389 and 21**2 == 441                             # no right angle
# variant
assert area2(25, 29, 36) == 360**2 and split(25, 29, 36) == (15, 20**2) and 36-15 == 21
assert 15**2+20**2 == 25**2 and 20**2+21**2 == 29**2 and (400, 441, 841) == (20**2, 21**2, 29**2)
assert 36*20 == 720 and 720//2 == 360
# off-scale figures: units (apex x, height) on the base; every labelled side used as a ruler, and the mean ruler
def readings(x, h, a, b, c):
    A = c*h/2; k = [a/hypot(x, h), b/hypot(c-x, h), 1]; k += [(a+b+c)/(hypot(x, h)+hypot(c-x, h)+c)]
    return [A*s*s for s in k]
R = readings(5.4, 5, 10, 17, 21)
assert all(min(CH, key=lambda v: abs(v-r)) != 84 for r in R), R
assert all(abs(r-360) > 40 for r in readings(12, 14, 25, 29, 36))
print('answer 84 (B) | variant 360 | ok', [round(r) for r in R], [round(r) for r in readings(12, 14, 25, 29, 36)])
