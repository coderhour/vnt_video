"""verify.py for 2026-12-21-same-digit-sums
Question amc_practice_amc8_number_theory_template:c1-742.
Three-digit n, ones digit not 0, n + reverse(n) has all digits equal. Answer 24 (choice D, index 3).
Variant: three-digit n, ones digit not 0, n + reverse(n) = 1332. Answer 7.
Every number spoken in narration.json is checked below.
"""
from collections import Counter


def rev(n):
    return int(str(n)[::-1])


def same(x):
    return len(set(str(x))) == 1


nums = [n for n in range(100, 1000) if n % 10 and same(n + rev(n))]
choices = [16, 20, 23, 24, 32]
correct_index = 3
assert len(nums) == 24 == choices[correct_index]
by_sum = Counter(n + rev(n) for n in nums)
assert by_sum == {222: 1, 444: 3, 666: 5, 888: 7, 1111: 8}

# intro / asked examples
assert 123 + rev(123) == 444 and rev(123) == 321
assert 112 + rev(112) == 323 and not same(323)
assert same(444) and same(555)

# Solution 1: columns. digits a b c, ends total s = a + c, middle b.
for n in range(100, 1000):
    if n % 10 == 0:
        continue
    a, b, c = n // 100, n // 10 % 10, n % 10
    assert n + rev(n) == 101 * (a + c) + 20 * b

def digits(n):
    return n // 100, n // 10 % 10, n % 10

# no carry anywhere: s <= 9 and 2b <= 9; sum digits (s, 2b, s); need s == 2b
nocarry = [n for n in nums if sum(digits(n)[::2]) <= 9 and 2 * digits(n)[1] <= 9]
assert all(digits(n)[0] + digits(n)[2] == 2 * digits(n)[1] for n in nocarry)
# "middle digit halfway between the ends": digits climb (or fall) in equal steps
assert all(digits(n)[1] - digits(n)[0] == digits(n)[2] - digits(n)[1] for n in nocarry)
# middle at most four (2b <= 9), at least one (ends total >= 2)
assert sorted({digits(n)[1] for n in nocarry}) == [1, 2, 3, 4]
per_mid = Counter(digits(n)[1] for n in nocarry)
assert per_mid == {1: 1, 2: 3, 3: 5, 4: 7}
assert [n for n in nocarry if digits(n)[1] == 1] == [111]
assert sorted(n for n in nocarry if digits(n)[1] == 2) == [123, 222, 321]
assert 1 + 3 + 5 + 7 == 16 == len(nocarry)
# tens carries but ones doesn't: hundreds = s + 1, ones = s -> never all same
for n in range(100, 1000):
    a, b, c = digits(n)
    if c and a + c <= 9 and 2 * b >= 10:
        assert not same(n + rev(n))
# ones column carries (s >= 10): sum has four digits, below two thousand
carry = [n for n in range(100, 1000) if n % 10 and sum(digits(n)[::2]) >= 10]
assert all(1000 <= n + rev(n) < 2000 for n in carry)
assert max(n + rev(n) for n in range(100, 1000) if n % 10) == 1998
assert [x for x in range(1000, 2000) if same(x)] == [1111]
# last digit 1 -> s = 11; tens column 2b + 1 ends in 1 -> b = 0 or 5
assert [b for b in range(10) if (2 * b + 1) % 10 == 1] == [0, 5]
# b = 5: tens 11 carries, hundreds 11 + 1 = 12 -> digit 2
assert 2 * 5 + 1 == 11 and 11 + 1 == 12
assert not any(same(n + rev(n)) for n in carry if digits(n)[1] == 5)
c1111 = [n for n in nums if n + rev(n) == 1111]
assert all(digits(n)[1] == 0 and sum(digits(n)[::2]) == 11 for n in c1111)
assert sorted(c1111) == [209, 308, 407, 506, 605, 704, 803, 902] and len(c1111) == 8
assert 209 + rev(209) == 1111 and rev(209) == 902
assert 16 + 8 == 24

# Solution 2: test each target. sum = 101*s + 20*b
assert 101 * 3 == 303 and 333 - 303 == 30 and 30 % 20 != 0
# s = 13 overshoots 333
assert 101 * 13 > 333
# general: for target kkk with s = k: 20b = 111k - 101k = 10k, so k even and b = k / 2
for k in range(1, 10):
    sols = [(s, b) for s in range(2, 19) for b in range(10) if 101 * s + 20 * b == 111 * k]
    if k % 2:
        assert sols == []
    else:
        assert sols == [(k, k // 2)]
    assert 111 * k - 101 * k == 10 * k
assert [(s, b) for s in range(2, 19) for b in range(10) if 101 * s + 20 * b == 1111] == [(11, 0)]
# pairs of end digits (a, c both 1..9) with total s
def pairs(s):
    return sum(1 for a in range(1, 10) for c in range(1, 10) if a + c == s)
assert [pairs(s) for s in (2, 4, 6, 8)] == [1, 3, 5, 7]
assert pairs(11) == 8

# Traps
assert 24 - 8 == 16                        # A: leaves out 1111 (bank note)
assert 24 - 1 == 23 and by_sum[222] == 1   # C: drops 222 (bank note); its one number is 111
assert [n for n in nums if n + rev(n) == 222] == [111]
unordered_11 = len({tuple(sorted((a, 11 - a))) for a in range(2, 10)})
assert unordered_11 == 4 and 16 + unordered_11 == 20   # B: "two and nine, nine and two as one pair"
assert 24 + 8 == 32                        # E: counting the 1111 numbers twice

# Variant: sum = 1332
var = [n for n in range(100, 1000) if n % 10 and n + rev(n) == 1332]
assert len(var) == 7
assert 1332 % 10 == 2  # ends total is 2 or 12
assert 101 * 2 + 20 * 9 == 382 and 382 < 400   # ends total two: sum under four hundred
assert 101 * 12 == 1212 and 1332 - 1212 == 120 and 120 == 20 * 6
assert pairs(12) == 7 and sorted(n // 100 for n in var) == [3, 4, 5, 6, 7, 8, 9]
assert all(digits(n)[1] == 6 for n in var)

print("all checks pass: answer 24 (choice D), variant 7")
