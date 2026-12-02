"""Verify c1-696: 6 seats round table, 3 hat colors, no neighbors match. Run: python3 verify.py"""
from itertools import product

def ok_circle(c):
    n = len(c)
    return all(c[i] != c[(i + 1) % n] for i in range(n))

def ok_row(c):
    return all(c[i] != c[i + 1] for i in range(len(c) - 1))

def circle(n, k):
    return sum(ok_circle(c) for c in product(range(k), repeat=n))

def row(n, k):
    return sum(ok_row(c) for c in product(range(k), repeat=n))

choices = [48, 64, 66, 96, 729]
correct_index = 2
ans = circle(6, 3)
assert ans == 66 == choices[correct_index]

# Solution 1: odd seats (1,3,5 -> idx 0,2,4) first
cases = {1: [0, 0], 2: [0, 0], 3: [0, 0]}  # distinct colors -> [patterns, colorings]
for odd in product(range(3), repeat=3):
    d = len(set(odd))
    cases[d][0] += 1
    # even seats: 2 between 1,3; 4 between 3,5; 6 between 5,1
    ways = 1
    for a, b in [(odd[0], odd[1]), (odd[1], odd[2]), (odd[2], odd[0])]:
        ways *= 3 - len({a, b})
    cases[d][1] += ways
    if d == 2:  # exactly one matching pair among the three gaps
        assert sum(a == b for a, b in [(odd[0], odd[1]), (odd[1], odd[2]), (odd[2], odd[0])]) == 1
assert cases[1] == [3, 24] and 3 * 2 * 2 * 2 == 24
assert cases[2] == [18, 36] and 3 * 2 * 3 == 18 and 18 * 2 == 36
assert cases[3] == [6, 6] and 3 * 2 * 1 == 6
assert 24 + 36 + 6 == 66

# Solution 2: row minus ends-match; glue -> circle of n-1
assert row(6, 3) == 96 == 3 * 2 ** 5
ends_match = sum(ok_row(c) and c[0] == c[-1] for c in product(range(3), repeat=6))
assert ends_match == 30 == circle(5, 3)
assert circle(3, 3) == 6 == 3 * 2 * 1
assert row(4, 3) == 24 and circle(4, 3) == 18 == 24 - 6
assert row(5, 3) == 48 and circle(5, 3) == 30 == 48 - 18
assert 96 - 30 == 66
for n in range(4, 9):  # chain rule holds generally
    assert circle(n, 3) == row(n, 3) - circle(n - 1, 3)

# Traps (as spoken)
assert row(6, 3) == 96                  # D: table treated as a row
assert 3 ** 6 == 729 == 3 ** 6          # E: ignore neighbor rule
assert 2 ** 6 == 64                     # B: every seat two choices, even seat one
assert 3 * 2 ** 4 * 1 == 48             # A: last seat always only one choice
# "seat six can have two choices, when seats one and five match"
for c in product(range(3), repeat=5):
    if ok_row(c):
        n6 = sum(1 for x in range(3) if x != c[4] and x != c[0])
        assert n6 == (2 if c[0] == c[4] else 1)

# Variant: 4 seats, 4 colors
v = circle(4, 4)
assert v == 84
same = sum(1 for a, b in product(range(4), repeat=2) if a == b)
diff = 16 - same
assert same == 4 and diff == 12 == 4 * 3
assert 4 * 3 * 3 == 36 and 12 * 2 * 2 == 48 and 12 * 4 == 48 and 36 + 48 == 84
# brute force of the case split
s = sum(ok_circle(c) for c in product(range(4), repeat=4) if c[0] == c[2])
d = sum(ok_circle(c) for c in product(range(4), repeat=4) if c[0] != c[2])
assert (s, d) == (36, 48)

# Figure: no lengths on the figure (round table, seats only), nothing to scale-check.
print("all checks pass: answer", ans, "variant", v)
