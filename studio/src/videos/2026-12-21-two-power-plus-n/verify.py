"""verify.py for 2026-12-21-two-power-plus-n (amc_practice_amc8_mock_test_template:c2-227).
For how many whole numbers n from 1 to 100 is 2^n + n a multiple of 10?  Choices 5, 10, 20, 25, 50; correct_index 1."""
from math import lcm

choices = [5, 10, 20, 25, 50]
correct_index = 1

def hits(b, N):
    return [n for n in range(1, N + 1) if (b ** n + n) % 10 == 0]

sol = hits(2, 100)
assert len(sol) == choices[correct_index] == 10, sol
assert sol == [4, 6, 24, 26, 44, 46, 64, 66, 84, 86]

# intro: 2^66 has 20 digits, 2^66 + 66 is a multiple of 10
assert len(str(2 ** 66)) == 20 and (2 ** 66 + 66) % 10 == 0
assert 2 ** 66 == 73786976294838206464 and 2 ** 66 + 66 == 73786976294838206530

# asked: last digit of a sum depends only on last digits
for a in range(200):
    for b in range(200):
        assert (a + b) % 10 == (a % 10 + b % 10) % 10

# sol1: cycle 2,4,8,6 by n mod 4 (n>=1); next last digit = last digit of double the old one
cyc = [2 ** n % 10 for n in range(1, 9)]
assert cyc == [2, 4, 8, 6, 2, 4, 8, 6]
for n in range(1, 200):
    assert 2 ** (n + 1) % 10 == (2 * (2 ** n % 10)) % 10
    assert 2 ** n % 10 == {1: 2, 2: 4, 3: 8, 0: 6}[n % 4]
    assert (2 ** n) % 2 == 0
# "16 ends in 6, 32 ends in 2 again"
assert 16 % 10 == 6 and 32 % 10 == 2 and 2 ** 5 == 32
# n must be even
assert all(n % 2 == 0 for n in sol)
# case 1: n % 4 == 2 -> 2^n ends in 4, n ends in 6
case1 = [n for n in range(1, 101) if n % 4 == 2 and n % 10 == 6]
assert case1 == [6, 26, 46, 66, 86] and 6 == 4 + 2 and 16 % 4 == 0 and 36 % 4 == 0
# case 2: n % 4 == 0 -> ends in 6, n ends in 4
case2 = [n for n in range(1, 101) if n % 4 == 0 and n % 10 == 4]
assert case2 == [4, 24, 44, 64, 84] and 14 % 4 == 2
assert sorted(case1 + case2) == sol and len(case1) + len(case2) == 10

# sol2: period lcm(4,10)=20; test 1..20
assert lcm(4, 10) == 20
for n in range(1, 101):
    assert ((2 ** n + n) % 10 == 0) == ((2 ** (n + 20) + n + 20) % 10 == 0)
assert hits(2, 20) == [4, 6]
assert 16 + 4 == 20 and 64 + 6 == 70 and 2 ** 4 == 16 and 2 ** 6 == 64
fails = [2, 8, 10, 12, 14, 16, 18, 20]
assert [n for n in range(1, 21) if n % 2 == 0 and n not in (4, 6)] == fails
assert all((2 ** n + n) % 10 != 0 for n in fails)
assert 100 // 20 == 5 and 2 * 5 == 10

# traps
evens = [n for n in range(1, 101) if n % 2 == 0]
assert len(evens) == 50                              # E: every even n (bank note)
assert (2 ** 2 + 2) == 6 and 6 % 10 != 0             # n = 2: 4 + 2 = 6
assert len(hits(2, 200)) == 20                       # C: range to 200 (bank note)
assert len(case1) == 5 == len(case2)                 # A: only one case
mult4 = [n for n in range(1, 101) if n % 4 == 0]
assert len(mult4) == 25                              # D: every multiple of 4
assert len([n for n in mult4 if n % 10 == 4]) == 5   # only five of them end in 4

# variant: 7^n + n, n from 1 to 60
v = hits(7, 60)
assert len(v) == 6 and v == [7, 13, 27, 33, 47, 53]
assert [7 ** n % 10 for n in range(1, 9)] == [7, 9, 3, 1, 7, 9, 3, 1]
assert 7 * 7 == 49 and 7 * 9 == 63 and 3 * 7 == 21
for n in range(1, 61):
    assert 7 ** n % 10 == {1: 7, 2: 9, 3: 3, 0: 1}[n % 4]
assert all(7 ** n % 2 == 1 for n in range(1, 61)) and all(n % 2 == 1 for n in v)
# remainder 1: 7^n ends in 7, n ends in 3; remainder 3: ends in 3, n ends in 7
assert [n for n in range(1, 61) if n % 4 == 1 and n % 10 == 3] == [13, 33, 53]
assert [n for n in range(1, 61) if n % 4 == 3 and n % 10 == 7] == [7, 27, 47]
assert 3 % 4 == 3 and 23 % 4 == 3  # 3 and 23 leave 3, so they are out (they need remainder 1)
assert 17 % 4 == 1                 # 17 leaves 1, so it is out (needs remainder 3)
assert 3 + 3 == 6

# not to-scale concerns: no figure
print("all checks pass: answer", choices[correct_index], "| variant", len(v))
# sol2 line 6: last digits of the misses' sums, as spoken
assert [(2 ** n + n) % 10 for n in fails] == [6, 4, 4, 8, 8, 2, 2, 6]
print("sol2 miss digits ok")
