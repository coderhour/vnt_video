"""Verify 2026-11-18-six-kids-not-next (amc_practice_amc8_counting_template:c1-217).

Six kids in a row; Ann not next to Ben, Cal not next to Dee. How many orders?
Choices: 240, 288, 336, 384, 480; correct_index 2 (336).
"""
from itertools import permutations

CHOICES = [240, 288, 336, 384, 480]
CORRECT_INDEX = 2


def adj(p, x, y):
    return abs(p.index(x) - p.index(y)) == 1


def fact(n):
    return 1 if n <= 1 else n * fact(n - 1)


kids = "ABCDEF"  # Ann Ben Cal Dee Eve Fay
perms = list(permutations(kids))

total = len(perms)
ab = sum(adj(p, "A", "B") for p in perms)
cd = sum(adj(p, "C", "D") for p in perms)
both = sum(adj(p, "A", "B") and adj(p, "C", "D") for p in perms)
good = sum(not adj(p, "A", "B") and not adj(p, "C", "D") for p in perms)

# --- brute force answer
assert good == 336, good
assert CHOICES[CORRECT_INDEX] == good

# --- Solution 1: glue and subtract (inclusion-exclusion)
assert total == 6 * 5 * 4 * 3 * 2 * 1 == 720
assert 5 * 4 * 3 * 2 * 1 == 120            # Ann-Ben block + 4 kids = 5 pieces
assert ab == 120 * 2 == 240                 # block flips: AB or BA
assert cd == 240
assert 4 * 3 * 2 * 1 == 24                  # two blocks + Eve + Fay = 4 pieces
assert both == 24 * 2 * 2 == 96
bad = ab + cd - both
assert bad == 240 + 240 - 96 == 384         # at least one pair together
assert 720 - 240 - 240 + 96 == 336 == total - bad

# --- Solution 2: one rule at a time
ab_apart = total - ab
assert ab_apart == 480
cd_together_ab_apart = sum(adj(p, "C", "D") and not adj(p, "A", "B") for p in perms)
assert cd_together_ab_apart == 240 - 96 == 144
assert ab_apart - cd_together_ab_apart == 480 - 144 == 336

# --- Traps (each story reproduces its choice)
# A 240: subtract both glued counts, forget to add back the overlap
assert 720 - 240 - 240 == 240
# B 288: add back 48 instead of 96 (both glued, but only ONE block allowed to flip: 24 x 2)
assert 24 * 2 == 48 and 720 - 240 - 240 + 48 == 288
# D 384: stop at the BAD orders (at least one pair together) and answer that
assert 240 + 240 - 96 == 384 == total - good
# E 480: subtract only the Ann-Ben glued orders (bank's note)
assert 720 - 240 == 480
assert sorted([240, 288, 384, 480]) == [c for i, c in enumerate(CHOICES) if i != CORRECT_INDEX]

# --- Variant: five kids (Ann, Ben, Cal, Dee, Eve); Ann not next to Ben, Ann not next to Cal
v = list(permutations("ABCDE"))
v_total = len(v)
v_ab = sum(adj(p, "A", "B") for p in v)
v_ac = sum(adj(p, "A", "C") for p in v)
v_both = sum(adj(p, "A", "B") and adj(p, "A", "C") for p in v)
v_good = sum(not adj(p, "A", "B") and not adj(p, "A", "C") for p in v)
assert v_total == 5 * 4 * 3 * 2 * 1 == 120
assert 4 * 3 * 2 * 1 == 24 and v_ab == 24 * 2 == 48 and v_ac == 48
# both: Ann in the middle, block Ben-Ann-Cal or Cal-Ann-Ben, plus Dee, Eve = 3 pieces
assert 3 * 2 * 1 == 6 and v_both == 6 * 2 == 12
assert v_good == 120 - 48 - 48 + 12 == 36
# the variant trap: treating "both" like the original (2 x 2 flips, 4 pieces) would give 24 -> 48
assert 120 - 48 - 48 + 24 == 48
# one-rule-at-a-time check for the variant
assert (120 - 48) - (48 - 12) == 72 - 36 == 36

print("total", total, "| Ann-Ben together", ab, "| Cal-Dee together", cd, "| both", both)
print("answer", good, "= 720 - 240 - 240 + 96 (choice C)")
print("traps: 240 (no add-back), 288 (add back 48), 384 (bad orders), 480 (one pair only)")
print("variant: 120 - 48 - 48 + 12 =", v_good)
print("all checks passed")
