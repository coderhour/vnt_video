"""Verify mixed c1-446: whole numbers 1..2000 that are multiples of 4 or 6 but not of 9."""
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
q = find(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json")), "c1-446")
CH = [int(c.strip("\\()")) for c in q["choices"]]
assert CH == [445, 500, 556, 562, 667] and q["correct_index"] == 2

N = range(1, 2001)
mult = lambda k, R=N: [n for n in R if n % k == 0]
c = lambda k, R=N: len(mult(k, R))
isin = lambda n: n % 4 == 0 or n % 6 == 0
stay = lambda n: isin(n) and n % 9 != 0
lst = [n for n in N if isin(n)]; keep = [n for n in N if stay(n)]
out = [n for n in lst if n % 9 == 0]
assert len(keep) == 556 == CH[2]

# Solution 1, as spoken
assert 4 * 500 == 2000 and c(4) == 500 and 6 * 333 == 1998 and c(6) == 333
assert set(mult(4)) & set(mult(6)) == set(mult(12)) and mult(12)[0] == 12
assert 12 * 166 == 1992 and c(12) == 166
assert 500 + 333 == 833 and 833 - 166 == 667 == len(lst)
assert lcm(6, 9) == 18 and lcm(4, 9) == 36 and 36 % 18 == 0
assert out == mult(18) and 18 * 111 == 1998 and len(out) == 111
assert 9 not in lst and 667 - 111 == 556

# Solution 2: blocks of 36
assert all(isin(n) == isin(n + 36) and stay(n) == stay(n + 36) for n in N)
b = [n for n in range(1, 37) if isin(n)]
assert b == [4, 6, 8, 12, 16, 18, 20, 24, 28, 30, 32, 36] and len(b) == 12
assert [n for n in b if n % 9 == 0] == [18, 36] and sum(map(stay, range(1, 37))) == 10
assert 36 * 55 == 1980 and sum(map(stay, range(1, 1981))) == 550 and 2000 - 1980 == 20
assert [n - 1980 for n in range(1981, 2001) if stay(n)] == [4, 6, 8, 12, 16, 20] == [n for n in range(1, 21) if stay(n)]
assert 550 + 6 == 556

# Traps, as spoken
assert len(lst) == CH[4] and c(4) == CH[1]                    # E, B (bank notes)
assert stay(6) and 6 not in mult(4) and 36 in mult(4) and not stay(36)
assert c(9) == 222 and len(lst) - c(9) == 445 == CH[0]        # A
assert all(n % 9 == 0 and n not in lst for n in (9, 27))
assert all(n not in lst for n in mult(9) if n % 2)
assert len(lst) - CH[3] == 105 and len(out) - 105 == 6        # D: six multiples of 9 too many

# Variant: 1..600, multiples of 4 or 10, not 25
M = range(1, 601)
vl = [n for n in M if n % 4 == 0 or n % 10 == 0]; vo = [n for n in vl if n % 25 == 0]
assert (c(4, M), c(10, M), c(20, M)) == (150, 60, 30) and lcm(4, 10) == mult(10, mult(4, M))[0] == 20 != 4 * 10 and len(vl) == 180
assert lcm(10, 25) == 50 and lcm(4, 25) == 100 and vo == mult(50, M) and len(vo) == 12
assert len(vl) - len(vo) == 168 and 168 not in CH
print("all checks pass: answer 556 (C), variant 168")
