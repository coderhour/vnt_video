"""Checks for 2026-12-01-commuting-shuffles (amc_practice_amc10_counting_template:c2-039)."""
from itertools import permutations
from collections import defaultdict

def comp(s, t):  # (s o t)(x) = s(t(x)), perms as tuples over 0..n-1
    return tuple(s[t[x]] for x in range(len(t)))

def shape(s):
    n, seen, parts = len(s), set(), []
    for i in range(n):
        if i in seen: continue
        L, j = 0, i
        while j not in seen:
            seen.add(j); j = s[j]; L += 1
        parts.append(L)
    return tuple(sorted(parts, reverse=True))

def commuting_pairs(n):
    P = list(permutations(range(n)))
    return sum(1 for s in P for t in P if comp(s, t) == comp(t, s)), P

# --- main question (n = 4) ---
total, P = commuting_pairs(4)
assert len(P) == 24 and total == 120
choices = [96, 105, 120, 144, 576]
assert choices.index(total) == 2  # correct_index 2

# Solution 1: shape table (count of shuffles, keepers each)
rows = defaultdict(lambda: [0, set()])
for s in P:
    k = sum(1 for t in P if comp(s, t) == comp(t, s))
    rows[shape(s)][0] += 1
    rows[shape(s)][1].add(k)
table = {sh: (c, ks) for sh, (c, ks) in rows.items()}
assert table == {(1, 1, 1, 1): (1, {24}), (2, 1, 1): (6, {4}), (2, 2): (3, {8}),
                 (3, 1): (8, {3}), (4,): (6, {4})}, table
assert 1 + 6 + 3 + 8 + 6 == 24
assert 1*24 + 6*4 + 3*8 + 8*3 + 6*4 == 120

# Key fact: tau commutes with sigma  <=>  sigma(a)=b implies sigma(tau a)=tau b ("renaming keeps the arrows")
for s in P:
    for t in P:
        keeps = all(s[t[a]] == t[s[a]] for a in range(4))
        assert keeps == (comp(s, t) == comp(t, s))

# Keepers per shape, by hand reasoning (0-indexed numbers 0..3 = 1..4)
def keepers(s): return [t for t in P if comp(s, t) == comp(t, s)]
swap12 = (1, 0, 2, 3)
assert sorted(keepers(swap12)) == sorted([(0,1,2,3),(1,0,2,3),(0,1,3,2),(1,0,3,2)])
cyc3 = (1, 2, 0, 3)  # 1->2->3->1, 4 fixed
k3 = keepers(cyc3)
assert len(k3) == 3 and all(t[3] == 3 for t in k3)  # 4 stays put; rotations only
cyc4 = (1, 2, 3, 0)
k4 = keepers(cyc4)
rot = [tuple((x + r) % 4 for x in range(4)) for r in range(4)]
assert sorted(k4) == sorted(rot)
# Flips of the square (dihedral reflections) do NOT commute with the 4-cycle
refl = [tuple((r - x) % 4 for x in range(4)) for r in range(4)]
assert all(comp(cyc4, t) != comp(t, cyc4) for t in refl)

# Solution 2: renaming sigma by all 24 tau gives each same-shape picture equally often (= keepers)
for s in P:
    hits = defaultdict(int)
    for t in P:
        tinv = tuple(sorted(range(4), key=lambda x: t[x]))
        hits[comp(comp(t, s), tinv)] += 1  # picture of s renamed by t
    same_shape = [u for u in P if shape(u) == shape(s)]
    assert set(hits) == set(same_shape)
    assert set(hits.values()) == {len(keepers(s))}
    assert len(same_shape) * len(keepers(s)) == 24
assert len({shape(s) for s in P}) == 5 and 24 * 5 == 120

# Hook: swap 1<->2 (sigma), step 1->2->3->4->1 (tau). Start at 1.
sw = (1, 0, 2, 3); st = (1, 2, 3, 0)
assert sw[st[0]] == 0   # step then swap: 1 -> 2 -> 1
assert st[sw[0]] == 2   # swap then step: 1 -> 2 -> 3

# Traps
assert 24 * 24 == 576                      # E: every pair, no rule
assert 1*24 + 6*4 + 3*8 + 8*3 + 6*8 == 144  # D: let square flips keep the four-cycle (8 instead of 4)
assert 24 * 6 == 144
assert 120 - 24 == 96 and 24 * 4 == 96     # A: forget one shape (e.g. do-nothing row)
# B: total must be even: off-diagonal pairs come in (s,t),(t,s) twos, plus 24 diagonal pairs
off = sum(1 for s in P for t in P if s != t and comp(s, t) == comp(t, s))
assert off % 2 == 0 and off + 24 == 120 and 105 % 2 == 1

# --- Variant: one-to-one functions on {1,...,5}: 120 of them, 7 shapes ---
total5, P5 = commuting_pairs(5)
shapes5 = {shape(s) for s in P5}
assert len(P5) == 120 and len(shapes5) == 7
assert shapes5 == {(5,), (4, 1), (3, 2), (3, 1, 1), (2, 2, 1), (2, 1, 1, 1), (1, 1, 1, 1, 1)}
assert total5 == 840 == 120 * 7
print("all checks pass: answer 120 (C), variant 840")
