"""Verify amc_practice_amc8_mock_test_template:c2-187 (perimeter 100, sides share no factor > 1)."""
from math import gcd

CHOICES = [8, 10, 12, 20, 25]
CORRECT_INDEX = 1


def rects(perimeter):
    """Unordered whole-number rectangles (a <= b) with the given perimeter and gcd(a, b) = 1."""
    half = perimeter // 2
    return [(a, half - a) for a in range(1, half // 2 + 1) if a <= half - a and gcd(a, half - a) == 1]


# --- main answer (brute force over every whole-number rectangle) ---
all_rects = [(a, b) for a in range(1, 100) for b in range(a, 100) if 2 * (a + b) == 100]
good = [(a, b) for a, b in all_rects if gcd(a, b) == 1]
assert good == rects(100)
assert len(all_rects) == 25                      # 25 splits, short side 1..25
assert [a for a, _ in good] == [1, 3, 7, 9, 11, 13, 17, 19, 21, 23]
assert len(good) == 10 == CHOICES[CORRECT_INDEX]

# --- facts the narration states ---
assert gcd(9, 14) == 1 and gcd(9, 12) == 3       # "nine and fourteen share nothing; nine and twelve share three"
assert 2 * 5 * 5 == 50 and 50 % 3 != 0          # 50 = 2 x 5 x 5, 3 does not divide it
# any common factor of a and b divides a + b = 50
for a, b in all_rects:
    g = gcd(a, b)
    assert 50 % g == 0
    assert g == gcd(a, 50)
# every common factor > 1 of 50 contains a 2 or a 5
assert all(d % 2 == 0 or d % 5 == 0 for d in range(2, 51) if 50 % d == 0)
assert [d for d in range(2, 51) if 50 % d == 0] == [2, 5, 10, 25, 50]
evens = [a for a in range(1, 26) if a % 2 == 0]
assert evens == list(range(2, 25, 2)) and len(evens) == 12   # "two, four, ... twenty-four: twelve rows"
assert all((50 - a) % 2 == 0 for a in evens)
odd_rows = [a for a in range(1, 26) if a % 2]
assert len(odd_rows) == 13 == 25 - 12
odd_fives = [a for a in odd_rows if a % 5 == 0]
assert odd_fives == [5, 15, 25] and 13 - 3 == 10
assert gcd(15, 35) == 5 and gcd(25, 25) == 25 and gcd(5, 45) == 5
assert gcd(21, 29) == 1 and 21 == 3 * 7 and all(29 % p for p in range(2, 29))  # spot check

# Solution 2: numbers 1..49 coprime to 50, then pair a with 50 - a
odd_1_49 = [a for a in range(1, 50) if a % 2]
assert len(odd_1_49) == 25
odd5 = [a for a in odd_1_49 if a % 5 == 0]
assert odd5 == [5, 15, 25, 35, 45]
coprime = [a for a in range(1, 50) if gcd(a, 50) == 1]
assert len(coprime) == 20 == 25 - 5
assert 25 not in coprime                        # no a pairs with itself
assert all((50 - a) in coprime for a in coprime)
assert 7 in coprime and 43 in coprime and 7 + 43 == 50
assert 20 // 2 == 10

# --- traps ---
assert len(all_rects) == 25                                                  # E: never checked for a common factor
ordered = [(a, 50 - a) for a in range(1, 50) if gcd(a, 50 - a) == 1]
assert len(ordered) == 20                                                    # D: each rectangle counted twice
mult5 = [a for a in range(1, 26) if a % 5 == 0]
assert mult5 == [5, 10, 15, 20, 25] and 25 - 12 - 5 == 8                     # A: subtract 12 evens and 5 multiples of 5
assert [a for a in evens if a % 5 == 0] == [10, 20]                          #    10 and 20 crossed out twice
only_even_and_square = [a for a in range(1, 26) if a % 2 and a != 25]
assert len(only_even_and_square) == 12                                       # C: cross out only evens and the square
assert [a for a in only_even_and_square if gcd(a, 50 - a) > 1] == [5, 15]    #    5x45 and 15x35 sneak through

# --- variant: perimeter 42 ---
v_all = [(a, 21 - a) for a in range(1, 11)]
assert len(v_all) == 10 and 21 % 2 == 1                                      # short side 1..10, no square
assert 3 * 7 == 21
v_good = [a for a, b in v_all if gcd(a, b) == 1]
assert v_good == [a for a, _ in rects(42)] and len(rects(42)) == 6
v_out = [a for a, _ in v_all if a % 3 == 0 or a % 7 == 0]
assert v_out == [3, 6, 7, 9] and len(v_out) == 4
assert 10 - 4 == 6 == len(v_good)
assert 6 not in CHOICES                                                      # variant answer is not a choice value
assert any(a % 2 == 0 for a in v_good)                                       # even sides allowed this time
assert gcd(2, 19) == 1 and 2 + 19 == 21                                      # "two by nineteen shares nothing"

# off-scale check: the figure shows no numeric side lengths (only "a", "50 - a", perimeter 100) -> no ruler near 10
print("all checks pass: answer 10 (choice B), variant answer 6")
