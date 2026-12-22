"""Checks for 2026-12-21-pairs-product-100 (amc_practice_amc10_mock_test_template:c2-070).
Question: how many pairs 1 <= a < b <= 100 have ab divisible by 100?  Answer 255 (C).
Variant: 1 <= a < b <= 36, ab divisible by 36.  Answer 81."""
from math import gcd, comb

R = range(1, 101)

# --- brute force -------------------------------------------------------------
answer = sum(1 for a in R for b in R if a < b and a * b % 100 == 0)
assert answer == 255
choices = [245, 250, 255, 260, 520]
assert choices.index(answer) == 2  # correct_index 2 = C

# --- asked: examples ---------------------------------------------------------
assert 20 * 5 == 100
assert 10 * 15 == 150 and 150 % 100 != 0

# --- Solution 1: follow the fives -------------------------------------------
m5 = [n for n in R if n % 5 == 0]
assert len(m5) == 20
# Case 1: both multiples of 5 -> a = 5x, b = 5y, 1 <= x < y <= 20, need 4 | xy
assert comb(20, 2) == 20 * 19 // 2 == 190
odd = [x for x in range(1, 21) if x % 2]
two_once = [x for x in range(1, 21) if x % 4 == 2]
assert len(odd) == 10 and comb(10, 2) == 45
assert two_once == [2, 6, 10, 14, 18] and len(odd) * len(two_once) == 50
case1 = sum(1 for x in range(1, 21) for y in range(x + 1, 21) if x * y % 4 == 0)
assert case1 == 190 - 45 - 50 == 95
assert case1 == sum(1 for a in m5 for b in m5 if a < b and a * b % 100 == 0)
# Case 2: exactly one multiple of 5; it must be a multiple of 25
not5 = [n for n in R if n % 5]
assert len(not5) == 80 == 100 - 20
for m in m5:
    if m % 25:  # one five only, partner has no five -> never works
        assert not any(m * n % 100 == 0 for n in not5)
partners = {m: sum(1 for n in not5 if m * n % 100 == 0) for m in (25, 50, 75, 100)}
mult4 = [n for n in R if n % 4 == 0]
assert len(mult4) == 25 and len([n for n in mult4 if n % 20 == 0]) == 5
evens = [n for n in R if n % 2 == 0]
assert len(evens) == 50 and len([n for n in R if n % 10 == 0]) == 10
assert partners == {25: 20, 50: 40, 75: 20, 100: 80}
case2 = sum(partners.values())
assert case2 == 20 + 20 + 40 + 80 == 160
assert case1 + case2 == 255

# --- Solution 2: count partners ---------------------------------------------
def partners_of(n):
    return sum(1 for b in R if n * b % 100 == 0)

assert partners_of(30) == 10 == gcd(30, 100)
assert [b for b in R if 30 * b % 100 == 0] == list(range(10, 101, 10))
for n in R:
    assert partners_of(n) == gcd(n, 100)

def cls(n):
    t = f = 0
    while n % 2 == 0 and t < 2: n //= 2; t += 1
    while n % 5 == 0 and f < 2: n //= 5; f += 1
    return t, f  # (twos capped at 2, fives capped at 2)

# table: rows = fives (0,1,2), columns = twos (0,1,2): (count, partners)
table = {}
for n in R:
    k = cls(n)
    c, p = table.get(k, (0, partners_of(n)))
    assert p == partners_of(n)  # same partners for the whole box
    table[k] = (c + 1, p)
expected = {
    (0, 0): (40, 1), (1, 0): (20, 2), (2, 0): (20, 4),
    (0, 1): (8, 5),  (1, 1): (4, 10), (2, 1): (4, 20),
    (0, 2): (2, 25), (1, 2): (1, 50), (2, 2): (1, 100),
}
assert table == expected, table
products = {k: c * p for k, (c, p) in table.items()}
assert products == {(0, 0): 40, (1, 0): 40, (2, 0): 80, (0, 1): 40, (1, 1): 40,
                    (2, 1): 80, (0, 2): 50, (1, 2): 50, (2, 2): 100}
ordered = sum(products.values())
assert ordered == 520 == sum(1 for a in R for b in R if a * b % 100 == 0)
# examples named on screen
assert cls(5) == cls(15) == (0, 1) and cls(4) == cls(8) == (2, 0)
# self-pairs: n*n divisible by 100 <=> 10 | n
selfp = [n for n in R if n * n % 100 == 0]
assert selfp == list(range(10, 101, 10)) and len(selfp) == 10
assert (520 - 10) == 510 and 510 // 2 == 255

# --- traps -------------------------------------------------------------------
assert 520 // 2 == 260                 # D: halve without removing self-pairs
assert 520 // 2 - 10 == 250            # B: halve, then take away 10
assert (520 - 10) // 2 - 10 == 245     # A: take away 10 twice
# E: 520 is the ordered total (incl. self-pairs)

# --- variant: 1 <= a < b <= 36, ab divisible by 36 --------------------------
V = range(1, 37)
var = sum(1 for a in V for b in V if a < b and a * b % 36 == 0)
assert var == 81
# follow the threes
assert comb(12, 2) == 66 and comb(6, 2) == 15 and 6 * 3 == 18
vc1 = sum(1 for x in range(1, 13) for y in range(x + 1, 13) if x * y % 4 == 0)
assert vc1 == 66 - 15 - 18 == 33
not3 = [n for n in V if n % 3]
assert len(not3) == 24
vp = {m: sum(1 for n in not3 if m * n % 36 == 0) for m in (9, 18, 27, 36)}
assert vp == {9: 6, 18: 12, 27: 6, 36: 24}
assert sum(vp.values()) == 48 and 33 + 48 == 81
# partner-count cross-check: sum of gcd(n, 36) = 168, 6 self-pairs
assert sum(gcd(n, 36) for n in V) == 168 == sum(1 for a in V for b in V if a * b % 36 == 0)
assert len([n for n in V if n * n % 36 == 0]) == 6 and (168 - 6) // 2 == 81

print("all checks pass: answer 255 (C), variant 81")
