"""Brute-force check: roots of 65 and 63. Every number the narration states is derived here."""

import json, re
BANKS = "/home/brad/code/vnt/priv/quiz_banks/"
def bank(name, qid):
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == qid and "prompt" in o: yield o
            for v in o.values(): yield from walk(v)
        elif isinstance(o, list):
            for v in o: yield from walk(v)
    return next(walk(json.load(open(BANKS + name + ".json"))))
strip = lambda c: re.sub(r"\\[()]|\^\\circ", "", c)

from fractions import Fraction as F
from math import sqrt
q = bank("amc_practice_amc8_arithmetic_template", "c1-676")
ch = [float(strip(c)) for c in q["choices"]]
near = lambda v: min(range(5), key=lambda i: abs(ch[i] - v))
gap = sqrt(65) - sqrt(63)
assert ch == [0.0625, 0.125, 0.25, 0.5, 1.414] and near(gap) == q["correct_index"] == 1
# Solution 1: the L-shaped border = two strips, a*d + b*d = a^2 - b^2
a, b = sqrt(65), sqrt(63); d = a - b
assert abs(a*d + b*d - (65 - 63)) < 1e-12 and b < 8 < a and 8*8 == 64
assert F(65 - 63, 16) == F(1, 8) and float(F(1, 8)) == ch[1]
# "each root is within one tenth of eight", and that cannot change the choice
assert F(79, 10)**2 < 63 and F(81, 10)**2 > 65
for s in (15.8, 16.2): assert near(2 / s) == 1
# Solution 2: about 1/16 each way from 64
up, down = a - 8, 8 - b
assert abs(up - 1/16) < 0.0005 and abs(down - 1/16) < 0.0005 and F(1, 16)*2 == F(1, 8)
# traps
assert ch[0] == 1/16 and abs(ch[0] - gap/2) < 0.001            # A: 1 on top; about half the gap
assert ch[2] == (65 - 63)/8                                     # C: only one root below
assert abs(ch[4] - sqrt(65 - 63)) < 0.001                       # E: root of the difference
assert sqrt(25 - 9) == 4 and sqrt(25) - sqrt(9) == 5 - 3 == 2
assert F(79, 10) + F(1, 2) == F(84, 10) and F(84, 10)**2 > 70 > 65   # D: a half is too big
assert gap < F(1, 2) and F(84, 10)**2 > 65                       # so the gap is under a half
# variant: root 103 - root 97, to one decimal place
v = sqrt(103) - sqrt(97)
assert 103 - 97 == 6 and abs(sqrt(103) + sqrt(97) - 20) < 0.01 and F(6, 20) == F(3, 10) and round(v, 1) == 0.3
# off-scale drawing in brief.md: big side 560, small side 470; gap/side must not sit nearest the answer
drawn = (560 - 470)/560 * 8
assert near(drawn) != 1
print("OK", gap, v, "drawn gap would read", drawn)
