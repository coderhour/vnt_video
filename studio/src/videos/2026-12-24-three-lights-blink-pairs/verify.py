"""Verify number_theory c1-369: lights every 4, 5, 6 s; seconds 1..600 with exactly two blinking."""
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
q = find(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json")), "c1-369")
CH = [int(c.strip("\\()")) for c in q["choices"]]
assert CH == [10, 60, 70, 90, 100] and q["correct_index"] == 2

P, W = (4, 5, 6), 600
def times(k, P=P, W=W): return [t for t in range(1, W + 1) if sum(t % p == 0 for p in P) == k]
def meet(a, b, lo, hi): return [t for t in range(lo, hi + 1) if t % a == 0 and t % b == 0]
assert len(times(2)) == 70 == CH[2]

# Solution 1: one block of 60
assert meet(4, 5, 1, 60) == [20, 40, 60] and [t % 6 == 0 for t in (20, 40, 60)] == [False, False, True]
assert times(3)[0] == lcm(*P) == 60 and 600 // 60 == 10 and 600 % 60 == 0
assert (lcm(4, 5), lcm(4, 6), lcm(5, 6)) == (20, 12, 30)
a, b, c = meet(4, 5, 1, 59), meet(4, 6, 1, 59), meet(5, 6, 1, 59)
assert a == [20, 40] and b == [12, 24, 36, 48] and c == [30]
assert sorted(a + b + c) == [t for t in times(2) if t < 60] and len(a + b + c) == 2 + 4 + 1 == 7
assert all(len([t for t in times(2) if 60 * k < t < 60 * (k + 1)]) == 7 for k in range(10)) and 7 * 10 == 70

# Solution 2: pair lists over 1..600
n = [len(meet(x, y, 1, W)) for x, y in ((4, 5), (4, 6), (5, 6))]
assert n == [30, 50, 20] and sum(n) == 100 and len(times(3)) == 10
assert all((t % 20 == 0) + (t % 12 == 0) + (t % 30 == 0) == 3 for t in times(3))
assert (600 // 20, 600 // 12, 600 // 30) == (30, 50, 20)
assert 3 * 10 == 30 and 100 - 30 == 70

# Traps
assert sum(n) == CH[4] and sum(n) - 10 == CH[3] and sum(n) - 4 * 10 == CH[1] and len(times(3)) == CH[0]

# Variant: 6, 8, 10 s; 1..360
V, M = (6, 8, 10), 360
assert next(t for t in range(1, 999) if all(t % p == 0 for p in V)) == lcm(*V) == 120 and M // 120 == 3 and M % 120 == 0
assert (lcm(6, 8), lcm(6, 10), lcm(8, 10)) == (24, 30, 40)
assert [len(meet(x, y, 1, 119)) for x, y in ((6, 8), (6, 10), (8, 10))] == [4, 3, 2]
assert len(times(2, V, M)) == 9 * 3 == 27 and 27 not in CH
vn = [len(meet(x, y, 1, M)) for x, y in ((6, 8), (6, 10), (8, 10))]
assert vn == [15, 12, 9] and sum(vn) == 36 and len(times(3, V, M)) == 3 and 36 - 3 * 3 == 27
print("all checks pass: answer 70 (C), variant 27")
