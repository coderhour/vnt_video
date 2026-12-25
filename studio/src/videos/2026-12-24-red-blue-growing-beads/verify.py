from itertools import product, combinations, permutations
from collections import Counter
from math import comb
import json, os, sys
BANK = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json"
def find(o, i):
    if isinstance(o, dict):
        if o.get("id") == i and "choices" in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            r = find(x, i)
            if r: return r
Q = find(json.load(open(BANK)), "c2-002")
CH = [int(c.strip("\\()")) for c in Q["choices"]]
KEY = CH[Q["correct_index"]]

assert CH == [990, 1013, 1035, 1036, 1081]
s = "".join("R"*k + "B"*k for k in range(1, 60))
N = 2026; red = s[:N].count("R")
assert red == KEY == 1035
for n in range(1, 59): assert sum(2*k for k in range(1, n + 1)) == n*(n + 1)   # two staircases = n by n+1
assert [n*(n + 1) for n in (1, 2, 3)] == [2, 6, 12]
assert 45*45 == 2025 and abs(N - 45*45) == min(abs(N - k*k) for k in range(100))   # where 45 comes from
assert 45*46 == 2070 > N and 44*45 == 1980 <= N
assert s[:1980].count("R") == 990 == s[:1980].count("B") and N - 1980 == 46
assert s[1980:N] == "R"*45 + "B" and 990 + 45 == 1035
# solution 2: red's lead
lead = lambda n: s[:n].count("R") - s[:n].count("B")
assert lead(1980) == 0 and lead(2025) == 45 and lead(2026) == 44
assert N - 44 == 1982 and 1982//2 == 991 and 991 + 44 == 1035
# traps
assert CH[0] == s[:1980].count("R") and CH[1]*2 == N and CH[3] == 990 + 46 and CH[4] == red + 46
assert N < 2070                                    # red group 46 starts at bead 2071
# variant: first 100
assert 10*11 == 110 > 100 and 9*10 == 90 and s[:90].count("R") == 45 and s[90:100] == "R"*10
assert s[:100].count("R") == 55 and 55 not in CH
print("ok 1035 / 55")
