"""Verify 2026-11-18-area-three-perimeter (amc_practice_amc8_number_theory_template:c1-999).

Whole-number rectangle, area = 3 x perimeter. How many rectangles (a x b same as b x a)?
Choices: 4, 5, 6, 8, 9; correct_index 1 (5).
"""
CHOICES = [4, 5, 6, 8, 9]
CORRECT_INDEX = 1


def rects(k, limit=2000):
    """All a <= b with a*b == k * perimeter, brute force."""
    return [(a, b) for a in range(1, limit) for b in range(a, limit) if a * b == k * 2 * (a + b)]


R = rects(3)
assert R == [(7, 42), (8, 24), (9, 18), (10, 15), (12, 12)], R
answer = len(R)
assert answer == 5 and CHOICES[CORRECT_INDEX] == answer
print("answer:", answer, "-> choice", "ABCDE"[CORRECT_INDEX], R)
# brute-force limit is safe: from (a-6)(b-6)=36, b <= 42
assert max(b for _, b in R) == 42

# asked: 3 * perimeter = 6a + 6b
for a, b in R:
    assert 3 * (2 * a + 2 * b) == 6 * a + 6 * b == a * b

# Solution 1: bounds 7 <= a <= 12
for a in range(1, 7):          # a <= 6  ->  ab <= 6b < 6a + 6b
    for b in range(a, 500):
        assert a * b <= 6 * b < 6 * a + 6 * b
for a in range(13, 200):       # b >= a  ->  6a + 6b <= 12b < ab
    for b in range(a, 500):
        assert 6 * a + 6 * b <= 12 * b < a * b
table = {}
for a in range(7, 13):
    num, den = 6 * a, a - 6
    table[a] = (num, den, num / den if num % den == 0 else None)
assert table == {7: (42, 1, 42), 8: (48, 2, 24), 9: (54, 3, 18), 10: (60, 4, 15),
                 11: (66, 5, None), 12: (72, 6, 12)}, table
# check 7 x 42
assert 7 * 42 == 294 and 2 * (7 + 42) == 98 and 3 * 98 == 294

# Solution 2: L-shape = 6a + 6b - 36 = ab - 36, leftover corner (a-6)(b-6) = 36
assert 6 * 6 == 36
for a, b in R:
    assert 6 * a + 6 * b - 36 == a * b - 36
    assert (a - 6) * (b - 6) == 36
pairs = [(d, 36 // d) for d in range(1, 37) if 36 % d == 0 and d <= 36 // d]
assert pairs == [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)]
assert [(p + 6, q + 6) for p, q in pairs] == R
# negative factor pairs impossible: sides >= 7 (sol 1); also |a-6|,|b-6| <= 5 gives product <= 25
assert all(a >= 7 for a, _ in R)

# Traps
divisors = [d for d in range(1, 37) if 36 % d == 0]
assert divisors == [1, 2, 3, 4, 6, 9, 12, 18, 36] and len(divisors) == 9           # E: every factor = ordered pairs
ordered = [(a, b) for a in range(1, 2000) for b in range(1, 2000) if a * b == 6 * (a + b)]
assert len(ordered) == 9                                                            # ... includes 7x42 and 42x7
assert (7, 42) in ordered and (42, 7) in ordered
assert len([r for r in R if r[0] != r[1]]) == 4                                     # A: square left out
assert len(R) + 1 == 6                                                              # C: 6x6 split counted twice
non_square = [r for r in R if r[0] != r[1]]
assert len(non_square) * 2 == 8 == len([o for o in ordered if o[0] != o[1]])       # D: both orders, no square
assert sorted([4, len(R), 6, 8, 9]) == sorted(CHOICES)

# Variant: area = 4 x perimeter -> (a-8)(b-8) = 64 -> 4 rectangles
V = rects(4)
assert V == [(9, 72), (10, 40), (12, 24), (16, 16)], V
assert 4 * 2 == 8 and 8 * 8 == 64
vpairs = [(d, 64 // d) for d in range(1, 65) if 64 % d == 0 and d <= 64 // d]
assert vpairs == [(1, 64), (2, 32), (4, 16), (8, 8)]
assert [(p + 8, q + 8) for p, q in vpairs] == V
for a, b in V:
    assert (a - 8) * (b - 8) == 64 and 4 * (2 * a + 2 * b) == 8 * a + 8 * b == a * b
print("variant:", len(V), V)

# Recap rule, general: area = n x perimeter  ->  (a-2n)(b-2n) = (2n)^2, and no negative pairs
for n in range(1, 8):
    for a, b in rects(n, 400):
        assert (a - 2 * n) * (b - 2 * n) == (2 * n) ** 2 and a > 2 * n
print("all checks passed")
