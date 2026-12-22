"""Checks for 2026-12-22-cycles-of-six-shuffle (amc_practice_amc10_mock_test_template:c2-044)."""
from fractions import Fraction as F
from itertools import permutations
from collections import Counter


def cycles(p):
    n, seen, c = len(p), set(), 0
    for i in range(n):
        if i not in seen:
            c += 1
            j = i
            while j not in seen:
                seen.add(j)
                j = p[j]
    return c


def cycle_len_of(p, x):
    k, j = 1, p[x]
    while j != x:
        j, k = p[j], k + 1
    return k


def walk_closings(p):
    """Build p arrow by arrow: start at the smallest unused number, follow arrows.
    Return a list of (free targets before the step, closed?)."""
    n = len(p)
    used_targets, visited, steps = set(), set(), []
    while len(visited) < n:
        start = min(set(range(n)) - visited)
        cur = start
        visited.add(cur)
        while True:
            free = n - len(used_targets)
            nxt = p[cur]
            used_targets.add(nxt)
            closed = nxt == start
            # exactly one free target closes the loop: the start (never pointed at yet)
            assert start not in used_targets - {nxt}
            steps.append((free, closed))
            if closed:
                break
            visited.add(nxt)
            cur = nxt
    return steps


def H(n):
    return sum(F(1, k) for k in range(1, n + 1))


# --- main question: brute force over all 720 shuffles
perms6 = list(permutations(range(6)))
assert len(perms6) == 720
total = sum(cycles(p) for p in perms6)
E = F(total, 720)
assert E == F(49, 20) == H(6), E
choices = [F(2), F(49, 20), F(5, 2), F(3), F(7, 2)]
assert choices.index(E) == 1  # correct_index = 1 (B)

# --- solution 1: the walk; free targets go 6,5,4,3,2,1 and step j closes with chance 1/(free)
by_step = Counter()
for p in perms6:
    st = walk_closings(p)
    assert [f for f, _ in st] == [6, 5, 4, 3, 2, 1]
    assert sum(c for _, c in st) == cycles(p)  # cycles = closings
    for j, (f, c) in enumerate(st):
        by_step[j] += c
for j in range(6):
    assert F(by_step[j], 720) == F(1, 6 - j), (j, by_step[j])
# common denominator 60
assert [F(1, k) * 60 for k in range(1, 7)] == [60, 30, 20, 15, 12, 10]
assert sum([60, 30, 20, 15, 12, 10]) == 147 and F(147, 60) == F(49, 20)

# three-number check: 6 shuffles, 11 cycles in all
perms3 = list(permutations(range(3)))
assert sum(cycles(p) for p in perms3) == 11
assert sorted(cycles(p) for p in perms3) == [1, 1, 2, 2, 2, 3]
assert F(11, 6) == H(3)

# --- solution 2: weights 1/(cycle length) add to the cycle count; number 1's cycle length is uniform
for p in perms6:
    assert sum(F(1, cycle_len_of(p, x)) for x in range(6)) == cycles(p)
lens = Counter(cycle_len_of(p, 0) for p in perms6)
assert all(lens[k] == 120 for k in range(1, 7)), lens  # each length 1..6: 1/6
# telescoping chances: length k = 5/6 * 4/5 * ... * 1/(7-k)
for k in range(1, 7):
    pr = F(1)
    for i in range(k - 1):
        pr *= F(5 - i, 6 - i)
    pr *= F(1, 7 - k)
    assert pr == F(1, 6)
assert 6 * F(1, 6) * H(6) == F(49, 20)

# --- traps
assert F(sum(range(1, 7)), 6) == F(7, 2)                       # E: average length of 1's cycle
assert F(sum(cycle_len_of(p, 0) for p in perms6), 720) == F(7, 2)
dist = Counter(cycles(p) for p in perms6)
assert dict(dist) == {1: 120, 2: 274, 3: 225, 4: 85, 5: 15, 6: 1}
assert max(dist, key=dist.get) == 2 and dist[2] == 274       # A: 2 is the most likely count, not the average
assert F(6, 2) == 3                                            # D: six numbers as three pairs
assert F(5, 2) == F(50, 20) and F(5, 2) - F(49, 20) == F(1, 20)  # C: one twentieth too big
assert min(dist) == 1 and max(dist) == 6

# --- variant: shuffle of 1..4 -> 25/12
perms4 = list(permutations(range(4)))
assert F(sum(cycles(p) for p in perms4), 24) == F(25, 12) == H(4)
assert [F(1, k) * 12 for k in (4, 3, 2, 1)] == [3, 4, 6, 12] and 3 + 4 + 6 + 12 == 25

# --- hook: a million numbers -> fewer than fifteen loops on average (H_1e6 ~ 14.39)
h = sum(1.0 / k for k in range(1, 10**6 + 1))
assert 14 < h < 15, h

print("all checks pass: E =", E, "H(1e6) =", round(h, 3), "dist =", dict(dist))
