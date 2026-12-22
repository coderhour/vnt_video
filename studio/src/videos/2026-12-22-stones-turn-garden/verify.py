"""Checks for 2026-12-22-stones-turn-garden (amc_practice_amc10_mock_test_template:c1-628).
8 spots around a circle, 3 red, 3 blue, 2 green; rotations are the same. Answer 70 (choice B)."""
from itertools import permutations
from math import comb, factorial


def arrangements(counts):
    s = "".join(c * k for c, k in counts.items())
    return set(permutations(s))


def turns(a):
    return [a[k:] + a[:k] for k in range(len(a))]


def classes(arrs, flips=False):
    seen, n = set(), 0
    for a in arrs:
        if a in seen:
            continue
        n += 1
        orbit = set(turns(a))
        if flips:
            orbit |= set(turns(a[::-1]))
        seen |= orbit
    return n


Q = {"R": 3, "B": 3, "G": 2}
fixed = arrangements(Q)
assert len(fixed) == 560 == comb(8, 3) * comb(5, 3) == factorial(8) // (6 * 6 * 2)
assert comb(8, 3) == 56 and comb(5, 3) == 10

# no turn except the full turn keeps any arrangement the same
for a in fixed:
    assert sum(1 for k in range(1, 8) if a[k:] + a[:k] == a) == 0
# every orbit has exactly 8 members
assert all(len(set(turns(a))) == 8 for a in fixed)

answer = classes(fixed)
assert answer == 70 == 560 // 8
choices = [35, 70, 80, 140, 560]
assert choices.index(answer) == 1  # correct_index 1

# Solution 1 reasoning: a turn by k steps that fixes a pattern makes it repeat in gcd(k,8)-long blocks:
# 8/gcd copies = 2, 4 or 8 equal copies -> every colour count is a multiple of 2 (even).
from math import gcd
for k in range(1, 8):
    assert (8 // gcd(k, 8)) in (2, 4, 8)

# Solution 2: place the greens first. Gaps (stones between greens) split 6 = a + b.
gap_total = 0
for a in range(0, 4):
    b = 6 - a
    fills = comb(6, 3)  # 3 reds among the 6 other spots
    assert fills == 20
    if a != b:
        gap_total += fills  # turn so the short gap runs clockwise: fixed uniquely
    else:
        # half turn swaps the two 3-gaps; a fill is kept only if both gaps match -> reds even: never
        half_fixed = sum(1 for reds in __import__("itertools").combinations(range(6), 3)
                         if sorted((r + 3) % 6 for r in reds) == sorted(reds))
        assert half_fixed == 0
        gap_total += fills // 2
assert gap_total == 60 + 10 == 70
# brute-force the gap split: count classes by green gap
by_gap = {}
seen = set()
for a in fixed:
    if a in seen:
        continue
    seen |= set(turns(a))
    g = [i for i, c in enumerate(a) if c == "G"]
    d = (g[1] - g[0] - 1)
    key = tuple(sorted((d, 6 - d)))
    by_gap[key] = by_gap.get(key, 0) + 1
assert by_gap == {(0, 6): 20, (1, 5): 20, (2, 4): 20, (3, 3): 10}, by_gap

# Traps
assert factorial(7) // (6 * 6 * 1) == 140  # one green fixed on top, arrange other 7 -> each pattern twice
assert 140 // 2 == 70
assert 560 // 7 == 80 and 560 % 7 == 0  # dividing by 7 instead of 8
assert 560 // 16 == 35  # dividing by 16 as if flips counted too
with_flips = classes(fixed, flips=True)
print("with flips allowed (not asked):", with_flips)
assert with_flips != 35  # 35 is not even right for flips: some patterns are their own mirror

# Variant: 8 spots, 5 red, 2 blue, 1 green
V = {"R": 5, "B": 2, "G": 1}
vf = arrangements(V)
assert len(vf) == 168 == 8 * comb(7, 2) and comb(7, 2) == 21
for a in vf:
    assert all(a[k:] + a[:k] != a for k in range(1, 8))
assert classes(vf) == 21 == 168 // 8
print("answer", answer, "variant", classes(vf), "OK")
