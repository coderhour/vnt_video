"""Verify 2026-11-17-box-volume-area (amc_practice_amc8_mock_test_template:c2-624).

A box has whole-number edges, shortest edge 4, and volume = surface area. How many boxes?
Choices 1, 2, 3, 4, 5; correct_index 2 -> 3.
"""

CHOICES = [1, 2, 3, 4, 5]
CORRECT_INDEX = 2


def vol(a, b, c):
    return a * b * c


def area(a, b, c):
    return 2 * (a * b + a * c + b * c)


def boxes(a, limit=2000):
    """Brute force: boxes a <= b <= c (a is the shortest edge) with V == SA."""
    return [(a, b, c) for b in range(a, limit) for c in range(b, limit) if vol(a, b, c) == area(a, b, c)]


# --- the answer, by brute force -------------------------------------------------------------
main = boxes(4)
print("boxes with shortest edge 4:", main)
assert main == [(4, 5, 20), (4, 6, 12), (4, 8, 8)]
assert len(main) == CHOICES[CORRECT_INDEX] == 3
# The bound is safe: c = 4b/(b-4) <= 20 for every b >= 5, so limit 2000 misses nothing.

# The hook check line: 4 x 5 x 20 -> 400 both ways; faces 20, 80, 100.
assert vol(4, 5, 20) == 400 and (4 * 5, 4 * 20, 5 * 20) == (20, 80, 100) and 2 * (20 + 80 + 100) == 400
assert vol(4, 6, 12) == area(4, 6, 12) == 288
assert vol(4, 8, 8) == area(4, 8, 8) == 256

# --- Solution 1: algebra steps and the try-each-b table -------------------------------------
for b in range(4, 60):
    for c in range(b, 200):
        # 4bc = 2(4b + 4c + bc)  <=>  2bc = 4b + 4c + bc  <=>  bc = 4b + 4c
        assert (4 * b * c == 2 * (4 * b + 4 * c + b * c)) == (2 * b * c == 4 * b + 4 * c + b * c) == (b * c == 4 * b + 4 * c)

# b = 4: left 4c, right 16 + 4c -> never equal
assert all(4 * c != 16 + 4 * c for c in range(1, 100))
# b = 5: 5c = 20 + 4c -> c = 20 ; b = 6: 6c = 24 + 4c -> 2c = 24 -> c = 12
assert 5 * 20 == 20 + 4 * 20 and 6 * 12 == 24 + 4 * 12 and 2 * 12 == 24
# b = 7: 7c = 28 + 4c -> 3c = 28, not whole
assert 28 % 3 != 0
# b = 8: 8c = 32 + 4c -> 4c = 32 -> c = 8
assert 4 * 8 == 32 and 8 * 8 == 32 + 4 * 8
# Stop rule: b <= c gives 4b + 4c <= 8c; b >= 9 gives bc >= 9c > 8c, so no solution with 9 <= b <= c.
for b in range(9, 300):
    for c in range(b, 300):
        assert 4 * b + 4 * c <= 8 * c < 9 * c <= b * c
# b = 9 example: 9c = 36 + 4c -> 5c = 36, c = 7.2 < 9
assert 36 / 5 < 9

# --- Solution 2: the rectangle picture ------------------------------------------------------
for b in range(4, 60):
    for c in range(4, 60):
        strips_minus_overlap = 4 * b + 4 * c - 16
        leftover = (b - 4) * (c - 4)
        assert b * c == strips_minus_overlap + leftover
        assert (b * c == 4 * b + 4 * c) == (leftover == 16)
pairs16 = [(d, 16 // d) for d in range(1, 17) if 16 % d == 0 and d <= 16 // d]
assert pairs16 == [(1, 16), (2, 8), (4, 4)]
assert [(d + 4, e + 4) for d, e in pairs16] == [(5, 20), (6, 12), (8, 8)]
# b = 4 makes the leftover 0 wide, so its area is 0, not 16
assert (4 - 4) * 100 == 0

# --- Traps ----------------------------------------------------------------------------------
# A = 1: only trying b = c: c*c = 8c -> c = 8, one box
assert [c for c in range(4, 200) if c * c == 8 * c] == [8]
# B = 2: missing the 4 x 4 split (equal parts) -> 2 boxes
assert len([p for p in pairs16 if p[0] != p[1]]) == 2
# D = 4: letting b - 4 be 1, 2, 4 or 8 -> b - 4 = 8 gives b = 12, c = 6, the 6 x 12 box again
proper = [d for d in range(1, 16) if 16 % d == 0]
assert proper == [1, 2, 4, 8] and len(proper) == 4
assert (8 + 4, 16 // 8 + 4) == (12, 6)
# E = 5: both orders: (1,16), (16,1), (2,8), (8,2), (4,4)
ordered = [(d, 16 // d) for d in range(1, 17) if 16 % d == 0]
assert ordered == [(1, 16), (2, 8), (4, 4), (8, 2), (16, 1)] and len(ordered) == 5
# Every wrong choice is explained and differs from the answer
assert sorted({1, 2, 4, 5} | {3}) == CHOICES

# --- Variant: shortest edge 3 ---------------------------------------------------------------
var = boxes(3)
print("boxes with shortest edge 3:", var)
assert var == [(3, 7, 42), (3, 8, 24), (3, 9, 18), (3, 10, 15), (3, 12, 12)]
assert len(var) == 5
for b in range(3, 60):
    for c in range(b, 200):
        # 3bc = 2(3b + 3c + bc) <=> 3bc = 6b + 6c + 2bc <=> bc = 6b + 6c <=> (b-6)(c-6) = 36
        e1 = 3 * b * c == 2 * (3 * b + 3 * c + b * c)
        assert e1 == (3 * b * c == 6 * b + 6 * c + 2 * b * c) == (b * c == 6 * b + 6 * c) == ((b - 6) * (c - 6) == 36)
        # b <= 6 is impossible: bc <= 6c < 6b + 6c
        if b <= 6:
            assert b * c <= 6 * c < 6 * b + 6 * c
pairs36 = [(d, 36 // d) for d in range(1, 37) if 36 % d == 0 and d <= 36 // d]
assert pairs36 == [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)]
assert [(d + 6, e + 6) for d, e in pairs36] == [(7, 42), (8, 24), (9, 18), (10, 15), (12, 12)]
assert vol(3, 7, 42) == area(3, 7, 42) == 882
assert vol(3, 12, 12) == area(3, 12, 12) == 432

print("all checks pass: answer 3 (choice C), variant 5")
