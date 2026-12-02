"""Verify every claim in 2026-12-01-reseat-not-next-door (amc_practice_amc10_mixed_template:c4-092)."""
from itertools import permutations
from collections import Counter


def safe(n, k):
    return {c for c in range(1, n + 1) if abs(c - k) >= 2}


def seatings(n, ok=None):
    ok = ok or (lambda k, c: abs(c - k) >= 2)
    return [p for p in permutations(range(1, n + 1)) if all(ok(i + 1, p[i]) for i in range(n))]


G = seatings(6)
# answer: choices 20, 24, 29, 31, 36; correct_index 2 -> 29
choices = [20, 24, 29, 31, 36]
assert len(G) == 29 and choices.index(29) == 2

# safe-chair lists read in the "asked" scene
assert [sorted(safe(6, k)) for k in range(1, 7)] == [
    [3, 4, 5, 6], [4, 5, 6], [1, 5, 6], [1, 2, 6], [1, 2, 3], [1, 2, 3, 4]]
# hook: both middle chairs can only be filled by end children (1, 2, 5, 6)
for chair in (3, 4):
    assert {k for k in range(1, 7) if chair in safe(6, k)} <= {1, 2, 5, 6}
# children 3 and 4: three safe chairs each, all at the ends
assert safe(6, 3) <= {1, 2, 5, 6} and safe(6, 4) <= {1, 2, 5, 6}
assert len(safe(6, 3)) == len(safe(6, 4)) == 3 == min(len(safe(6, k)) for k in range(1, 7))

# --- Solution 1: cases on (chair of child 3, chair of child 4)
pairs = [(a, b) for a in sorted(safe(6, 3)) for b in sorted(safe(6, 4)) if a != b]
assert pairs == [(1, 2), (1, 6), (5, 1), (5, 2), (5, 6), (6, 1), (6, 2)]
by_pair = Counter((p[2], p[3]) for p in G)
same_end = [(1, 2), (5, 6)]
split = [q for q in pairs if q not in same_end]
assert len(split) == 5
assert all(by_pair[q] == 2 for q in same_end)
assert all(by_pair[q] == 5 for q in split)
# same-end case (3->1, 4->2): child 5 forced to 3, child 6 to 4, children 1,2 swap on 5,6
case = [p for p in G if p[2] == 1 and p[3] == 2]
assert all(p[4] == 3 and p[5] == 4 and {p[0], p[1]} == {5, 6} for p in case)
# split pairs: free left chair only fits child 5/6, free right chair only child 1/2
for a, b in split:
    free = set(range(1, 7)) - {a, b}
    (l,) = free & {1, 2}
    (r,) = free & {5, 6}
    assert {k for k in (1, 2, 5, 6) if l in safe(6, k)} == {5, 6}
    assert {k for k in (1, 2, 5, 6) if r in safe(6, k)} == {1, 2}
# the middle-chair mixes: (left kid, right kid) into chairs 3, 4
mix = {}
for x in (1, 2):
    for y in (5, 6):
        mix[(x, y)] = sum(1 for c in permutations((3, 4)) if c[0] in safe(6, x) and c[1] in safe(6, y))
assert mix == {(1, 6): 2, (1, 5): 1, (2, 6): 1, (2, 5): 1} and sum(mix.values()) == 5
assert 2 + 2 + 5 * 5 == 29

# --- Solution 2: zones L={1,2}, M={3,4}, R={5,6}
zone = {1: 'L', 2: 'L', 3: 'M', 4: 'M', 5: 'R', 6: 'R'}
assert all(zone[c] != zone[k] for k in range(1, 7) for c in safe(6, k))  # everyone leaves their zone
x = Counter(sum(1 for k in (1, 2) if p[k - 1] in (3, 4)) for p in G)  # left kids into the middle
assert x == Counter({0: 2, 2: 2, 1: 25})
# loop with both left kids into the middle: 1->3, 2->4, 3->5, 4->6 forced, right kids swap on 1,2
loop = [p for p in G if p[0] in (3, 4) and p[1] in (3, 4)]
assert all(p[:4] == (3, 4, 5, 6) and set(p[4:]) == {1, 2} for p in loop) and len(loop) == 2
# one-each case: 5 (middle) x (4 + 1) (ends)
one = [p for p in G if sum(1 for k in (1, 2) if p[k - 1] in (3, 4)) == 1]
four_left = [p for p in one if p[3] in (1, 2)]
three_left = [p for p in one if p[2] in (1, 2)]
assert len(four_left) == 20 and len(three_left) == 5 and len(one) == 25
assert all(p[2] == 1 and p[3] == 6 for p in three_left)
assert 5 * (4 + 1) + 2 + 2 == 29

# --- Traps
ring = seatings(6, lambda k, c: min((c - k) % 6, (k - c) % 6) >= 2)
assert len(ring) == 20  # A: chairs in a ring, chair 6 next to chair 1
assert 2 + 2 + 4 * 5 == 24  # B: one split pair missed (e.g. 3->1, 4->6)
assert 29 + 2 == 31  # D: one same-end case counted twice
allow23 = seatings(6, lambda k, c: abs(c - k) >= 2 or (k, c) == (2, 3))
assert len(allow23) == 36  # E: child 2 allowed in chair 3

# --- Variant: five children, same rule -> 4
V = seatings(5)
assert len(V) == 4
assert sorted(safe(5, 3)) == [1, 5]
v1 = [p for p in V if p[2] == 1]
assert len(v1) == 2 and all(p[3] == 2 and p[4] == 3 and set(p[:2]) == {4, 5} for p in v1)
assert len([p for p in V if p[2] == 5]) == 2
# --- extra claims added with the script
takers = {c: sorted(k for k in range(1, 7) if c in safe(6, k)) for c in (3, 4)}
assert takers == {3: [1, 5, 6], 4: [1, 2, 6]}  # sol2 opener: chairs three and four only fit end kids
assert 3 not in safe(6, 2) and 4 not in safe(6, 5)  # sol2 zones line
assert all(3 not in safe(6, k) and 4 not in safe(6, k) for k in (3, 4))  # hook: no middle kid in the middle
both_right = [p for p in G if p[4] in (3, 4) and p[5] in (3, 4)]
assert len(both_right) == 2
assert sorted(safe(5, 4)) == [1, 2] and sorted(safe(5, 5)) == [1, 2, 3]
title = "Six Kids, Six Chairs, No Neighbors | AMC 10 Counting"
assert len(title) <= 60
print("all checks pass: answer 29 (C), variant 4")
