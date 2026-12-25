"""Verify 2026-12-24-lcm-ten-times-gcf (amc_practice_amc8_number_theory_template:c1-424): 9 and 90, product 810, choice B."""
import json
from math import gcd, isqrt, lcm
from pathlib import Path

b = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json").read_text())
q = next(x for x in (b["questions"] if isinstance(b, dict) else b) if x["id"] == "c1-424")
CH = [490, 810, 891, 900, 990]
assert q["choices"] == [r"\(%d\)" % c for c in CH] and q["correct_index"] == 1
pairs = lambda S: [(a, S - a) for a in range(1, S // 2 + 1)]
ok = lambda S, k: [(a, c) for a, c in pairs(S) if lcm(a, c) == k * gcd(a, c)]
assert ok(99, 10) == [(9, 90)] and 9 * 90 == 810 == CH[1]
# asked
assert 33 + 66 == 99 and gcd(33, 66) == 33 and lcm(33, 66) == 66 == 2 * 33 and 33 * 66 not in CH
# solution 1
fac = lambda n: [(x, n // x) for x in range(1, isqrt(n) + 1) if n % x == 0]
for a, c in pairs(99):
    g = gcd(a, c); x, y = a // g, c // g
    assert gcd(x, y) == 1 and lcm(a, c) == g * x * y and a + c == g * (x + y) and a * c == g * g * x * y
assert fac(10) == [(1, 10), (2, 5)] and all(gcd(*p) == 1 for p in fac(10))
assert 2 + 5 == 7 and 7 * 14 == 98 and 99 % 7 and 1 + 10 == 11 and 11 * 9 == 99
assert (9 * 1, 9 * 10) == (9, 90) and gcd(9, 90) == 9 and lcm(9, 90) == 90 == 10 * 9
# solution 2: product = 10 g^2
sq = lambda n: isqrt(n) ** 2 == n
assert 490 // 10 == 49 == 7 ** 2 and 810 // 10 == 81 == 9 ** 2 and 891 % 10 and 99 % 7
assert 900 // 10 == 90 and not sq(90) and 990 // 10 == 99 and not sq(99)
assert [c for c in CH if c % 10 == 0 and sq(c // 10) and 99 % isqrt(c // 10) == 0] == [810]
assert 9 * 1 + 9 * 10 == 99
# traps, as spoken
assert (7 * 2, 7 * 5) == (14, 35) and 14 * 35 == 490 == CH[0] and lcm(14, 35) == 70 == 10 * gcd(14, 35) and 14 + 35 == 49
assert 9 * 99 == 891 == CH[2] and 90 * 10 == 900 == CH[3] and 99 * 10 == 990 == CH[4]
# variant: sum 40, lcm = 6 gcf
assert ok(40, 6) == [(16, 24)] and 16 * 24 == 384 and 384 not in CH
assert fac(6) == [(1, 6), (2, 3)] and 40 % 7 and 5 * 8 == 40
assert (8 * 2, 8 * 3) == (16, 24) and lcm(16, 24) == 48 == 6 * 8 and gcd(16, 24) == 8
print("answer 810 (B); variant 384: all checks pass")
