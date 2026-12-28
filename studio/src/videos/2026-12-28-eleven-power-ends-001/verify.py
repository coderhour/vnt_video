"""Checks for 2026-12-28-eleven-power-ends-001 (amc_practice_amc10_mixed_template:c2-009).
Smallest k > 0 with 11^k - 1 divisible by 1000. Choices 10, 25, 50, 100, 250; correct_index 2 (50)."""
import json, re
from math import gcd, lcm
from pathlib import Path

def order(a, m): return next(n for n in range(1, 10 * m) if (a**n - 1) % m == 0)
def loop(a, m, step, n): return [pow(a, step * j, m) for j in range(1, n + 1)]

choices = [10, 25, 50, 100, 250]
ans = order(11, 1000)
assert ans == 50 and choices.index(ans) == 2

# asked: 11^k - 1 ends in 000 <=> 11^k ends in 001
assert all(((11**k - 1) % 1000 == 0) == (str(11**k)[-3:] == '001') for k in range(1, 301))

# Solution 1, two digits: +10 per power
assert all(11**k % 10 == 1 for k in range(1, 301))
assert loop(11, 100, 1, 10) == [11, 21, 31, 41, 51, 61, 71, 81, 91, 1]
assert all((10*m + 1) * 10 % 100 == 10 for m in range(100))
assert all((pow(11, k, 100) == 1) == (k % 10 == 0) for k in range(1, 301))
# three digits: +600 per ten powers
assert [11**k for k in range(1, 6)] == [11, 121, 1331, 14641, 161051]
assert 51 * 51 == 2601 and 11**10 % 1000 == 601 == 2601 % 1000 and 11**10 == 25937424601
assert all((10*m + 1) * 600 % 1000 == 600 for m in range(1000))
v = loop(11, 1000, 10, 5)
assert v == [601, 201, 801, 401, 1] and all(v[j] == (601 + 600*j) % 1000 for j in range(5))
assert [a + 600 for a in v[:-1]] == [1201, 801, 1401, 1001]
assert 5 * 10 == 50

# Solution 2
assert 8 * 125 == 1000 and gcd(8, 125) == 1 and 5**3 == 125
assert 11 % 8 == 3 and 3 * 3 == 9 and 9 % 8 == 1
assert loop(11, 8, 1, 4) == [3, 1, 3, 1] and order(11, 8) == 2
assert all(11**k % 5 == 1 for k in range(1, 301))
assert loop(11, 25, 1, 5) == [11, 21, 6, 16, 1] and 31 - 25 == 6 and 26 - 25 == 1 and order(11, 25) == 5
assert all((5*t + 1) * 10 % 25 == 10 for t in range(25))
assert 161051 % 1000 == 51 and 161051 % 125 == 51 and 161051 == 161 * 1000 + 51
assert loop(11, 125, 5, 5) == [51, 101, 26, 76, 1] and 151 - 125 == 26 and 126 - 125 == 1
assert all((5*t + 1) * 50 % 125 == 50 for t in range(125))
assert order(11, 125) == 25
assert lcm(2, 25) == 50
assert all(((11**k - 1) % 1000 == 0) == (k % 2 == 0 and k % 25 == 0) for k in range(1, 301))

# Traps
assert pow(11, 10, 1000) == 601                      # 10: two digits only
assert (11**25 - 1) % 125 == 0 and 11**25 % 8 == 3   # 25: fine for 125, fails 8
assert pow(11, 25, 1000) == 251
assert 250 == 2 * 125 and 100 % 50 == 0 and 250 % 50 == 0
for c in choices:
    assert (pow(11, c, 1000) == 1) == (c in (50, 100, 250))

# Variant: 41^k ends in 001 -> 25 (parent's variant was 11^k, i.e. this question)
assert order(41, 1000) == 25 != ans
assert all(41**k % 10 == 1 for k in range(1, 101))
assert loop(41, 100, 1, 5) == [41, 81, 21, 61, 1] and order(41, 100) == 5
assert all((10*m + 1) * 40 % 100 == 40 for m in range(100))
assert loop(41, 1000, 1, 5) == [41, 681, 921, 761, 201]
assert [41**k for k in (2, 3, 4, 5)] == [1681, 68921, 2825761, 115856201]
w = loop(41, 1000, 5, 5)
assert w == [201, 401, 601, 801, 1] and all(w[j] == (201 + 200*j) % 1000 for j in range(5))
assert all((10*m + 1) * 200 % 1000 == 200 for m in range(1000))
assert 41 % 8 == 1 and 5 * 5 == 25

# Script format
n = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58
for l in lines:
    cap = re.sub(r'<[^>]+> ?', '', l)
    assert len(cap) <= 95, (len(cap), cap)
assert 'hirteen' not in ' '.join(lines)
print(f"all checks pass: answer 50 (C), variant 25, {len(lines)} lines, longest caption {max(len(re.sub(r'<[^>]+> ?', '', l)) for l in lines)}")
