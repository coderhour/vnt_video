"""Verify mixed c1-440: whole numbers 1..1000 that are multiples of 3 or 7 but not of 5."""
import json
from math import lcm
def find(o, i):
    if isinstance(o, dict):
        if o.get("id") == i and "prompt" in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            r = find(x, i)
            if r: return r
q = find(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json")), "c1-440")
CH = [int(c.strip("\\()")) for c in q["choices"]]
assert CH == [285, 334, 343, 352, 428] and q["correct_index"] == 2

N = range(1, 1001)
mult = lambda k, R=N: [n for n in R if n % k == 0]
c = lambda k, R=N: len(mult(k, R))
lst = [n for n in N if n % 3 == 0 or n % 7 == 0]
keep = [n for n in lst if n % 5]
out = [n for n in lst if n % 5 == 0]
assert len(keep) == 343 == CH[2]

# Solution 1, as spoken
assert 3 * 333 == 999 and c(3) == 333
assert 7 * 142 == 994 and c(7) == 142
assert set(mult(3)) & set(mult(7)) == set(mult(21)) and mult(21)[0] == 21
assert 21 * 47 == 987 and c(21) == 47
assert c(3) + c(7) == 475 and 475 - 47 == 428 == len(lst)
assert lcm(3, 5) == 15 and c(15) == 66 and lcm(7, 5) == 35 and c(35) == 28
assert 15 * 66 == 990 and 35 * 28 == 980
assert set(out) == set(mult(15)) | set(mult(35))
assert 66 + 28 == 94 and set(mult(15)) & set(mult(35)) == set(mult(105)) and c(105) == 9
assert 94 - 9 == 85 == len(out) and 428 - 85 == 343

# Solution 2: clean each circle first
t = [n for n in mult(3) if n % 5]; s = [n for n in mult(7) if n % 5]
assert len(t) == 333 - 66 == 267 and len(s) == 142 - 28 == 114
assert len(set(t) & set(s)) == 47 - 9 == 38
assert 267 + 114 == 381 and 381 - 38 == 343

# Traps, as spoken
assert len(lst) == CH[4]                                  # E: fives still in
assert len(lst) - (c(15) + c(35)) == 334 == CH[1]         # B: 94 kicked out, multiples of 105 twice
assert 94 - 2 * 9 == 76 and len(lst) - 76 == 352 == CH[3] # D: nine taken away two times
assert CH[3] - len(keep) == 9                             # nine too many
assert len(lst) - CH[0] == 143 and len(out) == 85         # A: would need 143 kicked out

# Variant: 1..200, multiples of 2 or 5, not 3
M = range(1, 201)
vl = [n for n in M if n % 2 == 0 or n % 5 == 0]; vo = [n for n in vl if n % 3 == 0]
assert (c(2, M), c(5, M), c(10, M)) == (100, 40, 20) and len(vl) == 120
assert (c(6, M), c(15, M), c(30, M)) == (33, 13, 6)
assert set(vo) == set(mult(6, M)) | set(mult(15, M)) and set(mult(6, M)) & set(mult(15, M)) == set(mult(30, M))
assert 33 + 13 == 46 and len(vo) == 46 - 6 == 40 and len(vl) - len(vo) == 80 and 80 not in CH
print("all checks pass: answer 343 (C), variant 80")
