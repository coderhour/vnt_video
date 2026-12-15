"""Verify 2026-12-15-red-three-blue-two (amc_practice_amc10_counting_template:c3-011).

3 Red + 3 Blue teams, round robin, no ties. Count outcomes where every Red team wins 3
and every Blue team wins 2. Bank answer: 132 (choice D, index 3).
"""
from itertools import combinations, product, permutations
from math import comb


def count(n_red, n_blue, red_wins, blue_wins):
    teams = list(range(n_red + n_blue))
    games = list(combinations(teams, 2))
    total = 0
    for bits in product((0, 1), repeat=len(games)):
        w = [0] * len(teams)
        for (a, b), x in zip(games, bits):
            w[a if x == 0 else b] += 1
        if all(w[i] == red_wins for i in range(n_red)) and all(
                w[i] == blue_wins for i in range(n_red, n_red + n_blue)):
            total += 1
    return total


# ---- main question: brute force all 2^15 outcomes
ans = count(3, 3, 3, 2)
assert ans == 132, ans
choices = [96, 114, 120, 132, 144]
assert choices.index(ans) == 3

# ---- inside-group shapes: 8 outcomes of 3 games = 2 loops + 6 ladders
loops = ladders = 0
for bits in product((0, 1), repeat=3):
    w = [0, 0, 0]
    for (a, b), x in zip(combinations(range(3), 2), bits):
        w[a if x == 0 else b] += 1
    if sorted(w) == [1, 1, 1]:
        loops += 1
    else:
        assert sorted(w) == [0, 1, 2]
        ladders += 1
assert (loops, ladders) == (2, 6)


def grids(rows, cols):
    """0/1 3x3 grids (dot = Blue beat Red) with these row and column sums."""
    n = 0
    for cells in product((0, 1), repeat=len(rows) * len(cols)):
        g = [cells[i * len(cols):(i + 1) * len(cols)] for i in range(len(rows))]
        if [sum(r) for r in g] == list(rows) and [sum(c) for c in zip(*g)] == list(cols):
            n += 1
    return n


# ---- Solution 1: the rule (red: inside wins = losses to Blue; blue: inside losses = wins over Red)
for w in range(3):          # red inside wins
    cross_wins = 3 - w
    assert 0 <= cross_wins <= 3 and 3 - cross_wins == w
for v in range(3):          # blue inside wins
    cross_wins = 2 - v
    assert cross_wins == 2 - v and (2 - v) == (2 - v)  # inside losses = 2 - v = wins over Red

# four cases
c1 = 2 * 2 * grids((1, 1, 1), (1, 1, 1))
assert grids((1, 1, 1), (1, 1, 1)) == 6 and c1 == 24
assert grids((1, 1, 1), (0, 1, 2)) == 3
c2 = 2 * 6 * grids((1, 1, 1), (0, 1, 2))
c3 = 6 * 2 * grids((2, 1, 0), (1, 1, 1))
assert grids((2, 1, 0), (0, 1, 2)) == 1
for rp in permutations((0, 1, 2)):
    for cp in permutations((0, 1, 2)):
        assert grids(rp, cp) == 1
c4 = 6 * 6 * 1
assert (c2, c3, c4) == (36, 36, 36)
assert c1 + c2 + c3 + c4 == 132

# ---- Solution 2: grid first. Blue wins 9 - 6 = 3 cross games
assert 3 * 3 - (3 * 3 - 3) == 3       # red wins 9, inside red games give 3, so 6 cross wins
assert comb(9, 3) == 84
good = []
for cells in combinations(range(9), 3):
    g = [[1 if r * 3 + c in cells else 0 for c in range(3)] for r in range(3)]
    rs = [sum(r) for r in g]
    cs = [sum(c) for c in zip(*g)]
    if 3 in rs or 3 in cs:
        continue
    good.append((rs, cs))
assert len(good) == 84 - 6 == 78
for rs, cs in good:
    assert sorted(rs) in ([1, 1, 1], [0, 1, 2]) and sorted(cs) in ([1, 1, 1], [0, 1, 2])
both = sum(1 for rs, cs in good if rs == [1, 1, 1] and cs == [1, 1, 1])
rows_only = sum(1 for rs, cs in good if rs == [1, 1, 1] and cs != [1, 1, 1])
cols_only = sum(1 for rs, cs in good if rs != [1, 1, 1] and cs == [1, 1, 1])
neither = len(good) - both - rows_only - cols_only
assert (both, rows_only, cols_only, neither) == (6, 18, 18, 36)
assert 3 ** 3 - 3 == 24 and 24 - 6 == 18          # all-ones rows: 27 minus 3 full columns
assert 4 * both + 2 * (rows_only + cols_only) + neither == 24 + 72 + 36 == 132
weight = sum((2 if rs == [1, 1, 1] else 1) * (2 if cs == [1, 1, 1] else 1) for rs, cs in good)
assert weight == 132

# ---- traps
assert 24 + 36 + 36 == 96                 # A: one 36-case dropped
assert 1 * 1 * 6 + 3 * 36 == 114          # B: one loop per group in case one
assert 2 * 6 + 3 * 36 == 120              # C: 2 loop pairs instead of 4
assert 84 + 27 + 27 + 6 == 144            # E: keep the 6 full-line grids in solution 2
allg = list(combinations(range(9), 3))
rows111 = sum(1 for s in allg if sorted(x // 3 for x in s) == [0, 1, 2])
cols111 = sum(1 for s in allg if sorted(x % 3 for x in s) == [0, 1, 2])
assert rows111 == cols111 == 27
assert len(allg) + rows111 + cols111 + 6 == 144

# ---- variant: 3 Red + 2 Blue, every team wins exactly 2
v = count(3, 2, 2, 2)
assert v == 24, v
assert 3 * 2 + 2 * 2 == comb(5, 2)        # 10 wins, 10 games
# red: 2 cross games, cross wins = 2 - w, losses = w ; blue: winner of blue game beats 1 Red, loser beats 2
assert 2 * 2 * grids((1, 1, 1), (1, 2)) == 12 and grids((1, 1, 1), (1, 2)) == 3
assert 6 * 2 * grids((2, 1, 0), (1, 2)) == 12 and grids((2, 1, 0), (1, 2)) == 1
assert 12 + 12 == 24

# ---- the intro / question numbers
assert comb(6, 2) == 15 and 3 * 3 + 3 * 2 == 15 and 2 * 2 * 2 == 8
print("all checks pass: answer 132 (D), variant 24")
