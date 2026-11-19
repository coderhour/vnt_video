"""Verify 2026-11-17-tournament-four-wins (amc_practice_amc8_mock_test_template:c2-792)."""
from itertools import combinations, product
from math import comb

import numpy as np

CHOICES = [3, 4, 5, 6, 7]
CORRECT_INDEX = 2


def brute_max(n, need):
    """Try every outcome of every game (2^C(n,2)); return the most teams with >= need wins."""
    pairs = list(combinations(range(n), 2))
    m = len(pairs)
    codes = np.arange(2 ** m, dtype=np.int64)
    wins = np.zeros((2 ** m, n), dtype=np.int8)
    for bit, (a, b) in enumerate(pairs):
        a_wins = ((codes >> bit) & 1).astype(np.int8)
        wins[:, a] += a_wins
        wins[:, b] += 1 - a_wins
    return int((wins >= need).sum(axis=1).max())


def landau_max(n, need):
    """Same question via Landau's theorem on score sequences (fast for n = 9)."""
    best = 0
    total = comb(n, 2)

    def rec(seq, lo):
        nonlocal best
        k = len(seq)
        if k == n:
            if sum(seq) == total:
                best = max(best, sum(s >= need for s in seq))
            return
        for s in range(lo, n):
            new = seq + [s]
            if sum(new) >= comb(k + 1, 2):
                rec(new, s)

    rec([], 0)
    return best


def check(n, beats):
    """beats: dict team -> set of teams it beats. Every pair exactly once."""
    teams = sorted(beats)
    assert len(teams) == n
    for a, b in combinations(teams, 2):
        assert (b in beats[a]) != (a in beats[b]), (a, b)
    return {t: len(beats[t]) for t in teams}


# ---- Answer by brute force (2^21 tournaments) ----
ans = brute_max(7, 4)
assert ans == 5 and CHOICES[CORRECT_INDEX] == ans, ans
assert landau_max(7, 4) == 5  # Landau agrees with brute force

# ---- Solution 1: count every win ----
assert 7 * 6 == 42 and 42 // 2 == 21 == comb(7, 2)
assert 6 * 4 == 24 > 21 and 7 * 4 == 28 > 21
assert 5 * 4 == 20 <= 21 and 21 - 20 == 1
assert 5 * 4 // 2 == 10 == comb(5, 2)
# The build: circle A..E, each beats the next two; all beat F and G; F beats G.
circle = "ABCDE"
beats = {t: set() for t in "ABCDEFG"}
for i, t in enumerate(circle):
    beats[t] |= {circle[(i + 1) % 5], circle[(i + 2) % 5]}
    beats[t] |= {"F", "G"}
beats["F"].add("G")
assert beats["A"] >= {"B", "C"} and beats["B"] >= {"C", "D"} and beats["E"] >= {"A", "B"}
w = check(7, beats)
assert all(w[t] == 4 for t in circle) and w["F"] == 1 and w["G"] == 0
assert sum(w.values()) == 21

# ---- Solution 2: the top group ----
assert 6 * 5 // 2 == 15 and 15 + 6 == 21 < 24        # six strong teams can win at most 21
assert 5 * 4 // 2 == 10 and 5 * 2 == 10 and 10 + 10 == 20 == 5 * 4  # exactly enough
# "Must": in every tournament with 5 teams on >= 4 wins, those 5 beat the other two every time
# and win exactly 2 among themselves.
pairs = list(combinations(range(7), 2))
codes = np.arange(2 ** 21, dtype=np.int64)
W = np.zeros((2 ** 21, 7), dtype=np.int8)
for bit, (a, b) in enumerate(pairs):
    aw = ((codes >> bit) & 1).astype(np.int8)
    W[:, a] += aw
    W[:, b] += 1 - aw
good = (W >= 4).sum(axis=1) >= 5
assert good.any()
strong = W >= 4                                   # rows x teams
for bit, (a, b) in enumerate(pairs):              # every strong-vs-weak game is won by the strong team
    aw = ((codes >> bit) & 1).astype(bool)
    bad = good & ((strong[:, a] & ~strong[:, b] & ~aw) | (strong[:, b] & ~strong[:, a] & aw))
    assert not bad.any()
assert (W[good][strong[good]] == 4).all()         # so each strong team: 2 vs weak + exactly 2 inside
# Claim "the top group can say no when the total says yes": 9 teams, >= 6 wins.
assert 36 // 6 == 6 and comb(6, 2) + 6 * 3 == 33 < 36 and landau_max(9, 6) == 5

# ---- Traps ----
# A: wins only from weak teams -> need 7 - k >= 4
assert max(k for k in range(8) if 7 - k >= 4) == 3
# B: four teams work, but not the most
assert landau_max(7, 4) > 4
# D: six would need 24 > 21;  E: seven would need 28 > 21, average is 3
assert 6 * 4 == 24 and 7 * 4 == 28 and 21 / 7 == 3

# ---- Variant: 9 teams, at least 5 wins ----
assert 9 * 8 // 2 == 36 == comb(9, 2)
assert 8 * 5 == 40 > 36 and 7 * 5 == 35 <= 36 and 36 - 35 == 1
v = landau_max(9, 5)
assert v == 7, v
c7 = "ABCDEFG"
vb = {t: set() for t in "ABCDEFGHI"}
for i, t in enumerate(c7):
    vb[t] |= {c7[(i + d) % 7] for d in (1, 2, 3)} | {"H", "I"}
vb["H"].add("I")
vw = check(9, vb)
assert all(vw[t] == 5 for t in c7) and sum(vw.values()) == 36

print("all checks pass: answer", ans, "(choice C); variant answer", v)
