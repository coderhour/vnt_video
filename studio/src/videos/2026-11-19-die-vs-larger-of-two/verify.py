"""Verify 2026-11-19-die-vs-larger-of-two (amc_practice_amc8_mixed_template:c1-538).

Ann rolls one fair die. Ben rolls two and keeps the larger. P(Ann > Ben's larger)?
Run: python3 verify.py
"""
from fractions import Fraction as F
from itertools import product

D = range(1, 7)
CHOICES = [F(55, 216), F(5, 12), F(91, 216), F(1, 2), F(125, 216)]
CORRECT_INDEX = 0

# --- brute force over all 216 outcomes ---
outcomes = list(product(D, D, D))  # (ann, b1, b2)
assert len(outcomes) == 216 == 6 * 36
wins = sum(1 for a, b1, b2 in outcomes if a > max(b1, b2))
answer = F(wins, 216)
assert wins == 55 and answer == CHOICES[CORRECT_INDEX], answer
print("answer:", answer, "= choice", "ABCDE"[CORRECT_INDEX])
print("about one in four:", float(answer), "(a bit over 1/4)")
assert F(1, 4) < answer < F(3, 10)

# --- Solution 1: fix Ann's number; both of Ben's dice below it ---
assert len(list(product(D, D))) == 36  # six times six pairs
per_a = []
for a in D:
    both_below = sum(1 for b1, b2 in product(D, D) if max(b1, b2) < a)
    assert both_below == (a - 1) ** 2  # (a-1) choices times (a-1) choices
    assert all((max(b1, b2) < a) == (b1 < a and b2 < a) for b1, b2 in product(D, D))
    per_a.append(both_below)
assert per_a == [0, 1, 4, 9, 16, 25], per_a
assert per_a[3] == 9  # Ann rolls 4: Ben's dice from {1,2,3}: 3 x 3
assert sum(per_a) == 55
assert 6 * 36 == 216
print("sol1 squares:", per_a, "sum", sum(per_a), "over", 6 * 36)

# --- Solution 2: three dice, Ann's strictly the highest ---
distinct = [o for o in outcomes if len(set(o)) == 3]
assert len(distinct) == 6 * 5 * 4 == 120
ann_top_distinct = sum(1 for a, b1, b2 in distinct if a > b1 and a > b2)
assert ann_top_distinct == 40 == 120 // 3
# each die equally likely to be the top among distinct outcomes
for k in range(3):
    assert sum(1 for o in distinct if o[k] == max(o)) == 40
pair_below = [(a, b) for b in D for a in D if a > b]  # Ben's dice both b, Ann a > b
per_pair = [sum(1 for a in D if a > b) for b in range(1, 6)]
assert per_pair == [5, 4, 3, 2, 1] and len(pair_below) == 15 == sum(per_pair)
match_wins = sum(1 for a, b1, b2 in outcomes if b1 == b2 and a > b1)
assert match_wins == 15
# every other outcome: Ann ties a die or is below one -> no win
others = [o for o in outcomes if not (len(set(o)) == 3) and not (o[1] == o[2] and o[0] > o[1])]
assert all(not (a > b1 and a > b2) for a, b1, b2 in others)
assert all(a <= max(b1, b2) for a, b1, b2 in others)
assert ann_top_distinct + match_wins == 55
print("sol2:", ann_top_distinct, "+", match_wins, "= 55")

# --- Traps, as spoken ---
# B: Ben rolls just one die. Ann beats it in 0,1,2,3,4,5 ways -> 15 of 36 = 5/12
one_die = [sum(1 for b in D if a > b) for a in D]
assert one_die == [0, 1, 2, 3, 4, 5] and sum(one_die) == 15
assert F(15, 36) == F(5, 12) == CHOICES[1]
# C: a tie counts (Ben's dice may equal Ann's): squares 1,4,9,16,25,36 add to 91
tie_counts = [sum(1 for b1, b2 in product(D, D) if max(b1, b2) <= a) for a in D]
assert tie_counts == [1, 4, 9, 16, 25, 36] and sum(tie_counts) == 91
assert F(91, 216) == CHOICES[2]
assert sum(1 for a, b1, b2 in outcomes if a >= max(b1, b2)) == 91
# D: "a fair game" = one half; it is not fair
assert CHOICES[3] == F(1, 2) and answer != F(1, 2)
# E: Ben's chance of beating Ann = 216 - 91 (Ann at least as high) = 125
ben_wins = sum(1 for a, b1, b2 in outcomes if max(b1, b2) > a)
assert ben_wins == 216 - 91 == 125 and F(ben_wins, 216) == CHOICES[4]
print("traps ok: B 5/12, C 91/216, D 1/2, E 125/216")

# recap rule: larger of some dice below n  <=>  every die below n (checked for 2 and 3 dice)
for k in (2, 3):
    for n in range(1, 8):
        for o in product(D, repeat=k):
            assert (max(o) < n) == all(x < n for x in o)

# --- Variant: Ben rolls THREE dice, keeps the largest ---
vo = list(product(D, repeat=4))
assert len(vo) == 6 ** 4 == 1296
vw = sum(1 for a, *bs in vo if a > max(bs))
cubes = [(a - 1) ** 3 for a in D]
assert cubes == [0, 1, 8, 27, 64, 125] and sum(cubes) == 225 == vw
assert 3 * 3 * 3 == 27
assert 225 % 9 == 0 and 1296 % 9 == 0 and (225 // 9, 1296 // 9) == (25, 144)
assert F(vw, 1296) == F(25, 144)
assert F(25, 144) not in CHOICES
print("variant:", F(vw, 1296), "=", vw, "/ 1296")
print("all checks pass")
