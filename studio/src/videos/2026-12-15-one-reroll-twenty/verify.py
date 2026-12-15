"""Verify 2026-12-15-one-reroll-twenty (amc_practice_amc10_mixed_template:c2-031).
Ana rolls two dice; she may reroll one, both or neither, once. Wins if product >= T. Best play."""
from fractions import Fraction as F
from itertools import product

R = range(1, 7)
ROLLS = list(product(R, R))
assert len(ROLLS) == 36


def game(T):
    win = lambda a, b: a * b >= T
    both = F(sum(win(a, b) for a, b in ROLLS), 36)
    keep = {k: F(sum(win(k, m) for m in R), 6) for k in R}
    best = {}
    for a, b in ROLLS:
        best[(a, b)] = max(F(int(win(a, b))), keep[a], keep[b], both)
    return win, both, keep, best


# ---------- main question, T = 20 ----------
win, both, keep, best = game(20)
ans = sum(best.values()) / 36
choices = [F(2, 9), F(32, 81), F(49, 108), F(1, 2), F(55, 108)]
assert ans == F(55, 108) == choices[4]          # correct_index 4 = choice E
assert len(set(choices)) == 5

winners = [r for r in ROLLS if win(*r)]
assert len(winners) == 8 and set(winners) == {(4, 5), (5, 4), (4, 6), (6, 4), (5, 5), (5, 6), (6, 5), (6, 6)}
assert 36 - 8 == 28
assert keep[6] == keep[5] == F(1, 2)            # needs 4,5,6
assert [m for m in R if 6 * m >= 20] == [4, 5, 6] and [m for m in R if 5 * m >= 20] == [4, 5, 6]
assert keep[4] == F(1, 3) and [m for m in R if 4 * m >= 20] == [5, 6]
assert keep[3] == keep[2] == keep[1] == 0 and 3 * 6 == 18
assert both == F(8, 36) == F(2, 9)
assert F(1, 3) == F(3, 9) > F(2, 9)

losers = [r for r in ROLLS if not win(*r)]
g6 = [r for r in losers if max(r) == 6]
g5 = [r for r in losers if max(r) == 5]
g4 = [r for r in losers if max(r) == 4]
g3 = [r for r in losers if max(r) <= 3]
assert len(g6) == 6 and len(g5) == 6 and len(g6 + g5) == 12
assert all(min(r) <= 3 for r in g6 + g5)
assert len(g4) == 7 and (4, 4) in g4
assert len(g3) == 9 == 3 * 3
for r in g6 + g5: assert best[r] == F(1, 2)
for r in g4: assert best[r] == F(1, 3)
for r in g3: assert best[r] == F(2, 9)
assert 12 * F(1, 2) == 6 and 7 * F(1, 3) == F(7, 3) and 9 * F(2, 9) == 2
assert 8 + 6 + 2 == 16 and 16 + F(7, 3) == F(55, 3)
assert F(55, 3) / 36 == F(55, 108) and 3 * 36 == 108

# Solution 2: points out of 18
pts = {1: 18, F(1, 2): 9, F(1, 3): 6, F(2, 9): 4}
assert all(p * 18 == v for p, v in pts.items())
assert 8 * 18 == 144 and 12 * 9 == 108 and 7 * 6 == 42 and 9 * 4 == 36
total_pts = sum(best[r] * 18 for r in ROLLS)
assert total_pts == 330 == 144 + 108 + 42 + 36
assert 36 * 18 == 648 and F(330, 648) == F(55, 108)

# Traps (as spoken)
assert F(8, 36) == F(2, 9) == choices[0]                          # A: never reroll
assert F(2, 9) + F(7, 9) * F(2, 9) == F(32, 81) == choices[1]     # B: reroll both after every miss
# brute-force B
assert sum(F(1) if win(*r) else both for r in ROLLS) / 36 == F(32, 81)
# C: always keep the bigger die and reroll the other (on a miss)
c = sum(F(1) if win(*r) else keep[max(r)] for r in ROLLS) / 36
assert c == F(49, 108) == choices[2]
assert (8 + 6 + F(7, 3) + 9 * 0) / 36 == F(49, 108)
assert F(1, 2) == F(54, 108) == choices[3] and F(55, 108) - F(54, 108) == F(1, 108)
# best play really is optimal: no other move does better on any roll (by construction) and E > every other choice
assert all(ans > x for x in choices[:4])

# ---------- variant, T = 24 ----------
win, both, keep, best = game(24)
v = sum(best.values()) / 36
assert v == F(43, 108) and v not in choices
vw = [r for r in ROLLS if win(*r)]
assert len(vw) == 6 and set(vw) == {(4, 6), (6, 4), (5, 5), (5, 6), (6, 5), (6, 6)}
assert keep[6] == F(1, 2) and [m for m in R if 6 * m >= 24] == [4, 5, 6]
assert keep[5] == F(1, 3) and [m for m in R if 5 * m >= 24] == [5, 6]
assert keep[4] == F(1, 6) == both == F(6, 36)
assert keep[3] == 0
vl = [r for r in ROLLS if not win(*r)]
v6 = [r for r in vl if max(r) == 6]; v5 = [r for r in vl if max(r) == 5]; vr = [r for r in vl if max(r) <= 4]
assert len(v6) == 6 and len(v5) == 8 and len(vr) == 16
assert 6 * F(1, 2) == 3 and 8 * F(1, 3) == F(8, 3) and 16 * F(1, 6) == F(8, 3)
assert 6 + 3 + F(8, 3) + F(8, 3) == F(43, 3) and F(43, 3) / 36 == F(43, 108)

# off-scale / leak check: answer is just above 1/2; no figure to scale
print("all checks pass: answer 55/108 (E), variant 43/108")
