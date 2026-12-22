"""Checks for 2026-12-21-half-are-squares-37 (amc_practice_amc10_number_theory_template:c4-117)."""
P = 37
R = range(P)

# Brute force: pairs (x, y), 0..36, with 37 | x^2 - y^3
pairs = [(x, y) for x in R for y in R if (x * x - y ** 3) % P == 0]
assert len(pairs) == 37
choices = [18, 19, 36, 37, 73]
assert choices.index(37) == 3  # choice D = correct_index 3
assert P * P == 1369

# y = 0 forces x = 0
assert [x for x in R if (x * x) % P == 0] == [0]

# The squares club: 18 nonzero squares, each hit by exactly two x
club = sorted({x * x % P for x in range(1, P)})
assert len(club) == 18
assert club == [1, 3, 4, 7, 9, 10, 11, 12, 16, 21, 25, 26, 27, 28, 30, 33, 34, 36]
for s in club:
    roots = [x for x in range(1, P) if x * x % P == s]
    assert len(roots) == 2 and roots[0] + roots[1] == P
# x and 37 - x square to the same remainder
assert all(x * x % P == (P - x) ** 2 % P for x in R)

# Partner (inverse): 2 * 19 = 38 = 37 + 1; every nonzero number has one
assert 2 * 19 == 38 and 38 % P == 1
assert all(any(a * b % P == 1 for b in range(1, P)) for a in range(1, P))

# club * club in club; non-club * nonzero square not in club
for a in club:
    for b in club:
        assert a * b % P in club
nonclub = [y for y in range(1, P) if y not in club]
for y in nonclub:
    for s in range(1, P):
        assert y * s * s % P not in club
# y^3 in club exactly when y in club (y nonzero)
for y in range(1, P):
    assert (y ** 3 % P in club) == (y in club)

# Examples on screen
assert 2 not in club and 2 ** 3 == 8 and 8 not in club
assert 3 in club and 3 ** 3 == 27 and 27 in club
assert [x for x in R if x * x % P == 27] == [8, 29]
assert 8 * 8 == 64 == 27 + 37

# Solution 1 count
good_y = [y for y in range(1, P) if y ** 3 % P in club]
assert len(good_y) == 18 and good_y == club
assert 18 * 2 + 1 == 37

# Solution 2: recipe (t^3, t^2), t = 1..36
recipe = {(t ** 3 % P, t * t % P) for t in range(1, P)}
assert len(recipe) == 36  # no repeats
assert all((x * x - y ** 3) % P == 0 for x, y in recipe)
assert recipe | {(0, 0)} == set(pairs)  # catches every answer
assert (2 ** 3, 2 ** 2) == (8, 4) and 8 ** 2 == 4 ** 3 == 64
# t = x * partner(y) gives back the pair
inv = {a: next(b for b in range(1, P) if a * b % P == 1) for a in range(1, P)}
for x, y in pairs:
    if y:
        t = x * inv[y] % P
        assert t * t % P == y and t ** 3 % P == x
# minus t flips the sign of t^3 (37 is odd, t^3 nonzero)
for t in range(1, P):
    assert (P - t) ** 3 % P == (P - t ** 3 % P) % P != t ** 3 % P

# Traps
assert 18 == len(good_y)          # A: good y once each
assert 18 + 1 == 19               # B: one x per good y, plus (0,0)
assert 18 * 2 == 36               # C: forgot (0,0)
assert 0 % P == 0
assert 36 * 2 + 1 == 73           # E: every nonzero y^3 a square

# Variant: 13, x^2 - y^5, 0..12 -> 13
Q = 13
v = [(x, y) for x in range(Q) for y in range(Q) if (x * x - y ** 5) % Q == 0]
assert len(v) == 13
club13 = sorted({x * x % Q for x in range(1, Q)})
assert club13 == [1, 3, 4, 9, 10, 12]
for y in range(1, Q):
    assert (y ** 5 % Q in club13) == (y in club13)
    assert y ** 5 == y * (y * y) ** 2
assert 6 * 2 == 12 and 12 + 1 == 13
print("all checks passed")
