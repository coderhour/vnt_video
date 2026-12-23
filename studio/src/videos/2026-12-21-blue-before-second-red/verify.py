"""verify.py for amc_practice_amc8_counting_template:c1-989 (5 red, 3 blue, blue before 2nd red)."""
from fractions import Fraction as F
from itertools import permutations, combinations

# --- brute force over all orderings of 8 distinct marbles (8! = 40320, equally likely) ---
def p_blue_before_kth_red(reds, blues, k):
    balls = ['R'] * reds + ['B'] * blues
    labels = list(range(reds + blues))
    win = tot = 0
    for perm in permutations(labels):
        seq = [balls[i] for i in perm]
        rcount = 0
        ok = False
        for c in seq:
            if c == 'B':
                ok = True
                break
            rcount += 1
            if rcount == k:
                break
        win += ok
        tot += 1
    return F(win, tot)

ans = p_blue_before_kth_red(5, 3, 2)
choices = [F(5, 14), F(3, 8), F(39, 64), F(9, 14), F(3, 4)]
correct_index = 3
assert ans == choices[correct_index] == F(9, 14), ans
assert choices.count(ans) == 1

# --- the reframing: decided by the first two draws; lose iff first two are red ---
assert F(5, 8) * F(4, 7) == F(20, 56) == F(5, 14)
assert 1 - F(5, 14) == ans

# --- Solution 1 (tree), numbers as spoken ---
assert F(3, 8) == F(21, 56)                       # blue first: three over eight = 21/56
assert (8 - 1, 5 - 1, 3) == (7, 4, 3)            # after a red: 7 left, 4 red, 3 blue
assert F(5, 8) * F(3, 7) == F(15, 56)            # red then blue
assert 21 + 15 == 36
assert F(36, 56) == F(9, 14) and 36 // 4 == 9 and 56 // 4 == 14

# --- Solution 2 (slots), numbers as spoken ---
assert 8 * 7 * 6 == 336 and 3 * 2 * 1 == 6
assert 336 // 6 == 56 == len(list(combinations(range(8), 3)))
assert 6 * 5 * 4 == 120 and 120 // 6 == 20
# losing rows = slots 1 and 2 red = all 3 blues in slots 3..8
lose = [c for c in combinations(range(8), 3) if 0 not in c and 1 not in c]
assert len(lose) == 20
assert F(20, 56) == F(5, 14)
# check slot model matches brute force: blue before 2nd red <=> some blue in slot 1 or 2
win_slots = [c for c in combinations(range(8), 3) if 0 in c or 1 in c]
assert F(len(win_slots), 56) == ans

# --- traps as spoken ---
# A: the losing case
assert F(5, 8) * F(4, 7) == choices[0]
# B: only first marble blue
assert F(3, 8) == choices[1]
# C: with replacement: (5/8)^2 = 25/64, 1 - that = 39/64 ; also brute force with replacement
assert F(5, 8) ** 2 == F(25, 64) and 1 - F(25, 64) == choices[2]
# with replacement the race is still settled in the first two draws: lose iff R,R
assert 1 - F(5, 8) * F(5, 8) == F(39, 64)
# E: what you'd get adding blue-first 3/8 and blue-second 3/8 (both-blue counted twice)
p_second_blue = F(5, 8) * F(3, 7) + F(3, 8) * F(2, 7)
assert p_second_blue == F(3, 8)
assert F(3, 8) + F(3, 8) == F(6, 8) == choices[4]
p_both_blue = F(3, 8) * F(2, 7)
assert p_both_blue == F(6, 56) == F(3, 28)
assert F(3, 8) + F(3, 8) - p_both_blue == ans  # inclusion-exclusion fixes it

# --- variant: 4 red, 3 blue, blue before the THIRD red ---
v = p_blue_before_kth_red(4, 3, 3)
assert F(4, 7) * F(3, 6) * F(2, 5) == F(24, 210) == F(4, 35)
assert v == 1 - F(4, 35) == F(31, 35), v
assert 4 * 3 * 2 == 24 and 7 * 6 * 5 == 210

# --- off-scale check: pre-pause visuals are only marbles (counts 5, 3, 8); no lengths or areas.
# Make sure no pre-pause visual ratio sits on the answer: 5/8 red share, 3/8 blue share.
for r in (F(5, 8), F(3, 8)):
    assert r != ans
print("answer", ans, "| variant", v, "| all checks pass")
