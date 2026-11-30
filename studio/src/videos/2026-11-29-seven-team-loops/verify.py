"""verify.py for 2026-11-29-seven-team-loops (amc_practice_amc8_counting_template:c1-353).
Brute force: every one of the 2^21 tournaments on 7 teams in which each team wins 3 -> loop counts.
"""
from itertools import combinations, product
from math import comb
import json, subprocess, sys

CHOICES = [7, 12, 14, 21, 35]
CORRECT_INDEX = 2

def loops(beats, n):
    c = 0
    for a, b, x in combinations(range(n), 3):
        w = [0, 0, 0]
        idx = {a: 0, b: 1, x: 2}
        for p, q in ((a, b), (a, x), (b, x)):
            w[idx[p] if beats[(p, q)] else idx[q]] += 1
        c += (w == [1, 1, 1])
    return c

def all_regular_loop_counts(n, k):
    """Every tournament on n teams where each team wins k: set of loop counts (brute force)."""
    pairs = list(combinations(range(n), 2))
    counts = set(); found = 0
    for bits in product((0, 1), repeat=len(pairs)):
        wins = [0] * n
        for (p, q), bt in zip(pairs, bits):
            wins[p if bt else q] += 1
        if all(w == k for w in wins):
            beats = {}
            for (p, q), bt in zip(pairs, bits):
                beats[(p, q)] = bool(bt); beats[(q, p)] = not bt
            counts.add(loops(beats, n)); found += 1
    return counts, found

# --- main question: all 2^21 tournaments on 7 teams with every team winning 3
counts7, found7 = all_regular_loop_counts(7, 3)
print("7 teams, 3 wins each:", found7, "leagues, loop counts", counts7)
assert counts7 == {14}
assert CHOICES[CORRECT_INDEX] == 14

# --- Solution 1 numbers as spoken
assert 7 * 6 * 5 == 210 and 210 // 6 == 35 == comb(7, 3)
assert 3 * 2 * 1 == 6
assert comb(3, 2) == 3          # boss picks two of the three teams it beat
assert 7 * 3 == 21 and 35 - 21 == 14
# each non-loop group has exactly one boss (checked on the circle league below, and generally:
# 3 games -> 3 wins; not (1,1,1) -> some team has 2; two teams can't both have 2 since 2+2>3)
for w in product(range(3), repeat=3):
    if sum(w) == 3 and w != (1, 1, 1):
        assert w.count(2) == 1

# --- Solution 2: circle league, team i beats i+1, i+2, i+3 (mod 7), teams numbered 1..7
def circle(n, k):
    b = {}
    for i in range(n):
        for j in range(n):
            if i != j:
                b[(i, j)] = (j - i) % n in range(1, k + 1)
    return b
C = circle(7, 3)
assert all(sum(C[(i, j)] for j in range(7) if j != i) == 3 for i in range(7))
assert loops(C, 7) == 14
# loop <=> clockwise jumps all <= 3, summing to 7; shapes {1,3,3} and {2,2,3}, 7 rotations each
shapes = {}
for a, b, x in combinations(range(7), 3):
    g = sorted([b - a, x - b, 7 - (x - a)])
    is_loop = (C[(a, b)] and C[(b, x)] and C[(x, a)]) or (C[(b, a)] and C[(x, b)] and C[(a, x)])
    if is_loop:
        assert max(g) <= 3 and sum(g) == 7
        shapes[tuple(g)] = shapes.get(tuple(g), 0) + 1
    else:
        assert max(g) > 3
print("circle shapes:", shapes)
assert shapes == {(1, 3, 3): 7, (2, 2, 3): 7}
parts = sorted({tuple(sorted(t)) for t in product(range(1, 4), repeat=3) if sum(t) == 7})
assert parts == [(1, 3, 3), (2, 2, 3)]
# intro example loop: 1 beats 3, 3 beats 5, 5 beats 1 (0-indexed 0,2,4)
assert C[(0, 2)] and C[(2, 4)] and C[(4, 0)]

# --- traps, as spoken
assert comb(7, 3) == 35                       # 35: every group, non-loops not removed
assert 7 * 3 == 21                            # 21: the non-loops (groups with a boss)
assert shapes[(2, 2, 3)] == 7 and shapes[(1, 3, 3)] == 7   # 7: only one shape found
# 12: two teams win 4, two win 2, three win 3 -> bosses 23, loops 12 (a real league exists)
scores = [4, 4, 3, 3, 3, 2, 2]
assert sum(scores) == 21 and sum(comb(s, 2) for s in scores) == 23 and 35 - 23 == 12
pairs = list(combinations(range(7), 2)); ok = False
for bits in product((0, 1), repeat=21):
    wins = [0] * 7
    for (p, q), bt in zip(pairs, bits):
        wins[p if bt else q] += 1
    if wins == scores:
        beats = {}
        for (p, q), bt in zip(pairs, bits):
            beats[(p, q)] = bool(bt); beats[(q, p)] = not bt
        assert loops(beats, 7) == 12
        ok = True; break
assert ok

# --- variant: 9 teams, each wins 4
assert 9 * 8 * 7 == 504 and 504 // 6 == 84 == comb(9, 3)
assert comb(4, 2) == 6 and 9 * 6 == 54 and 84 - 54 == 30
assert loops(circle(9, 4), 9) == 30
# random 9-team regular leagues (brute force over 2^36 is too big): random walks via 3-cycle reversal
import random
random.seed(1)
B = circle(9, 4)
for _ in range(300):
    a, b, x = random.sample(range(9), 3)
    if B[(a, b)] and B[(b, x)] and B[(x, a)]:   # reversing a loop keeps every score
        for p, q in ((a, b), (b, x), (x, a)):
            B[(p, q)], B[(q, p)] = False, True
    assert all(sum(B[(i, j)] for j in range(9) if j != i) == 4 for i in range(9))
    assert loops(B, 9) == 30
assert 30 not in (84, 54)
# brief figure facts (0-indexed): loop 1->2->5->1 (shape 1,3,3); 5 beats 1 (jump 4); team 1 beats 2,3,4
assert C[(0, 1)] and C[(1, 4)] and C[(4, 0)]
assert [j + 1 for j in range(7) if j != 0 and C[(0, j)]] == [2, 3, 4]
assert loops(circle(9, 4), 9) == 30
print("ALL OK: answer 14 (index 2), variant 30")
