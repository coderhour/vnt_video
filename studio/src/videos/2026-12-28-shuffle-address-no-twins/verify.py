"""Verify 2026-12-28-shuffle-address-no-twins (amc_practice_amc10_counting_template:c1-168).

How many distinct arrangements of ADDRESS have no two D's adjacent and no two S's adjacent?
Choices: 540, 600, 660, 780, 900; correct_index 2 (660).
Variant: MATTRESS with the two T's apart and the two S's apart -> 5760.
"""
import json
from pathlib import Path
from itertools import permutations, combinations
from math import factorial

CHOICES = [540, 600, 660, 780, 900]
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
assert 1260 - 360 - 360 + 120 + 120 == 780 == CHOICES[3]  # D: the 120 added back twice
weight = lambda w: 1 - touch(w, "D") - touch(w, "S") + 2 * (touch(w, "D") and touch(w, "S"))
assert sum(map(weight, W)) == 780 and weight(tuple("ADDRESS")) == 1  # both-touching words counted as good
assert 900 == 1260 - 360 == CHOICES[4]                 # E: only the D's apart (gap count before fixing S)

# --- variant: MATTRESS (8!/4 distinct words, brute force)
V = words("MATTRESS")
v_total = len(V)
v_tt = sum(touch(w, "T") for w in V)
v_ss = sum(touch(w, "S") for w in V)
v_both = sum(touch(w, "T") and touch(w, "S") for w in V)
v_good = sum(not touch(w, "T") and not touch(w, "S") for w in V)
assert factorial(8) // (2 * 2) == 10080 == v_total
assert factorial(7) == 5040 and 5040 // 2 == 2520 == v_tt == v_ss
assert factorial(6) == 720 == v_both                   # TT, SS, M, A, R, E all different
assert 10080 - 2520 - 2520 + 720 == 5760 == v_good
assert v_good not in CHOICES
# gap method gives the same: MARESS 360 orders, 7 gaps -> 21; take out SS glued 120 orders, 6 gaps -> 15
assert 360 * 21 - 120 * 15 == 5760

# --- the script itself: size, captions, no leftovers from the parent video
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and all(len(l.replace("<short pause> ", "")) <= 104 for l in lines)
assert set(n["captions"]) <= set(lines) and max(map(len, n["captions"].values())) <= 95
text = " ".join(lines)
assert "COFFEE" not in text and " F " not in text and "Choice E, one thousand" not in text

print(f"ADDRESS: total {total}, DD {dd}, SS {ss}, both {both}, good {good}  (choice C)")
print(f"MATTRESS: total {v_total}, TT {v_tt}, SS {v_ss}, both {v_both}, good {v_good}; {len(lines)} lines")
print("all checks passed")
