"""Verify c1-743: three-digit n (ones digit != 0) with n + reverse(n) a perfect square. Answer 15 (index 3, D).
Also every number the narration states, the trap stories, and the variant (perfect cube -> 2)."""
from math import isqrt

choices = [7, 8, 11, 15, 16]
correct_index = 3
# the bank itself
import json
from pathlib import Path
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-743": return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v)
            if r: return r
q = find(json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json").read_text()))
assert q["correct_index"] == correct_index and q["choices"] == [f"\\({c}\\)" for c in choices]
rev = lambda n: int(str(n).zfill(3)[::-1])
sq = lambda v: isqrt(v) ** 2 == v
sums = {n: n + rev(n) for n in range(100, 1000) if n % 10}
sols = [n for n, v in sums.items() if sq(v)]
assert len(sols) == 15 == choices[correct_index]
by = {v: [n for n in sols if sums[n] == v] for v in sorted({sums[n] for n in sols})}
assert {k: len(v) for k, v in by.items()} == {484: 3, 625: 4, 1089: 8}
# asked: 125
assert rev(125) == 521 and 125 + 521 == 646 and not sq(646)
# solution 1: 101 x outer total + 20 x middle
for n, v in sums.items():
    a, b, c = map(int, str(n))
    assert v == 101 * (a + c) + 20 * b and v % 20 == a + c and 2 <= a + c <= 18
assert 101 == 5 * 20 + 1
rem = [k * k % 20 for k in range(1, 11)]
assert rem == [1, 4, 9, 16, 5, 16, 9, 4, 1, 0]
assert all((k + 10) ** 2 == k * k + 20 * k + 100 and (k + 10) ** 2 % 20 == k * k % 20 for k in range(1, 200))
assert [s for s in range(2, 19) if s in rem] == [4, 5, 9, 16]
inrange = lambda t: [k for k in range(1, 50) if 101 * t <= k * k <= 101 * t + 180]
assert (404, 584, 505, 685, 909, 1089, 1616, 1796) == sum(((101 * t, 101 * t + 180) for t in (4, 5, 9, 16)), ())
assert [(k * k, k * k % 20) for k in inrange(4)] == [(441, 1), (484, 4), (529, 9), (576, 16)]
assert [(k * k, k * k % 20) for k in inrange(5)] == [(529, 9), (576, 16), (625, 5), (676, 16)]
assert [(k * k, k * k % 20) for k in inrange(9)] == [(961, 1), (1024, 4), (1089, 9)]
assert [(k * k, k * k % 20) for k in inrange(16)] == [(1681, 1), (1764, 4)]
assert (22**2, 25**2, 33**2) == (484, 625, 1089)
assert 484 - 404 == 80 == 20 * 4 and 625 - 505 == 120 == 20 * 6 and 1089 - 909 == 180 == 20 * 9
outer = lambda t: [(a, t - a) for a in range(1, 10) if 1 <= t - a <= 9]
assert outer(4) == [(1, 3), (2, 2), (3, 1)] and len(outer(5)) == 4 and len(outer(9)) == 8
# "only square in reach with remainder": exactly one per total 4, 5, 9 and none for 16
assert [[k * k for k in inrange(t) if k * k % 20 == t] for t in (4, 5, 9, 16)] == [[484], [625], [1089], []]
# solution 2: last digits
assert all(v % 10 == (n // 100 + n % 10) % 10 for n, v in sums.items())
assert {k * k % 10 for k in range(10)} == {0, 1, 4, 5, 6, 9}
tot = [t for t in range(2, 19) if t % 10 in {0, 1, 4, 5, 6, 9}]
assert tot == [4, 5, 6, 9, 10, 11, 14, 15, 16]
m = {t: [k * k for k in inrange(t) if k * k % 10 == t % 10] for t in tot}
assert m == {4: [484], 5: [625], 6: [676], 9: [1089], 10: [], 11: [], 14: [1444], 15: [], 16: []}
assert [[k * k for k in inrange(t)] for t in (10, 11, 15, 16)] == [[1024, 1089, 1156], [1156, 1225], [1521, 1600, 1681], [1681, 1764]]  # shown on screen
assert 676 - 606 == 70 and 70 % 20 and 1444 - 1414 == 30 and 30 % 20
# traps
assert 3 + 4 == 7 and 198 in by[1089] and rev(198) == 891 and 198 + 891 == 1089   # 1089 case missed
assert len(by[1089]) == 8                                                         # only 1089 (bank note)
assert 3 + 8 == 11 and 164 in by[625] and rev(164) == 461 and 164 + 461 == 625    # 625 left out (bank note)
assert 3 + 4 + 9 == 16 and 990 + rev(990) == 1089 and 990 not in sums             # nine and zero as a ninth pair
# variant: perfect cube
cubes = [k**3 for k in range(1, 20)]
v = [n for n, s in sums.items() if s in cubes]
assert v == [122, 221] and 122 + 221 == 343 == 7**3 and 5**3 == 125
assert min(sums.values()) == 202 and max(sums.values()) == 1998
assert [c for c in cubes if 202 <= c <= 1998] == [216, 343, 512, 729, 1000, 1331, 1728]
assert 343 - 303 == 40 == 20 * 2 and 1313 > 343
left = {(c, t): c - 101 * t for c in cubes if 202 <= c <= 1998 for t in range(2, 19) if t % 10 == c % 10}
assert [k for k, d in left.items() if 0 <= d <= 180] == [(343, 3)]
for c, base, d in [(216, 606, -390), (512, 202, 310), (729, 909, -180), (1000, 1010, -10), (1331, 1111, 220), (1728, 1818, -90), (1728, 808, 920), (512, 1212, -700)]:
    assert c - base == d == left[(c, base // 101)]
assert len(v) == 2
print("all checks pass: answer 15 (choice D), variant 2")
