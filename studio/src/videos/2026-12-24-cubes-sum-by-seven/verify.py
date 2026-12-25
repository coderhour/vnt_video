"""Checks for 2026-12-24-cubes-sum-by-seven (amc_practice_amc8_mock_test_template:c2-232). Run: python3 verify.py"""
import json
from math import *
BANK, QID = "amc_practice_amc8_mock_test_template", "c2-232"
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
assert CH == [0, 1, 2, 3, 5]
total = sum(k**3 for k in range(1, 101))
assert total % 7 == 2 == CH[q["correct_index"]] and q["correct_index"] == 2
# asked + solution 1
assert 3**3 == 27 and 27 % 7 == 6 and 4**3 == 64 == 63 + 1 and 63 % 7 == 0
assert 2**3 == 8 == 7 + 1 and 5**3 == 125 and 6**3 == 216 and 7**3 % 7 == 0
cyc = [k**3 % 7 for k in range(1, 8)]
assert cyc == [1, 1, 6, 1, 6, 6, 0] and sum(cyc) == 21 == 3 * 7
assert all(k**3 % 7 == cyc[(k - 1) % 7] for k in range(1, 500))
assert 7 * 14 == 98 and sum(k**3 for k in range(1, 99)) % 7 == 0
assert 99**3 % 7 == 1 and 100**3 % 7 == 1 and 1 + 1 == 2
# solution 2
for n in range(1, 200): assert sum(k**3 for k in range(1, n + 1)) == sum(range(1, n + 1))**2
assert 1 + 8 == 9 == (1 + 2)**2 and 1 + 8 + 27 == 36 == (1 + 2 + 3)**2
assert sum(range(1, 101)) == 50 * 101 == 5050 and total == 5050**2
assert 7 * 721 == 5047 and 5050 % 7 == 3 and 3**2 == 9 and 9 % 7 == 2
assert all((7*a + 3)**2 % 7 == 9 % 7 == 2 for a in range(1000))   # extra sevens never matter when squaring
# traps
assert sum(k**3 for k in range(1, 99)) % 7 == 0           # A
assert 100**3 % 7 == 1                                    # B
assert sum(range(1, 101)) % 7 == 3                        # D: no cubing
sq = [k*k % 7 for k in range(1, 8)]                       # E: squares
assert sum(sq) % 7 == 0 and (99**2 % 7, 100**2 % 7) == (1, 4) and sum(k*k for k in range(1, 101)) % 7 == 5
# variant: 1^3 + ... + 52^3 divided by 5
c5 = [k**3 % 5 for k in range(1, 6)]
assert c5 == [1, 3, 2, 4, 0] and sum(c5) == 10 and 10 * 5 == 50
assert (51**3 % 5, 52**3 % 5) == (1, 3) and sum(k**3 for k in range(1, 53)) % 5 == 4
print("OK: 2 (C), variant 4")
