"""Checks for 2026-12-28-k-and-next-clear-1155 (amc_practice_amc10_number_theory_template:c4-136).
For how many integers k with 1 <= k <= 1155 are k and k + 1 both coprime to 1155?  Answer 135 (choice B)."""
import json
from fractions import Fraction as F
from itertools import product
from math import gcd
from pathlib import Path

M, P = 1155, (3, 5, 7, 11)
R = range(1, M + 1)
good = [k for k in R if gcd(k, M) == 1 == gcd(k + 1, M)]
choices = [105, 135, 240, 480, 945]
assert choices.index(len(good)) == 1  # correct_index

# hook / asked
assert gcd(4, M) == 1 and M % 5 == 0 and 4 not in good
assert gcd(1, M) == gcd(2, M) == 1 and 1 in good

# key idea
assert 3 * 5 * 7 * 11 == M
for k in range(1, M + 2):
    assert (gcd(k, M) > 1) == any(k % p == 0 for p in P)
for p in P:
    assert [r for r in range(p) if r == 0 or (r + 1) % p == 0] == [0, p - 1]


def keep(xs, p):
    return [k for k in xs if k % p and (k + 1) % p]


# solution 1: 1155 -> 385 -> 231 -> 165 -> 135
s3 = keep(R, 3)
assert s3[:5] == [1, 4, 7, 10, 13] and {k % 3 for k in s3} == {1} and len(s3) == 385
assert [k % 5 for k in s3[:5]] == [1, 4, 2, 0, 3]
assert all(sorted(k % 5 for k in s3[i:i + 5]) == [0, 1, 2, 3, 4] for i in range(0, 385, 5))
s5 = keep(s3, 5)
assert {k % 5 for k in s5} == {1, 2, 3} and 385 // 5 == 77 and len(s5) == 3 * 77 == 231
assert s5[:7] == [1, 7, 13, 16, 22, 28, 31] and {k % 15 for k in s5} == {1, 7, 13}
assert 15 % 7 == 1 and all(sum(k % 7 == r for k in s5) == 33 for r in range(7))
s7 = keep(s5, 7)
assert {k % 7 for k in s7} == {1, 2, 3, 4, 5} and len(s7) == 165 == 231 * F(5, 7)
assert len({k % 105 for k in s7}) == 15 and 105 % 11 == 6 and M // 105 == 11
jumps = list(range(1, M + 1, 105))
assert jumps == [1, 106, 211, 316, 421, 526, 631, 736, 841, 946, 1051] and set(jumps) <= set(s7)
assert [k % 11 for k in jumps] == [1, 7, 2, 8, 3, 9, 4, 10, 5, 0, 6]
assert all(sum(k % 11 == r for k in s7) == 15 for r in range(11))
s11 = keep(s7, 11)
assert {k % 11 for k in s11} == set(range(1, 10)) and s11 == good and len(s11) == 9 * 15 == 135

# solution 2: codes
code = {k: tuple(k % p for p in P) for k in R}
assert len(set(code.values())) == M and max(R) - min(R) == 1154 < M
allowed = set(product([1], [1, 2, 3], range(1, 6), range(1, 10)))
assert len(allowed) == 1 * 3 * 5 * 9 == 135 and [k for k in R if code[k] in allowed] == good
assert code[16] == (1, 1, 2, 5) and 16 in good

# traps
D = [k for k in R if gcd(k, M) == 1]
assert len(D) == 480 == 2 * 4 * 6 * 10 and 4 in D
C = [k for k in D if (k + 1) % 3]
assert len(C) == 240 == 1 * 4 * 6 * 10 and 4 in C
assert 1 * 3 * 5 * 7 == 105 and [p - 2 for p in P] == [1, 3, 5, 9]
E = keep(R, 11)
assert len(E) == 945 == M * F(9, 11) == 9 * 105 and 2 in E and 2 not in good and gcd(3, M) == 3

# variant
V = [k for k in range(1, 274) if gcd(k, 273) == 1 == gcd(k + 1, 273)]
assert 273 == 3 * 7 * 13 and len(V) == 55 == 1 * 5 * 11

# script shape
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and len(n["title"]) <= 60 and set(n["captions"]) <= set(lines)
print("all checks pass: answer 135 (B), variant 55")
