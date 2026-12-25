"""Verify c2-272 (6 squares, 3 colors, neighbors differ, ends differ), the variant (5 squares, 5 colors) and every spoken number."""
from itertools import product


def rows(n, k=3):
    return [c for c in product(range(k), repeat=n) if all(a != b for a, b in zip(c, c[1:]))]


ALL = {n: rows(n) for n in range(2, 7)}
GOOD = {n: [c for c in ALL[n] if c[0] != c[-1]] for n in ALL}
BAD = {n: [c for c in ALL[n] if c[0] == c[-1]] for n in ALL}
choices, correct_index = [30, 64, 66, 90, 96], 2
assert len(GOOD[6]) == 66 == choices[correct_index]

# intro row: neighbors fine, ends match; asked: changing the last square of the good example gives that very row
R, B, G = range(3)
assert (R, B, G, R, B, R) in BAD[6]
assert (R, B, G, R, B, G) in GOOD[6]

# solution 1
assert len(ALL[6]) == 3 * 2 ** 5 == 96
for n in range(4, 7):                       # cover the last square: bad rows of n <-> good rows of n - 1
    assert sorted(c[:-1] for c in BAD[n]) == sorted(GOOD[n - 1])
    assert all(c[-2] != c[0] for c in BAD[n])
    assert len(GOOD[n]) == len(ALL[n]) - len(GOOD[n - 1])
assert len(GOOD[3]) == 3 * 2 * 1 == 6 and all(len(set(c)) == 3 for c in GOOD[3])
assert (len(ALL[4]), len(GOOD[4])) == (24, 18) and 3 * 2 ** 3 == 24
assert (len(ALL[5]), len(GOOD[5])) == (48, 30)
assert 96 - 30 == 66

# solution 2: first square red; (ends in red, doesn't)
T = {n: (sum(c[0] == R == c[-1] for c in ALL[n]), sum(c[0] == R != c[-1] for c in ALL[n])) for n in ALL}
assert [T[n] for n in range(2, 7)] == [(0, 2), (2, 2), (2, 6), (6, 10), (10, 22)]
for n in range(3, 7):
    r, x = T[n - 1]
    assert T[n] == (x, 2 * r + x)
assert 22 * 3 == 66
for s in range(3):                          # every starting color gives the same count
    assert sum(c[0] == s for c in GOOD[6]) == 22

# traps
assert len(ALL[6]) == choices[4]            # ends rule forgotten (bank note)
assert len(BAD[6]) == choices[0] == 30      # the rows thrown away
assert 2 ** 6 == choices[1]                 # two choices for all six
last = {len({c[5] for c in GOOD[6] if c[:5] == p[:5]}) for p in GOOD[6]}
assert last == {1, 2}                       # last square: sometimes just one choice
assert 96 - choices[3] == 6 != len(BAD[6])  # 90 would need only six bad rows

# variant: 5 squares, 5 colors (not the 7-triangle ring of 2026-12-24-hexagon-six-slices)
A5 = {n: rows(n, 5) for n in (3, 4, 5)}
G5 = {n: [c for c in A5[n] if c[0] != c[-1]] for n in A5}
for n in (4, 5):                            # each bad row hides a good row one square shorter
    assert sorted(c[:-1] for c in A5[n] if c[0] == c[-1]) == sorted(G5[n - 1])
assert len(G5[3]) == 5 * 4 * 3 == 60 and all(len(set(c)) == 3 for c in G5[3])
assert len(A5[4]) == 5 * 4 * 4 * 4 == 320 and len(G5[4]) == 320 - 60 == 260
assert len(A5[5]) == 4 * 320 == 1280 and len(G5[5]) == 1280 - 260 == 1020
assert 1020 not in choices + [84, 260, 630, 126, 240, 258]    # not a parent's or sibling's result
print("OK: 66 (choice C) = 96 - 30 = 22 * 3; variant 1020 = 1280 - 260")
