"""Verify: six-team round robin (win 3, draw 1, loss 0), all totals different.
Least possible score for first place = 9 (bank correct_index 2 -> choice "9")."""
import itertools
import numpy as np

CHOICES = [7, 8, 9, 10, 12]
CORRECT_INDEX = 2


def score(n, decisive):
    """Totals when every game is a draw except `decisive` = [(winner, loser), ...]."""
    s = [n - 1] * n              # all draws: n-1 points each
    for w, l in decisive:
        s[w] += 2                # draw (1) -> win (3)
        s[l] -= 1                # draw (1) -> loss (0)
    return s


def brute(n):
    """Every result of every game: returns (scores n x N, decisive-count N)."""
    pairs = list(itertools.combinations(range(n), 2))
    N = 3 ** len(pairs)
    idx = np.arange(N, dtype=np.int64)
    sc = np.zeros((n, N), dtype=np.int16)
    dec = np.zeros(N, dtype=np.int16)
    for g, (a, b) in enumerate(pairs):
        r = (idx // 3 ** g) % 3          # 0: a wins, 1: draw, 2: b wins
        sc[a] += np.where(r == 0, 3, np.where(r == 1, 1, 0)).astype(np.int16)
        sc[b] += np.where(r == 2, 3, np.where(r == 1, 1, 0)).astype(np.int16)
        dec += (r != 1)
    return sc, dec


# ---------- main question: brute force over all 3^15 outcomes ----------
sc, dec = brute(6)
s = np.sort(sc, axis=0)
distinct = np.all(s[1:] > s[:-1], axis=0)
top = s[-1]
best = int(top[distinct].min())
assert best == 9, best
assert CHOICES[CORRECT_INDEX] == best
assert not np.any(distinct & (top <= 8))       # 7 and 8 impossible
# league total = 45 - draws = 30 + decisive games
assert np.all(sc.sum(axis=0) == 30 + dec)
# with at most 3 decisive games, six different totals never happen
assert not np.any(distinct & (dec <= 3))
# fewest decisive games for a top of 9 is 4, and it always gives 9,7,6,5,4,3
m9 = distinct & (top == 9)
assert int(dec[m9].min()) == 4
four = np.where(m9 & (dec == 4))[0]
assert {tuple(int(x) for x in s[::-1, k]) for k in four} == {(9, 7, 6, 5, 4, 3)}

# ---------- solution 1 numbers ----------
games = 6 * 5 // 2
assert games == 15
assert 3 * games == 45 and 2 * games == 30
assert sum(range(2, 8)) == 27 and 27 < 30          # top 7: at most 7+6+5+4+3+2
assert sum(range(3, 9)) == 33                      # top 8: at most 8+...+3
assert 45 - 33 == 12                               # at least 12 draws
assert games - 12 == 3                             # at most 3 decisive games
# one decisive game + 4 draws: win -> 7, loss -> 4 ; no decisive game -> 5
assert 4 + 3 == 7 and 4 + 0 == 4 and 5 * 1 == 5
# seat count: at most one team each at 5, 7, 4 -> others (>= 3 teams) need >= 2 seats each
for a0 in range(0, 2):          # teams with 0 decisive games (all score 5)
    for a1 in range(0, 3):      # teams with exactly 1 (score 7 or 4)
        rest = 6 - a0 - a1
        assert a1 + 2 * rest >= 8 > 3 * 2
# check the seat argument by brute force over all ways to pick <= 3 decisive games
pairs6 = list(itertools.combinations(range(6), 2))
for k in range(0, 4):
    for games_k in itertools.combinations(pairs6, k):
        for dirs in itertools.product((0, 1), repeat=k):
            d = [(a, b) if t == 0 else (b, a) for (a, b), t in zip(games_k, dirs)]
            assert len(set(score(6, d))) < 6

# the build for 9: A beats B and C, B beats C, D beats E, all else draws (A..F = 0..5)
A, B, C, D, E, F = range(6)
build = [(A, B), (A, C), (B, C), (D, E)]
tot = score(6, build)
assert tot == [9, 6, 3, 7, 4, 5], tot
assert len(set(tot)) == 6 and max(tot) == 9 and sum(tot) == 34 == 30 + 4
# step by step as narrated (solution 2): D beats E first
assert score(6, [(D, E)])[D] == 7 and score(6, [(D, E)])[E] == 4

# ---------- traps ----------
# 10: forget draws -> 45 points; six different totals with top M sum to at most 6M-15
assert min(M for M in range(0, 20) if 6 * M - 15 >= 45) == 10
# with no draws at all the true least top is 15 (totals multiples of 3) -- the bound alone gives 10
assert int(top[distinct & (dec == 15)].min()) == 15
# (12 = four wins: 4*3 = 12, more than the 9 that works)
assert 4 * 3 == 12 and 12 > 9

# ---------- variant: five teams ----------
sc5, dec5 = brute(5)
s5 = np.sort(sc5, axis=0)
d5 = np.all(s5[1:] > s5[:-1], axis=0)
assert int(s5[-1][d5].min()) == 7
assert 5 * 4 // 2 == 10 and 2 * 10 == 20
assert sum([6, 5, 4, 3, 2]) == 20           # top 6: totals add to at most 20
assert np.all(sc5.sum(axis=0) == 20 + dec5)  # so top 6 forces all draws -> all tie at 4
assert sum([5, 4, 3, 2, 1]) == 15 < 20      # top 5 or less is even worse
A, B, C, D, E = range(5)
v = score(5, [(A, B), (A, C), (B, C), (D, A)])
assert v == [7, 5, 2, 6, 4], v
assert sorted(v, reverse=True) == [7, 6, 5, 4, 2]
print("all checks pass: answer 9 (choice C); variant (5 teams) answer 7")
