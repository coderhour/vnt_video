"""Checks for 2026-12-01-nine-around-no-threes (amc_practice_amc10_counting_template:c5-076).

1..9 around a circle (9 equally spaced spots); turns are the same, mirror images differ.
Count placements where no two neighbors sum to a multiple of 3.  Answer: 864 (choice C).
Run: python3 verify.py
"""
from itertools import permutations
from math import factorial
from collections import Counter

def good(p):
    n = len(p)
    return all((p[i] + p[(i + 1) % n]) % 3 for i in range(n))

# ---- brute force over all 9! placements at fixed spots ----
fixed = [p for p in permutations(range(1, 10)) if good(p)]
assert len(fixed) == 7776                      # choice E: turns counted as different

def canon_rot(p):
    return min(p[i:] + p[:i] for i in range(len(p)))
def canon_dih(p):
    r = p[::-1]
    return min(canon_rot(p), canon_rot(r))

rot_classes = {canon_rot(p) for p in fixed}
assert len(rot_classes) == 864                 # the answer, choice C
assert 7776 // 9 == 864
# no placement is fixed by a turn, so every class has exactly 9 members
from collections import Counter
assert set(Counter(canon_rot(p) for p in fixed).values()) == {9}
dih_classes = {canon_dih(p) for p in fixed}
assert len(dih_classes) == 432                 # choice B: mirror images also merged

# ---- Solution 1: pin 9 at the top ----
pinned = [p for p in fixed if p[0] == 9]
assert len(pinned) == 864
# runs between the multiples of 3 have lengths 1, 2, 3 (in clockwise order after 9: 6 orders)
def runs(p):
    i0 = [i for i, x in enumerate(p) if x % 3 == 0]
    return tuple((i0[(k + 1) % 3] - i0[k] - 1) % 9 for k in range(3))
orders = {runs(p) for p in pinned}
assert orders == {(1, 2, 3), (1, 3, 2), (2, 1, 3), (2, 3, 1), (3, 1, 2), (3, 2, 1)}
# every run is one remainder only; the long run (3) is all-1 or all-2
for p in pinned:
    i0 = [i for i, x in enumerate(p) if x % 3 == 0]
    for k in range(3):
        a, b = i0[k], i0[(k + 1) % 3]
        seg = [p[j % 9] for j in range(a + 1, a + 1 + (b - a - 1) % 9)]
        assert len({x % 3 for x in seg}) == 1
# 6 run orders x 2 (3 and 6 swap) x 2 (long run 1s or 2s) x 3! x 3! = 864
sol1 = 6 * 2 * 2 * factorial(3) * factorial(3)
assert sol1 == 864
# why runs must be 1,2,3: lengths a+b+c=6, each >=1, some runs total 3 (the 1s) and the rest 3 (the 2s)
gap_sets = set()
for a in range(1, 5):
    for b in range(1, 5):
        c = 6 - a - b
        if c < 1: continue
        L = [a, b, c]
        if any(sum(L[i] for i in range(3) if m >> i & 1) == 3 for m in range(8)):
            gap_sets.add(tuple(sorted(L)))
assert gap_sets == {(1, 2, 3)}
# 1+1+4 and 2+2+2 fail
# ---- Solution 2: colour patterns first ----
def pattern(p):
    return tuple(x % 3 for x in p)
pats_fixed = {pattern(p) for p in fixed}
assert len(pats_fixed) == 36                   # at fixed spots: 9 turns x 2 orders x 2 colours
pats_up_to_turn = {canon_rot(pt) for pt in pats_fixed}
assert len(pats_up_to_turn) == 4               # the "only four patterns" hook fact
assert 4 * factorial(3) ** 3 == 864 and factorial(3) ** 3 == 216
assert 36 * 216 == 7776
# each pattern up to turns, anchored by its long run, is filled 216 ways
per_pattern = Counter(canon_rot(pattern(c)) for c in rot_classes)
assert sorted(per_pattern.values()) == [216, 216, 216, 216]
# patterns with 9 pinned at top (position 0 is remainder 0): 6 orders x 2 colours = 12; 12 x 2 (3,6 swap) x 36 = 864
assert len({pattern(p) for p in pinned}) == 12

# ---- Traps ----
assert 864 // 2 == 432          # B: mirror images merged too (no placement is its own mirror)
assert all(canon_rot(p[::-1]) != canon_rot(p) for p in pinned)  # no placement equals its own mirror
assert 2 * 2 * 2 * 36 == 288    # A: pin 9, then also treat the run order as a circle (2 orders instead of 6)
assert 864 // 3 == 288
assert 6 * 2 * 2 * 2 * 36 == 1728  # D: extra x2 for "clockwise or counterclockwise" (the 6 orders already hold both)
assert 864 * 2 == 1728
assert 9 * 864 == 7776          # E: forgot that turns are the same

# ---- Variant: 1..8 around 8 equally spaced spots, same rules ----
def count_rot(n):
    fx = [p for p in permutations(range(1, n + 1)) if good(p)]
    return len(fx), len({canon_rot(p) for p in fx}), len([p for p in fx if p[0] == n])
fx8, rot8, pin8 = count_rot(8)
assert rot8 == 72 and pin8 == 72 and fx8 == 8 * 72
# pin 3 (or 6): the two multiples of 3 split 6 spots into two runs of 3 (1+5 / 2+4 can't split 3 and 3)
assert 2 * factorial(3) * factorial(3) == 72    # 2 = which run gets the 1s; 6 is forced opposite
print("all checks pass: answer 864 (C); variant 72")
