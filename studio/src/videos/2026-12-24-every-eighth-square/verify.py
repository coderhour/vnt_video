"""Verify 2026-12-24-every-eighth-square (amc_practice_amc8_mock_test_template:c2-758).

1, 9, 17, 25, 33, ... step 8.  Perfect squares among the first 100 terms?  Choices 13 14 15 27 28, correct_index 1 (14).
"""
from math import isqrt

CHOICES = [13, 14, 15, 27, 28]


def roots_in(step, terms):
    L = [1 + step * i for i in range(terms)]
    return L, [isqrt(x) for x in L if isqrt(x) ** 2 == x]


L, R = roots_in(8, 100)
assert L[:5] == [1, 9, 17, 25, 33] and 99 * 8 == 792 and L[-1] == 793
assert len(R) == 14 == CHOICES[1] and R == list(range(1, 28, 2))
# --- solution 1 ---
assert all(x % 2 == 1 and x % 8 == 1 for x in L)
assert [b * b - a * a for a, b in ((1, 3), (3, 5), (5, 7))] == [8, 16, 24]
assert 7 * 7 - 5 * 5 == 4 * 6 == 24
for r in range(1, 400, 2):                                   # ring = 4 strips of 1 x (r + 1), a multiple of 8
    assert (r + 2) ** 2 - r * r == 4 * (r + 1) and (4 * (r + 1)) % 8 == 0 and (r * r) % 8 == 1
ring = {(x, y) for x in range(7) for y in range(7)} - {(x, y) for x in range(1, 6) for y in range(1, 6)}
strips = [{(x, 0) for x in range(6)}, {(6, y) for y in range(6)}, {(x, 6) for x in range(1, 7)}, {(0, y) for y in range(1, 7)}]
assert set().union(*strips) == ring and sum(map(len, strips)) == len(ring) == 24   # pinwheel of four 1x6 strips
assert 27 * 27 == 729 <= 793 < 841 == 29 * 29
assert len([(a, a + 1) for a in range(1, 28, 2)]) == 28 // 2 == 14
# --- solution 2 ---
assert [x - 1 for x in L[:3]] == [0, 8, 16] and 9 * 9 - 1 == 80 == 8 * 10
assert 8 * 9 + 1 * 8 == 80                                   # bottom block 8x9 + strip 1x8 -> 8x10
for r in range(1, 400):
    assert r * r - 1 == (r - 1) * (r + 1)
    if r % 2:
        assert {(r - 1) % 4, (r + 1) % 4} == {0, 2} and (r * r - 1) % 8 == 0
    else:
        assert (r - 1) % 2 == (r + 1) % 2 == 1 and (r * r - 1) % 2 == 1
# --- traps ---
assert len([r for r in R if r != 1]) == 13 == CHOICES[0]
assert len(range(1, 30, 2)) == 15 == CHOICES[2] and 29 * 29 > L[-1]
assert R[-1] == 27 == CHOICES[3]
assert len([r for r in range(1, 100) if r * r <= L[-1]]) == 28 == CHOICES[4] and 28 * 28 == 784
assert not any(r % 2 == 0 for r in R)
# --- variant: step 4, 120 terms ---
V, W = roots_in(4, 120)
assert V[:4] == [1, 5, 9, 13] and 119 * 4 == 476 and V[-1] == 477
assert len(W) == 11 == 22 // 2 and W == list(range(1, 22, 2)) and all(x % 2 for x in V)
assert 21 * 21 == 441 <= 477 < 529 == 23 * 23
# --- even numbers take turns being multiples of four ---
assert all((e % 4 == 0) != ((e + 2) % 4 == 0) for e in range(0, 400, 2))
print("ok: 14 (B), variant 11")
