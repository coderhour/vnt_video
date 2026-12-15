"""Verify 2026-12-14-third-seed-final (amc_practice_amc8_counting_template:c1-355).

Eight players ranked 1 (best) .. 8, better player always wins. Random split into two groups of 4,
knockout in each group, winners meet in the final. P(player 3 plays in the final)?
Brute force: every split (all 8!/... via combinations of player 3's group) is equally likely.
"""
from fractions import Fraction as F
from itertools import combinations, permutations
from math import comb

CHOICES = [F(1, 7), F(2, 7), F(3, 7), F(1, 2), F(4, 7)]
CORRECT_INDEX = 1


def group_winner(group):
    return min(group)  # better player (lower rank) always wins every game


def p_final(target, n=8):
    """Exact brute force over every ordering of the n players into seats (first n/2 = group 1)."""
    players = list(range(1, n + 1))
    good = total = 0
    for perm in permutations(players):
        g1, g2 = perm[: n // 2], perm[n // 2:]
        total += 1
        if target in (group_winner(g1), group_winner(g2)):
            good += 1
    return F(good, total)


# --- main answer, brute force over all 40320 seatings
ans = p_final(3)
assert ans == F(2, 7), ans
assert CHOICES[CORRECT_INDEX] == ans

# --- Solution 1 (seat by seat): place player 3; 7 seats left, 4 in the other group
s1_step1 = F(4, 7)          # player 1 lands in the other group
s1_step2 = F(3, 6)          # then 6 seats left, 3 in the other group: player 2 lands there
assert s1_step2 == F(1, 2)
assert s1_step1 * s1_step2 == F(12, 42) == F(2, 7)
assert 4 * 3 == 12 and 7 * 6 == 42

# --- Solution 2 (count teammate trios): player 3's three teammates come from the other 7
trios = comb(7, 3)
assert trios == 35 and 7 * 6 * 5 == 210 and 210 // 6 == 35 and 3 * 2 * 1 == 6
good_trios = comb(5, 3)     # teammates all from players 4..8
assert good_trios == 10 and 5 * 4 * 3 == 60 and 60 // 6 == 10
assert F(good_trios, trios) == F(10, 35) == F(2, 7)
# brute-force the trio count too
tri = list(combinations([1, 2, 4, 5, 6, 7, 8], 3))
assert len(tri) == 35 and sum(1 for t in tri if 1 not in t and 2 not in t) == 10

# Player 3 beats 4..8 (all lower-ranked), loses to 1 and 2
assert all(3 < k for k in range(4, 9))

# --- Traps (as spoken)
# E 4/7: bank note: only checks player 1 is in the other group. Also equals player 2's chance.
assert s1_step1 == F(4, 7) == CHOICES[4]
assert p_final(2) == F(4, 7)
# C 3/7: "what you'd get if" you found the chance player 1 lands WITH player 3 (3 of 7 seats)
assert F(3, 7) == CHOICES[2] == 1 - F(4, 7)
# A 1/7: "what you'd get if" you used the seats in player 3's OWN group: 3/7 x 2/6
assert F(3, 7) * F(2, 6) == F(6, 42) == F(1, 7) == CHOICES[0]
# also: that is exactly the chance both top players join player 3
both_with = F(sum(1 for t in tri if 1 in t and 2 in t), 35)
assert both_with == F(5, 35) == F(1, 7)
# D 1/2: "what you'd get if" you treated "both away or not" as fifty-fifty (or kept only 3/6)
assert CHOICES[3] == F(1, 2) == F(3, 6)
assert ans != F(1, 2)

# Sanity: chances for each rank sum to 2 (two finalists)
ranks = {k: p_final(k) for k in range(1, 9)}
assert ranks[1] == 1 and ranks[2] == F(4, 7) and ranks[3] == F(2, 7)
assert sum(ranks.values()) == 2

# --- Variant: same tournament, chance player 4 plays in the final
var = p_final(4)
assert var == F(4, 35)
assert F(4, 7) * F(3, 6) * F(2, 5) == F(24, 210) == F(4, 35)
assert 4 * 3 * 2 == 24 and 7 * 6 * 5 == 210
assert F(comb(4, 3), comb(7, 3)) == F(4, 35)   # teammates all from 5..8: 4 trios of 35
assert ranks[4] == F(4, 35)

print("main", ans, "variant", var, "ranks", {k: str(v) for k, v in ranks.items()})
print("all checks pass")
