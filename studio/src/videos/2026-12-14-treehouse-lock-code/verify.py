"""Verify c1-099 (4-letter codes from A-D, neighbors differ, first != last) and every spoken number."""
from itertools import product


def codes(k, n=4, ring=True):
    out = []
    for c in product(range(k), repeat=n):
        if any(c[i] == c[i + 1] for i in range(n - 1)):
            continue
        if ring and c[0] == c[-1]:
            continue
        out.append(c)
    return out


choices = [24, 72, 81, 84, 108]
correct_index = 3
ans = len(codes(4))
assert ans == 84 == choices[correct_index]

# asked: examples ABAC allowed, ABCA not allowed
A, B, C, D = range(4)
assert (A, B, A, C) in codes(4)
assert (A, B, C, A) not in codes(4)
assert (A, B, C, A) in codes(4, ring=False)

# Solution 1: split on letter 3 == letter 1
case1 = [c for c in codes(4) if c[2] == c[0]]
case2 = [c for c in codes(4) if c[2] != c[0]]
assert len(case1) == 4 * 3 * 1 * 3 == 36
assert len(case2) == 4 * 3 * 2 * 2 == 48
assert 36 + 48 == 84
# examples: after A,B,A the 4th has 3 choices; after A,B,C the 4th has 2 choices (B or D)
assert sum(1 for c in codes(4) if c[:3] == (A, B, A)) == 3
assert sorted(c[3] for c in codes(4) if c[:3] == (A, B, C)) == [B, D]

# Solution 2: complement
row = codes(4, ring=False)
assert len(row) == 4 * 3 * 3 * 3 == 108
bad = [c for c in row if c[0] == c[-1]]
assert len(bad) == 4 * 3 * 2 == 24
assert all(len(set(c[:3])) == 3 for c in bad)
assert 108 - 24 == 84

# Traps (as spoken)
assert 4 * 3 * 2 * 1 == 24  # all four different (bank note)
assert len([c for c in product(range(4), repeat=4) if len(set(c)) == 4]) == 24
assert 4 * 3 * 3 * 3 == 108  # ignore first/last rule (bank note)
assert 4 * 3 * 3 * 2 == 72  # "last letter always two choices"
assert 3 ** 4 == 81  # "every letter three choices"
assert 24 != 84 and 72 != 84 and 81 != 84 and 108 != 84

# Variant: letters A-E (5 letters), 4 spots, same rules
v = len(codes(5))
v1 = len([c for c in codes(5) if c[2] == c[0]])
v2 = len([c for c in codes(5) if c[2] != c[0]])
assert v1 == 5 * 4 * 1 * 4 == 80
assert v2 == 5 * 4 * 3 * 3 == 180
assert v == 80 + 180 == 260
assert len(codes(5, ring=False)) == 5 * 4 * 4 * 4 == 320
assert 5 * 4 * 3 == 60 and 320 - 60 == 260
assert v not in choices

# Chromatic polynomial cross-check of the cycle C4: (k-1)^4 + (k-1)
for k in range(2, 8):
    assert len(codes(k)) == (k - 1) ** 4 + (k - 1)

print("OK: answer 84 (choice D), cases 36 + 48, complement 108 - 24; variant 260 (80 + 180, 320 - 60)")
