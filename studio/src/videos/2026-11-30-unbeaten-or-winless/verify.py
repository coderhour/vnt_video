"""Verification for 2026-11-30-unbeaten-or-winless
Question amc_practice_amc10_mixed_template:c4-135 (answer 81/256, choice D, index 3).
Variant: 5 teams, same question (answer 15/32).
Run: python3 verify.py  (asserts everything, prints a summary)
"""
from fractions import Fraction as F
from itertools import combinations, permutations, product


def brute(n):
    """Exact probabilities by enumerating all 2^(games) tournaments of n teams."""
    games = list(combinations(range(n), 2))
    total = perfect = winless = both = union = 0
    perfect_count_max = winless_count_max = 0
    for res in product((0, 1), repeat=len(games)):
        wins = [0] * n
        for (a, b), r in zip(games, res):
            wins[a if r == 0 else b] += 1
        p = sum(1 for w in wins if w == n - 1)
        l = sum(1 for w in wins if w == 0)
        perfect_count_max = max(perfect_count_max, p)
        winless_count_max = max(winless_count_max, l)
        total += 1
        perfect += p > 0
        winless += l > 0
        both += (p > 0 and l > 0)
        union += (p > 0 or l > 0)
    return dict(total=total, games=len(games), P=F(perfect, total), L=F(winless, total),
                B=F(both, total), U=F(union, total), pmax=perfect_count_max, lmax=winless_count_max)


# ---------- main question: 6 teams ----------
r = brute(6)
assert r["games"] == 15 == 6 * 5 // 2
assert r["pmax"] == 1 and r["lmax"] == 1          # at most one perfect, at most one winless team
assert r["P"] == F(1, 32) * 6 == F(3, 16)          # 1/2^5 per team, events disjoint -> plain sum
assert r["L"] == F(3, 16)

# Solution 1: overlap = 30 ordered pairs x (1/2)^9 (A's 5 games + B's other 4)
assert 5 + 4 == 9 and 6 * 5 == 30
assert r["B"] == F(30, 2 ** 9) == F(30, 512)
assert F(3, 16) == F(96, 512)
assert 96 + 96 - 30 == 162
assert F(162, 512) == F(81, 256)
assert r["U"] == F(3, 16) + F(3, 16) - F(30, 512) == F(81, 256)

# Solution 2: shrink the tournament. Given team 0 perfect, P(some other team loses its 4 remaining games)=5/16
games6 = list(combinations(range(6), 2))
cond_total = cond_hit = 0
for res in product((0, 1), repeat=15):
    wins = [0] * 6
    for (a, b), x in zip(games6, res):
        wins[a if x == 0 else b] += 1
    if wins[0] == 5:
        cond_total += 1
        cond_hit += any(wins[t] == 0 for t in range(1, 6))
assert cond_total == 2 ** 10
assert F(cond_hit, cond_total) == F(5, 16) == 5 * F(1, 16)
assert r["B"] == F(3, 16) * F(5, 16) == F(15, 256) == F(30, 512)
assert F(6, 16) == F(96, 256) and F(96 - 15, 256) == F(81, 256)
# "winless is more likely once a perfect team exists": 5/16 > 3/16
assert F(5, 16) > F(3, 16)

# ---------- choices ----------
choices = [F(3, 32), F(3, 16), F(33, 128), F(81, 256), F(87, 256)]
correct_index = 3
assert choices[correct_index] == r["U"]
# A: using 6 games per team for the perfect chance: 6 * (1/2)^6
assert 6 * F(1, 2 ** 6) == F(3, 32) == choices[0]
# B: only "some team is perfect"
assert r["P"] == choices[1]
# C: subtract the overlap twice
assert F(3, 8) - 2 * F(30, 512) == F(33, 128) == choices[2]
assert 2 * 30 == 60 and F(192 - 60, 512) == F(33, 128)
# E: treat as independent: subtract (3/16)^2 = 9/256
assert F(3, 16) ** 2 == F(9, 256)
assert F(3, 8) - F(9, 256) == F(87, 256) == choices[4]
# forgetting to subtract at all: 3/8, not a choice
assert F(3, 8) not in choices

# ---------- variant: 5 teams ----------
v = brute(5)
assert v["games"] == 10
assert v["P"] == 5 * F(1, 16) == F(5, 16)
assert v["L"] == F(5, 16)
assert v["B"] == F(5, 16) * (4 * F(1, 8)) == F(20, 128) == F(5, 32)
assert v["B"] == F(20, 2 ** 7)                     # 20 ordered pairs, 4 + 3 = 7 fixed games
assert F(10, 16) == F(20, 32)
assert v["U"] == F(20, 32) - F(5, 32) == F(15, 32)
assert v["U"] not in choices

# ---------- hook: one team perfect = 1/32; some team perfect = 6 times that ----------
assert r["P"] == 6 * F(1, 32)

print("6 teams:", r)
print("5 teams:", v)
print("All checks passed. Answer 81/256 (choice D). Variant 15/32.")
