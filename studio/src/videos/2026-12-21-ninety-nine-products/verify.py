"""Verify amc_practice_amc8_number_theory_template:c1-476 and every number the narration states.
Remainder of 1x2 + 2x3 + ... + 99x100 divided by 9."""

S = lambda n: sum(k * (k + 1) for k in range(1, n + 1))

choices = [0, 3, 5, 6, 8]
correct_index = 1

# brute force
total = S(99)
assert total == 333300
ans = total % 9
assert ans == 3 and choices[correct_index] == ans
print("answer", ans, "= choice index", correct_index)

# question / asked: 99 terms
assert len(range(1, 100)) == 99

# Solution 1: term remainders
assert 1 * 2 == 2 and 2 * 3 == 6 and 3 * 4 == 12 and 12 % 9 == 3
assert 4 * 5 == 20 and 20 % 9 == 2
assert 30 % 9 == 3 and 42 % 9 == 6 and 56 % 9 == 2
assert 8 * 9 == 72 and 72 % 9 == 0 and 9 * 10 == 90 and 90 % 9 == 0
assert 10 * 11 == 110 and 110 % 9 == 2
assert 10 % 9 == 1 % 9 and 11 % 9 == 2 % 9
block = [(k * (k + 1)) % 9 for k in range(1, 10)]
assert block == [2, 6, 3, 2, 3, 6, 2, 0, 0]
# period 9 for all k
assert all((k * (k + 1)) % 9 == ((k + 9) * (k + 10)) % 9 for k in range(1, 200))
assert sum(block) == 24 and 24 == 2 * 9 + 6
assert 99 // 9 == 11 and 99 % 9 == 0
assert 11 * 6 == 66 and 66 - 7 * 9 == 3 and 7 * 9 == 63
# "add the terms' remainders instead" is valid
assert sum((k * (k + 1)) % 9 for k in range(1, 100)) % 9 == ans

# Solution 2: stacking pattern
assert 1 * 2 * 3 == 6
assert 1 * 2 + 2 * 3 == 8 and 3 * 8 == 24 == 2 * 3 * 4
assert 3 * 4 == 12 and 3 * 12 == 36 and 24 + 36 == 60 == 3 * 4 * 5
assert 3 * 4 * 5 - 2 * 3 * 4 == 3 * 4 * 3
for n in range(1, 200):
    assert 3 * S(n) == n * (n + 1) * (n + 2)
assert 3 * total == 99 * 100 * 101
assert 33 * 100 * 101 == 333300 == total
assert sum(map(int, str(333300))) == 12 == 3 + 3 + 3 + 3 and 12 % 9 == 3
assert 33 % 9 != 0

# Traps
assert 9 * 6 == 54 and 54 % 9 == 0                      # choice 0: nine blocks (bank note)
assert S(81) % 9 == 0                                    # nine full blocks really leave 0
assert (99 * 100 * 101) % 9 == 0                         # "99 is a multiple of 9" -> 0 before dividing by 3
assert 24 % 9 == 6 and S(9) % 9 == 6 and S(9) == 330     # choice 6: one block (bank note)
assert 100 * 101 == 10100 and 10100 % 9 == 2             # choice 5: one hundred terms
assert 66 + 2 == 68 and 68 % 9 == 5 and S(100) % 9 == 5
# choice 8: no slip above gives 8
assert 8 not in {54 % 9, 24 % 9, 68 % 9, (99 * 100 * 101) % 9}

# Variant: up to 49 x 50
v = S(49)
assert v == 41650 == 49 * 50 * 51 // 3
vans = v % 9
assert vans == 7
assert 49 == 5 * 9 + 4 and 5 * 9 == 45
assert 5 * 6 == 30 and block[:4] == [2, 6, 3, 2] and sum(block[:4]) == 13
assert 30 + 13 == 43 and 4 * 9 == 36 and 43 - 36 == 7
print("variant", vans)

# Recap rule: 3 x (1x2 + ... + n(n+1)) = n(n+1)(n+2) checked above for n < 200
print("all checks pass")
