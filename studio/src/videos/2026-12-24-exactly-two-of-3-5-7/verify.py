"""Checks for 2026-12-24-exactly-two-of-3-5-7 (amc_practice_amc8_mock_test_template:c2-403). Run: python3 verify.py"""
import json
from math import *
BANK, QID = "amc_practice_amc8_mock_test_template", "c2-403"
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
CH = [int(c.strip("\\()")) for c in q["choices"]]
assert CH == [105, 114, 123, 132, 141]
D, N = (3, 5, 7), 999                       # positive whole numbers LESS than 1000
hits = lambda n, ds=D: sum(n % x == 0 for x in ds)
E2 = [n for n in range(1, N + 1) if hits(n) == 2]
assert len(E2) == 114 == CH[q["correct_index"]] and q["correct_index"] == 1
# asked
assert hits(15) == 2 and hits(210) == 3 and 210 not in CH
# solution 1
m = lambda k: N // k
assert (m(15), m(21), m(35), m(105)) == (66, 47, 28, 9)
assert 15*66 == 990 and 21*47 == 987 and 35*28 == 980 and 9*105 == 945
assert [n for n in range(5, 50, 5) if n % 3 == 0] == [15, 30, 45]
g = {k: {n for n in range(1, N + 1) if n % k == 0 and n % 105} for k in (15, 21, 35)}
assert [len(g[k]) for k in (15, 21, 35)] == [57, 38, 19] and 57 + 38 + 19 == 114
assert not (g[15] & g[21] or g[15] & g[35] or g[21] & g[35]) and set(E2) == g[15] | g[21] | g[35]
# solution 2: blocks of 105
assert 3*5*7 == 105 and all(hits(n) == hits(n + 105) for n in range(1, 2000))
B = [n for n in range(1, 106) if hits(n) == 2]
assert [n for n in B if n % 15 == 0] == [15, 30, 45, 60, 75, 90]
assert [n for n in B if n % 21 == 0] == [21, 42, 63, 84] and [n for n in B if n % 35 == 0] == [35, 70]
assert len(B) == 6 + 4 + 2 == 12 and 9*12 == 108 and N - 945 == 54
assert [n for n in range(1, 55) if hits(n) == 2] == [15, 21, 30, 35, 42, 45]
assert [n for n in E2 if n > 945] == [n + 945 for n in (15, 21, 30, 35, 42, 45)] and 108 + 6 == 114
# traps: the 9 is taken out 0, 1, 2, 4 times (right: 3)
S = 66 + 47 + 28
assert (S, S - 9, S - 18, S - 27, S - 36) == (141, 132, 123, 114, 105)
assert sum(hits(n) >= 2 for n in range(1, N + 1)) == 123
# variant: exactly two of 3, 4, 5 from 1 to 600
assert (600//12, 600//15, 600//20, 600//60) == (50, 40, 30, 10)
assert gcd(3, 4) == gcd(3, 5) == gcd(4, 5) == 1 and lcm(3, 4, 5) == 60 == min(n for n in range(1, 601) if hits(n, (3, 4, 5)) == 3)
assert sum(hits(n, (3, 4, 5)) == 2 for n in range(1, 601)) == 40 + 30 + 20 == 90
print("OK: 114 (B), variant 90")
