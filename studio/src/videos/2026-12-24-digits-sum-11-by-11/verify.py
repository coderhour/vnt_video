"""verify.py for 2026-12-24-digits-sum-11-by-11 (amc_practice_amc8_mock_test_template:c2-132).
How many four-digit multiples of 11 have digit sum 11?  Answer 8; variant digit sum 15 -> 30."""
from itertools import product

CHOICES = [7, 8, 9, 10, 16]
CORRECT_INDEX = 1
D = lambda n: [int(c) for c in str(n)]
odd_even = lambda n: (D(n)[0] + D(n)[2], D(n)[1] + D(n)[3])
hits = lambda total: [n for n in range(1000, 10000) if n % 11 == 0 and sum(D(n)) == total]
pairs = lambda total: [(x, y) for x in range(10) for y in range(10) if x + y == total]

H = hits(11)
assert len(H) == 8 == CHOICES[CORRECT_INDEX]
assert H == [2090, 3080, 4070, 5060, 6050, 7040, 8030, 9020]

# sol1-rule: the eleven rule (all four-digit numbers), why it works, the example
for n in range(1000, 10000):
    o, e = odd_even(n)
    assert (n % 11 == 0) == (abs(o - e) % 11 == 0)
assert 10 == 11 - 1 and 100 == 99 + 1 and 1000 == 1001 - 1 and 99 % 11 == 1001 % 11 == 0
assert 4719 % 11 == 0 and odd_even(4719) == (4 + 1, 7 + 9) == (5, 16) and 16 - 5 == 11

# sol1-split: two sums that add to 11 and differ by a multiple of 11
assert [(o, 11 - o) for o in range(12) if abs(2 * o - 11) % 11 == 0] == [(0, 11), (11, 0)]
assert all(o != 11 - o and abs(2 * o - 11) <= 11 for o in range(12))

# sol1-count
assert pairs(0) == [(0, 0)]
assert pairs(11) == [(2, 9), (3, 8), (4, 7), (5, 6), (6, 5), (7, 4), (8, 3), (9, 2)]
assert min(min(p) for p in pairs(11)) == 2 and len({frozenset(p) for p in pairs(11)}) == 4 and 4 * 2 == 8
assert all(odd_even(n) == (11, 0) for n in H)

# sol2: halves
assert divmod(5060, 100) == (50, 60) and 5060 in H
for n in range(1000, 10000):
    front, back = divmod(n, 100)
    assert n == 99 * front + front + back
    if sum(D(n)) == 11:
        tens = D(n)[0] + D(n)[2]  # how many tens front + back has
        assert D(n)[1] + D(n)[3] == 11 - tens and 1 <= tens <= 11
        assert front + back == 10 * tens + 11 - tens == 9 * tens + 11
        assert (n % 11 == 0) == ((front + back) % 11 == 0) == (9 * tens % 11 == 0) == (tens % 11 == 0) == (tens == 11)

assert sum(D(3215)) == 11 and divmod(3215, 100) == (32, 15) and 3 + 1 == 4 and 9 * 4 == 36 and 32 + 15 == 47 == 11 + 36
nines = [9 * t for t in range(1, 12)]
assert nines[:3] == [9, 18, 27] and nines[-1] == 99 and [x for x in nines if x % 11 == 0] == [99] and 9 * 11 == 99
assert {D(n)[0] + D(n)[2] for n in range(1000, 10000) if sum(D(n)) == 11} == set(range(1, 12))  # 1 to 11 tens
assert all(D(n)[1] == D(n)[3] == 0 for n in H)

# traps, as spoken
assert len([n for n in H if D(n)[0] != 9]) == 7 == CHOICES[0] and 9020 in H and 9 + 2 == 11
assert len(range(1, 10)) == 9 == CHOICES[2] and 11 - 1 == 10          # first digit 1 to 9
assert len([(x, 11 - x) for x in range(1, 11)]) == 10 == CHOICES[3]   # "digits" up to ten: 1 + 10 ... 10 + 1
flipped = [t for t in product(range(10), repeat=4) if t[0] + t[2] == 0 and t[1] + t[3] == 11]
assert len(flipped) == 8 and 2 * 8 == 16 == CHOICES[4]
assert (0, 2, 0, 9) in flipped and int("0209") == 209 == 11 * 19

# variant: digit sum 15
V = hits(15)
assert len(V) == 30 and 30 not in CHOICES
assert [(o, 15 - o) for o in range(16) if abs(2 * o - 15) % 11 == 0] == [(2, 13), (13, 2)]
assert pairs(13) == [(4, 9), (5, 8), (6, 7), (7, 6), (8, 5), (9, 4)] and pairs(2) == [(0, 2), (1, 1), (2, 0)]
assert sum(odd_even(n) == (13, 2) for n in V) == 6 * 3 == 18
assert [p for p in pairs(2) if p[0]] == [(1, 1), (2, 0)]
assert sum(odd_even(n) == (2, 13) for n in V) == 2 * 6 == 12 and 18 + 12 == 30
print("all checks pass: answer 8 (index 1), variant 30")
