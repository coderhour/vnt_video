"""Verify 2026-12-22-eighty-four-numerators (amc_practice_amc10_number_theory_template:c2-055)."""
from fractions import Fraction
from math import gcd

N = 84
CHOICES = [1654, 1655, 1743, 3310, 3486]
CORRECT_INDEX = 1


def reduced(n):
    return [Fraction(k, n) for k in range(1, n)]


def coprime_below(m):
    return [j for j in range(1, m) if gcd(j, m) == 1]


# --- brute force -------------------------------------------------------------
fr = reduced(N)
num_sum = sum(f.numerator for f in fr)
den_sum = sum(f.denominator for f in fr)
assert len(fr) == 83
assert num_sum == 1655, num_sum
assert CHOICES.index(num_sum) == CORRECT_INDEX

# --- solution 1: buckets by new denominator ----------------------------------
divs = [m for m in range(2, N + 1) if N % m == 0]
assert divs == [2, 3, 4, 6, 7, 12, 14, 21, 28, 42, 84]
buckets = {m: sorted(f.numerator for f in fr if f.denominator == m) for m in divs}
for m in divs:
    assert buckets[m] == coprime_below(m), m          # numerators = numbers below m sharing nothing with m
assert buckets[2] == [1]
assert buckets[3] == [1, 2]
assert buckets[4] == [1, 3]
assert buckets[6] == [1, 5]
assert buckets[7] == [1, 2, 3, 4, 5, 6]
assert buckets[12] == [1, 5, 7, 11]
assert buckets[14] == [1, 3, 5, 9, 11, 13]
counts = {m: len(buckets[m]) for m in divs}
assert counts == {2: 1, 3: 2, 4: 2, 6: 2, 7: 6, 12: 4, 14: 6, 21: 12, 28: 12, 42: 12, 84: 24}
assert sum(counts.values()) == 83                     # every fraction lands in exactly one bucket
bucket_sums = {m: sum(buckets[m]) for m in divs}
assert bucket_sums == {2: 1, 3: 3, 4: 4, 6: 6, 7: 21, 12: 24, 14: 42, 21: 126, 28: 168, 42: 252, 84: 1008}
for m in divs:
    if m > 2:
        # inside a bucket, j pairs with m - j: pairs add to m
        assert all((m - j) in buckets[m] for j in buckets[m])
        assert counts[m] % 2 == 0
        assert bucket_sums[m] == m * counts[m] // 2
assert sum(bucket_sums.values()) == 1655
# small buckets sum 1+3+4+6+21+24+42 = 101, big ones 126+168+252+1008 = 1554
assert 1 + 3 + 4 + 6 + 21 + 24 + 42 == 101
assert 126 + 168 + 252 + 1008 == 1554 and 101 + 1554 == 1655

# kid count of the 84 bucket: odd 42, drop multiples of 3 -> 28, drop multiples of 7 -> 24
odd = [k for k in range(1, 85) if k % 2]
no3 = [k for k in odd if k % 3]
no7 = [k for k in no3 if k % 7]
assert (len(odd), len(no3), len(no7)) == (42, 28, 24)
assert no7 == buckets[84]
# 21: drop multiples of 3 (7 of them) -> 14, drop 7 and 14 -> 12
assert len([j for j in range(1, 22) if j % 3]) == 14 and len(coprime_below(21)) == 12
# 28: odd 14, drop 7 and 21 -> 12
assert len([j for j in range(1, 29) if j % 2]) == 14 and len(coprime_below(28)) == 12
# 42: odd 21, drop multiples of 3 -> 14, drop 7 and 35 -> 12
o42 = [j for j in range(1, 43) if j % 2]
assert len(o42) == 21 and len([j for j in o42 if j % 3]) == 14 and len(coprime_below(42)) == 12

# --- solution 2: pair k/84 with (84-k)/84 -------------------------------------
for k in range(1, N):
    a, b = Fraction(k, N), Fraction(N - k, N)
    assert a + b == 1
    assert a.denominator == b.denominator               # same denominator after reducing
    assert a.numerator + b.numerator == a.denominator   # numerators add to it
assert Fraction(42, 84) == Fraction(1, 2)               # the middle one is its own partner: 1 = half of 2
assert den_sum == 3310 and num_sum * 2 == den_sum
assert sum(m * counts[m] for m in divs) == 3310
assert [m * counts[m] for m in divs] == [2, 6, 8, 12, 42, 48, 84, 252, 336, 504, 2016]

# --- traps ---------------------------------------------------------------------
assert sum(range(1, 84)) == 3486                      # E: no reducing
assert 3486 // 2 == 1743 and 3486 % 2 == 0            # C: "reducing halves every numerator"
assert Fraction(5, 84).numerator == 5                 # ...but 5/84 keeps its 5
assert den_sum == 3310                                # D: denominators, not halved
pairs_only = sum(Fraction(k, N).numerator + Fraction(N - k, N).numerator for k in range(1, 42))
assert pairs_only == 1654                             # A: 41 pairs, forgot 1/2
assert 41 * 2 + 1 == 83

# --- variant: 1/36, ..., 35/36 ------------------------------------------------
V = 36
fv = reduced(V)
vdivs = [m for m in range(2, V + 1) if V % m == 0]
assert vdivs == [2, 3, 4, 6, 9, 12, 18, 36]
vcounts = {m: len(coprime_below(m)) for m in vdivs}
assert vcounts == {2: 1, 3: 2, 4: 2, 6: 2, 9: 6, 12: 4, 18: 6, 36: 12}
assert sum(vcounts.values()) == 35
assert [m * vcounts[m] for m in vdivs] == [2, 6, 8, 12, 54, 48, 108, 432]
assert sum(f.denominator for f in fv) == 670
assert sum(f.numerator for f in fv) == 335
# 36 bucket: odd 18, drop multiples of 3 (3,9,15,21,27,33) -> 12
assert len([j for j in range(1, 37) if j % 2]) == 18 and len(coprime_below(36)) == 12

print("all checks pass: answer 1655 (choice B), variant 335")
