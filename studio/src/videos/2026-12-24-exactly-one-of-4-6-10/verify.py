"""Checks for 2026-12-24-exactly-one-of-4-6-10 (amc_practice_amc8_number_theory_template:c1-829). Run: python3 verify.py"""
import json
from math import *
BANK, QID = "amc_practice_amc8_number_theory_template", "c1-829"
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
assert CH == [110, 140, 170, 210, 310]
D, N = (4, 6, 10), 600
hits = lambda n, ds=D: sum(n % x == 0 for x in ds)
def only(k, ds=D, top=N): return [n for n in range(1, top + 1) if n % k == 0 and hits(n, ds) == 1]
assert sum(hits(n) == 1 for n in range(1, N + 1)) == 140 == CH[q["correct_index"]] and q["correct_index"] == 1
# asked
assert hits(8) == 1 and 8 % 4 == 0 and hits(12) == 2 and hits(60) == 3
# solution 1
assert (N//4, N//6, N//10) == (150, 100, 60)
assert (lcm(4, 6), lcm(4, 10), lcm(6, 10), lcm(4, 6, 10)) == (12, 20, 30, 60)
both = lambda a, b: sum(n % a == 0 and n % b == 0 for n in range(1, N + 1))
assert (both(4, 6), both(4, 10), both(6, 10)) == (50, 30, 20) and N // 60 == 10
assert 150 - 50 - 30 + 10 == len(only(4)) == 80
assert 100 - 50 - 20 + 10 == len(only(6)) == 40
assert 60 - 30 - 20 + 10 == len(only(10)) == 20 and 80 + 40 + 20 == 140
# solution 2: blocks of 60
assert all(hits(n) == hits(n + 60) for n in range(1, 1200))
assert only(4, top=60) == [4, 8, 16, 28, 32, 44, 52, 56]
assert only(6, top=60) == [6, 18, 42, 54] and only(10, top=60) == [10, 50]
assert 8 + 4 + 2 == 14 and N == 10 * 60 and 10 * 14 == 140
# traps, as spoken
S, O, T = 150 + 100 + 60, 50 + 30 + 20, 10
assert (S, O) == (310, 100)
assert sum(hits(n) for n in range(1, N + 1)) == 310            # E: 12 counted 2x, 60 counted 3x
assert S - O == 210 and 2 - 1 == 1                             # D: 12 (in one overlap) still counts once
assert S - 2*O == 110 and 2 - 2*1 == 0 and 3 - 2*3 == -3       # A: 12 fixed, 60 (in 3 overlaps) counts -3 times
assert 110 + 3*T == 140 and 110 + 2*30 == 170                  # right / C: the 30 added back twice
# variant: exactly one of 6, 9, 15 from 1 to 180
V, M = (6, 9, 15), 180
assert (M//6, M//9, M//15) == (30, 20, 12)
assert (lcm(6, 9), lcm(6, 15), lcm(9, 15), lcm(*V)) == (18, 30, 45, 90)
assert (M//18, M//30, M//45, M//90) == (10, 6, 4, 2)
assert 30 - 10 - 6 + 2 == len(only(6, V, M)) == 16
assert 20 - 10 - 4 + 2 == len(only(9, V, M)) == 8
assert 12 - 6 - 4 + 2 == len(only(15, V, M)) == 4
assert sum(hits(n, V) == 1 for n in range(1, M + 1)) == 16 + 8 + 4 == 28
print("OK: 140 (B), variant 28")
