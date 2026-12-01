"""Checks for 2026-11-30-powers-leave-one-mod-11 (amc_practice_amc10_mixed_template:c4-093)."""
from math import gcd

# Main question: brute force
brute = sum(1 for a in range(1, 101) for b in range(1, 101) if pow(a, b, 11) == 1)
assert brute == 2530
CHOICES = [2170, 2430, 2530, 2890, 3250]
assert CHOICES.index(brute) == 2  # correct_index 2 (C)

# Only the remainder matters (13 vs 2)
assert all(pow(13, b, 11) == pow(2, b, 11) for b in range(1, 101))
# Remainder 0 never works
assert all(pow(a, b, 11) == 0 for a in range(11, 101, 11) for b in range(1, 101))

# Doubling table for 2
assert [pow(2, k, 11) for k in range(1, 11)] == [2, 4, 8, 5, 10, 9, 7, 3, 6, 1]

# Full power table (rows r = 1..10, columns b = 1..10)
table = {r: [pow(r, k, 11) for k in range(1, 11)] for r in range(1, 11)}
order = {r: table[r].index(1) + 1 for r in range(1, 11)}
assert order == {1: 1, 2: 10, 3: 5, 4: 5, 5: 5, 6: 10, 7: 10, 8: 10, 9: 5, 10: 2}
assert 10 * 10 % 11 == 1
assert all(x % 11 == 1 for x in [3**5, 4**5, 5**5, 9**5])
# Good exponents = exactly multiples of the first power
for r in range(1, 11):
    assert [b for b in range(1, 101) if pow(r, b, 11) == 1] == list(range(order[r], 101, order[r]))
expcount = {1: 100, 2: 50, 5: 20, 10: 10}
for d, c in expcount.items():
    assert len(range(d, 101, d)) == c

# How many a per remainder
cnt = {r: sum(1 for a in range(1, 101) if a % 11 == r) for r in range(11)}
assert cnt[1] == 10 and all(cnt[r] == 9 for r in range(2, 11)) and cnt[0] == 9
assert 99 == 9 * 11 and 100 % 11 == 1

# Solution 1 sum
parts = [10 * 100, 9 * 50, 4 * 9 * 20, 4 * 9 * 10]
assert parts == [1000, 450, 720, 360] and sum(parts) == 2530

# Solution 2: columns
def working(b):
    return [r for r in range(1, 11) if pow(r, b, 11) == 1]
for b in range(1, 101):
    w = working(b)
    if b % 10 == 0:
        assert w == list(range(1, 11))
    elif b % 5 == 0:
        assert w == [1, 3, 4, 5, 9]
    elif b % 2 == 0:
        assert w == [1, 10]
    else:
        assert w == [1]
    assert len(w) == gcd(b, 10)
kinds = {
    "odd, not mult of 5": sum(1 for b in range(1, 101) if b % 2 and b % 5),
    "even, not mult of 10": sum(1 for b in range(1, 101) if b % 2 == 0 and b % 10),
    "odd mult of 5": sum(1 for b in range(1, 101) if b % 2 and b % 5 == 0),
    "mult of 10": sum(1 for b in range(1, 101) if b % 10 == 0),
}
assert list(kinds.values()) == [40, 40, 10, 10]
total_rem = 40 * 1 + 40 * 2 + 10 * 5 + 10 * 10
assert total_rem == 270 and sum(len(working(b)) for b in range(1, 101)) == 270
assert 9 * 270 == 2430 and 2430 + 100 == brute
# a = 100 works for every b
assert all(pow(100, b, 11) == 1 for b in range(1, 101))

# Traps
assert 9 * 100 + 450 + 720 + 360 == 2430           # B: remainder 1 with 9 values
assert 1000 + 450 + 72 * 10 == 2170                # A: all others need multiple of 10
assert 1000 + 450 + 72 * 20 == 2890                # D: all others work at power 5
assert 3250 > 2890 > brute                         # E: more than even D's generous count

# Variant: mod 7, 1 <= a <= 50, 1 <= b <= 30
v = sum(1 for a in range(1, 51) for b in range(1, 31) if pow(a, b, 7) == 1)
vorder = {r: [pow(r, k, 7) for k in range(1, 7)].index(1) + 1 for r in range(1, 7)}
assert vorder == {1: 1, 2: 3, 3: 6, 4: 3, 5: 6, 6: 2}
vcnt = {r: sum(1 for a in range(1, 51) if a % 7 == r) for r in range(7)}
assert vcnt[1] == 8 and all(vcnt[r] == 7 for r in range(2, 7)) and 50 == 7 * 7 + 1
assert 8 * 30 + 7 * 15 + 14 * 10 + 14 * 5 == 240 + 105 + 140 + 70 == v == 555
print("all checks pass: answer 2530 (C), variant 555")
