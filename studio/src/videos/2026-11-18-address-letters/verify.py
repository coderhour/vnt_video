"""Verify 2026-11-18-address-letters (amc_practice_amc8_counting_template:c1-260).

How many arrangements of the letters in ADDRESS have the two D's apart and the two S's apart?
Choices: 540, 600, 660, 900, 1260; correct_index 2 (660).
Variant: COFFEE with the two F's apart and the two E's apart -> 84.
"""
from itertools import permutations, combinations
from math import factorial

CHOICES = [540, 600, 660, 900, 1260]
CORRECT_INDEX = 2


def words(s):
    return set(permutations(s))


def touch(w, c):
    return any(w[i] == c and w[i + 1] == c for i in range(len(w) - 1))


W = words("ADDRESS")
total = len(W)
dd = sum(touch(w, "D") for w in W)
ss = sum(touch(w, "S") for w in W)
both = sum(touch(w, "D") and touch(w, "S") for w in W)
good = sum(not touch(w, "D") and not touch(w, "S") for w in W)

# --- answer (brute force)
assert total == 1260 and good == 660, (total, good)
assert CHOICES[CORRECT_INDEX] == good
assert touch(tuple("ADDRESS"), "D") and touch(tuple("ADDRESS"), "S")  # the word itself fails both

# --- Solution 1: count all, glue the pairs, add back the overlap
assert factorial(7) == 5040 and 5040 // 4 == 1260 == total
assert factorial(6) == 720 and 720 // 2 == 360 == dd == ss   # glue DD: DD,A,R,E,S,S
assert factorial(5) == 120 == both                          # glue both: DD,SS,A,R,E all different
assert 1260 - 360 - 360 + 120 == 660

# --- Solution 2: line up A,R,E,S,S, drop the D's into gaps, take out S-touching ones
base = words("ARESS")
assert len(base) == 60 == factorial(5) // 2
assert 6 * 5 // 2 == 15 and 60 * 15 == 900


def drop(base_words, gaps_letter):
    out = set()
    for b in base_words:
        n = len(b)
        for g1, g2 in combinations(range(n + 1), 2):
            w = list(b[:g1]) + [gaps_letter] + list(b[g1:g2]) + [gaps_letter] + list(b[g2:])
            out.add(tuple(w))
    return out


d_apart = drop(base, "D")
assert len(d_apart) == 900 == sum(not touch(w, "D") for w in W)
s_touch_in_d_apart = sum(touch(w, "S") for w in d_apart)
assert factorial(4) == 24 and 5 * 4 // 2 == 10 and 24 * 10 == 240 == s_touch_in_d_apart
assert 900 - 240 == 660

# --- traps (each story reproduces its choice)
assert 1260 - 360 - 360 == 540 == CHOICES[0]           # A: forgot to add back the both-touching 120
assert 360 + 360 - 120 == 600 == CHOICES[1]            # B: the bad pile (some twins touch), not the good one
assert 600 == sum(touch(w, 'D') or touch(w, 'S') for w in W) and 1260 - 600 == 660
assert 900 == CHOICES[3]                               # D: only the D's apart (gap count before fixing S)
assert 1260 == CHOICES[4]                              # E: every arrangement, rule ignored

# --- variant: COFFEE
V = words("COFFEE")
v_total = len(V)
v_ff = sum(touch(w, "F") for w in V)
v_ee = sum(touch(w, "E") for w in V)
v_both = sum(touch(w, "F") and touch(w, "E") for w in V)
v_good = sum(not touch(w, "F") and not touch(w, "E") for w in V)
assert factorial(6) == 720 and 720 // 4 == 180 == v_total
assert factorial(5) == 120 and 120 // 2 == 60 == v_ff == v_ee
assert factorial(4) == 24 == v_both
assert 180 - 60 - 60 + 24 == 84 == v_good
assert v_good not in CHOICES

print(f"ADDRESS: total {total}, DD {dd}, SS {ss}, both {both}, good {good}  (choice C)")
print(f"gaps: D-apart {len(d_apart)}, of which S touch {s_touch_in_d_apart}")
print(f"COFFEE: total {v_total}, FF {v_ff}, EE {v_ee}, both {v_both}, good {v_good}")
print("all checks passed")
