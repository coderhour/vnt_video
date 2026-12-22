"""Checks for 2026-12-22-six-fourth-no-common-factor (amc_practice_amc10_mixed_template:c1-379)."""
from math import gcd, comb
from itertools import product, permutations


def triples(n):
    out = []
    for a in range(1, n + 1):
        if n % a:
            continue
        for b in range(1, n // a + 1):
            if (n // a) % b:
                continue
            out.append((a, b, n // a // b))
    return out


def g3(t):
    return gcd(gcd(t[0], t[1]), t[2])


N = 6 ** 4
assert N == 1296
allt = triples(N)
good = [t for t in allt if g3(t) == 1]
assert len(allt) == 225
assert len(good) == 144
choices = [81, 144, 196, 216, 225]
assert choices.index(len(good)) == 1  # correct_index 1

# ordered example on screen: (16, 81, 1) and (81, 16, 1) are both counted
assert (16, 81, 1) in good and (81, 16, 1) in good
# example built from splits: twos (4,0,0), threes (0,3,1)
assert (16, 27, 3) in good and 16 * 27 * 3 == N

# Solution 1: splits of 4 into 3 ordered parts (with zeros)
splits = [s for s in product(range(5), repeat=3) if sum(s) == 4]
assert len(splits) == comb(6, 2) == 15
shape = lambda s: tuple(sorted(s, reverse=True))
by_shape = {}
for s in splits:
    by_shape.setdefault(shape(s), []).append(s)
assert {k: len(v) for k, v in by_shape.items()} == {(4, 0, 0): 3, (3, 1, 0): 6, (2, 2, 0): 3, (2, 1, 1): 3}
ok = [s for s in splits if min(s) == 0]
assert len(ok) == 3 + 6 + 3 == 12
assert 12 * 12 == 144

# Solution 2: inclusion-exclusion
even_all = [t for t in allt if all(x % 2 == 0 for x in t)]
three_all = [t for t in allt if all(x % 3 == 0 for x in t)]
six_all = [t for t in allt if all(x % 6 == 0 for x in t)]
assert len(even_all) == 3 * 15 == 45
assert len(three_all) == 45
assert len(six_all) == 3 * 3 == 9
assert 225 - 45 - 45 == 135 and 135 + 9 == 144
assert 144 * 2 > 225  # "most" of the triples (hook payoff)

# Traps
assert 15 ** 2 == 225                      # E: ignore gcd rule
assert 225 - 9 == 216                      # D: only remove gcd multiple of 6
assert 14 ** 2 == 196 and 15 - 1 == 14     # C: remove one arrangement of (2,1,1) only
assert 9 ** 2 == 81 and 12 - 3 == 9        # A: forget the (4,0,0) splits
assert len(by_shape[(3, 1, 0)]) + len(by_shape[(2, 2, 0)]) == 9

# Variant: abc = 400 = 2^4 * 5^2, gcd 1 -> 72
V = 400
assert V == 2 ** 4 * 5 ** 2
vall = triples(V)
vgood = [t for t in vall if g3(t) == 1]
assert len(vgood) == 72
five_splits = [s for s in product(range(3), repeat=3) if sum(s) == 2]
assert len(five_splits) == 6 and all(min(s) == 0 for s in five_splits)
assert sorted(map(shape, five_splits)).count((2, 0, 0)) == 3
assert sorted(map(shape, five_splits)).count((1, 1, 0)) == 3
assert 12 * 6 == 72
print("all checks pass: answer 144, variant 72")
