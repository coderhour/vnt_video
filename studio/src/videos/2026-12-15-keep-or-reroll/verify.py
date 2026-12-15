"""Verify amc_practice_amc10_counting_template:c2-027 (keep-or-reroll dice duel).

Alice rolls; may keep or reroll once (must keep the reroll). Bob sees Alice's final
number, does the same. Bob wins if strictly bigger; otherwise Alice wins.
Both play optimally. P(Alice wins) = 245/432 (choice E).
"""
from fractions import Fraction as F
from itertools import product


def solve(n, alice_can_reroll=True, bob_can_reroll=True):
    """Exact game value by brute force over every roll and every decision."""
    faces = range(1, n + 1)

    def bob_win_given_a(a):
        # Bob picks, for each first roll, keep or reroll to maximise his chance.
        tot = F(0)
        for b in faces:
            keep = F(int(b > a))
            reroll = F(sum(b2 > a for b2 in faces), n)
            tot += max(keep, reroll) if bob_can_reroll else keep
        return tot / n

    def alice_win_given_a(a):
        return 1 - bob_win_given_a(a)

    reroll_val = sum(alice_win_given_a(a) for a in faces) / n
    tot = F(0)
    keep_set = []
    for x in faces:
        keep = alice_win_given_a(x)
        if alice_can_reroll and reroll_val > keep:
            tot += reroll_val
        else:
            tot += keep
            keep_set.append(x)
    return tot / n, reroll_val, keep_set


def alice_with_rule(keep_set, n=6):
    """Alice keeps exactly the first rolls in keep_set; Bob plays optimally."""
    win = lambda a: F(a * a, n * n)
    reroll = sum(win(a) for a in range(1, n + 1)) / n
    return sum(win(x) if x in keep_set else reroll for x in range(1, n + 1)) / n


# ---- brute force over all 6^4 roll sequences with Bob's best reply, Alice's rule {4,5,6}
def brute(keep_set, n=6):
    wins = 0
    for x1, x2, y1, y2 in product(range(1, n + 1), repeat=4):
        a = x1 if x1 in keep_set else x2
        b = y1 if y1 > a else y2          # Bob keeps a winning first roll, else rerolls
        wins += (b <= a)
    return F(wins, n ** 4)


ans, reroll_val, keep = solve(6)
print("P(Alice) =", ans, " reroll value =", reroll_val, " keep", keep)
assert ans == F(245, 432)
assert reroll_val == F(91, 216)
assert keep == [4, 5, 6]
assert brute([4, 5, 6]) == ans
# Bob's best rule: keep a first roll that already wins, else reroll.
# Alice survives only if BOTH of Bob's rolls are <= a  ->  P(Alice | a) = (a/6)^2
def bob_given(a):
    return sum(max(F(int(b > a)), F(6 - a, 6)) for b in range(1, 7)) / 6
for a in range(1, 7):
    assert bob_given(a) == F(36 - a * a, 36)
    assert 1 - bob_given(a) == F(a * a, 36)
    both_low = sum(1 for y1, y2 in product(range(1, 7), repeat=2) if y1 <= a and y2 <= a)
    assert both_low == a * a

# ---- keep-or-reroll in 216ths (the "scoreboard")
keep216 = [F(a * a, 36) * 216 for a in range(1, 7)]
assert keep216 == [6, 24, 54, 96, 150, 216]
assert reroll_val * 216 == 91
assert 1 + 4 + 9 + 16 + 25 + 36 == 91
board = [max(k, 91) for k in keep216]
assert board == [91, 91, 91, 96, 150, 216] and sum(board) == 735
assert F(735, 1296) == F(245, 432) == ans
# Solution 1 sum
assert F(1, 2) * F(91, 216) + F(1, 6) * F(16 + 25 + 36, 36) == ans
assert 16 + 25 + 36 == 77 and F(91, 432) + F(154, 432) == F(245, 432)
# hook: a 3 should be rerolled (54 < 91), a 4 kept (96 > 91)
assert 54 < 91 < 96
# threshold: keep x iff 6x^2 > 91
assert [x for x in range(1, 7) if 6 * x * x > 91] == [4, 5, 6]

# ---- the choices
choices = [F(91, 216), F(187, 432), F(349, 648), F(365, 648), F(245, 432)]
assert choices.index(ans) == 4
assert alice_with_rule([1, 2, 3, 4, 5, 6]) == choices[0]        # A: always keep
assert 1 - ans == choices[1]                                     # B: Bob's chance
assert alice_with_rule([3, 4, 5, 6]) == choices[2]               # C: keep 3+
assert alice_with_rule([5, 6]) == choices[3]                     # D: keep 5,6 only
assert brute([3, 4, 5, 6]) == choices[2] and brute([5, 6]) == choices[3]
# choice C / D in 216ths-scoreboard form: totals out of 1296
assert 91 + 91 + 54 + 96 + 150 + 216 == 698 and F(698, 1296) == choices[2]
assert 91 * 4 + 150 + 216 == 730 and F(730, 1296) == choices[3]
# every other rule is worse than {4,5,6}
from itertools import combinations
best = max(alice_with_rule(list(s)) for r in range(7) for s in combinations(range(1, 7), r))
assert best == ans
# Bob win 187/432 also equals 1/2*125/216 + 1/6*(20+11+0)/36
assert F(1, 2) * F(125, 216) + F(1, 6) * F(31, 36) == choices[1]

# ---- variant: same game with a four-sided die (faces 1-4). Answer 5/8.
v, vre, vkeep = solve(4)
print("variant P(Alice) =", v, " reroll =", vre, " keep", vkeep)
assert vre == F(30, 64) == F(15, 32)
assert vkeep == [3, 4]
assert [F(a * a, 16) * 32 for a in range(1, 5)] == [2, 8, 18, 32]   # in 32nds vs reroll 15
assert v == F(1, 2) * F(15, 32) + F(1, 4) * F(9 + 16, 16) == F(5, 8)
assert brute([3, 4], n=4) == F(5, 8)
# variant scoreboard in 32nds: max(2,15)+max(8,15)+18+32 = 80 over 4*32 = 128
assert F(15 + 15 + 18 + 32, 128) == F(5, 8)
print("all checks pass")
