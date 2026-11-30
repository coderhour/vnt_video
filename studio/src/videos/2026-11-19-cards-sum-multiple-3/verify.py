"""Verify 2026-11-19-cards-sum-multiple-3 (amc_practice_amc8_mixed_template:c1-539).
Nine cards 1..9, draw three without replacement: P(sum is a multiple of 3) = 5/14 (choice D, index 3)."""
import json
from fractions import Fraction as F
from itertools import combinations, permutations
from pathlib import Path

CARDS = range(1, 10)
sets = list(combinations(CARDS, 3))
good = [s for s in sets if sum(s) % 3 == 0]
ans = F(len(good), len(sets))

# --- bank ---
bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json").read_text())
qs = bank["questions"] if isinstance(bank, dict) else bank
q = next(x for x in qs if x["id"] == "c1-539")
choices = [F(1, 28), F(9, 28), F(1, 3), F(5, 14), F(3, 7)]
assert q["correct_index"] == 3 and choices[q["correct_index"]] == ans == F(5, 14)

# --- asked: examples ---
assert sum((2, 4, 9)) == 15 and 15 % 3 == 0
assert sum((1, 2, 4)) == 7 and 7 % 3 != 0

# --- solution 1 ---
assert 9 * 8 * 7 == 504 and 3 * 2 * 1 == 6 and 504 // 6 == 84 == len(sets)
assert len(list(permutations((1, 2, 3)))) == 6
groups = {r: [c for c in CARDS if c % 3 == r] for r in range(3)}
assert groups == {0: [3, 6, 9], 1: [1, 4, 7], 2: [2, 5, 8]}
# cards sum to a multiple of 3 exactly when remainders do
assert all((sum(s) % 3 == 0) == (sum(c % 3 for c in s) % 3 == 0) for s in sets)
totals = {sum(c % 3 for c in s) for s in sets}
assert totals == set(range(0, 7))
working = sorted({t for t in totals if t % 3 == 0})
assert working == [0, 3, 6]
rem_patterns = {tuple(sorted(c % 3 for c in s)) for s in good}
assert rem_patterns == {(0, 0, 0), (2, 2, 2), (1, 1, 1), (0, 1, 2)}
same = [s for s in good if len({c % 3 for c in s}) == 1]
each = [s for s in good if len({c % 3 for c in s}) == 3]
assert len(same) == 3 and len(each) == 27 == 3 * 3 * 3 and len(same) + len(each) == 30 == len(good)
assert F(30, 84) == F(5, 14) and 30 // 6 == 5 and 84 // 6 == 14

# --- solution 2: one card at a time (first card 4, from remainder group 1) ---
p_same2 = F(2, 8); p_third_same = F(1, 7)
p_new2 = F(6, 8); p_third_new = F(3, 7)
assert p_same2 * p_third_same == F(2, 56)
assert p_new2 * p_third_new == F(18, 56)
assert F(2, 56) + F(18, 56) == F(20, 56) == ans
# check by brute force over ordered draws
ordered = list(permutations(CARDS, 3))
assert F(sum(1 for o in ordered if sum(o) % 3 == 0), len(ordered)) == ans
# conditional checks from the story
first4 = [o for o in ordered if o[0] == 4]
same_grp = [o for o in first4 if o[1] % 3 == 1]
new_grp = [o for o in first4 if o[1] % 3 != 1]
assert F(len(same_grp), len(first4)) == p_same2 and {o[1] for o in same_grp} == {1, 7}
assert F(sum(1 for o in same_grp if sum(o) % 3 == 0), len(same_grp)) == p_third_same
assert F(sum(1 for o in new_grp if sum(o) % 3 == 0), len(new_grp)) == p_third_new
# example: 4 then 5 -> third must be 3, 6 or 9
assert [c for c in CARDS if c not in (4, 5) and (4 + 5 + c) % 3 == 0] == [3, 6, 9]
# 4 then 7 -> only 1 works
assert [c for c in CARDS if c not in (4, 7) and (4 + 7 + c) % 3 == 0] == [1]

# --- traps, as spoken ---
assert F(3, 84) == F(1, 28) == choices[0]                 # A: only the 3 all-one-group sets
assert F(27, 84) == F(9, 28) == choices[1]                # B: only the 27 one-from-each sets
assert F(sum(1 for c in CARDS if c % 3 == 0), 9) == F(1, 3) == choices[2]  # C: like a single card, 3 of 9
assert F(84, 3) == 28 and 28 != 30                        # C: one third of 84 is 28 sets, not 30
assert p_third_new == F(3, 7) == choices[4]               # E: stop at the last step of Sol 2, 3 of 7 left
assert p_new2 == F(6, 8)                                  # E: different groups happen 6 times in 8
assert all(c != ans for i, c in enumerate(choices) if i != 3)

# --- variant: cards 1..10 ---
V = range(1, 11)
vsets = list(combinations(V, 3))
vgood = [s for s in vsets if sum(s) % 3 == 0]
vans = F(len(vgood), len(vsets))
assert 10 * 9 * 8 == 720 and 720 // 6 == 120 == len(vsets)
vg = {r: [c for c in V if c % 3 == r] for r in range(3)}
assert vg == {0: [3, 6, 9], 1: [1, 4, 7, 10], 2: [2, 5, 8]}
v_each = [s for s in vgood if len({c % 3 for c in s}) == 3]
assert len(v_each) == 3 * 4 * 3 == 36
v_same = {r: [s for s in vgood if all(c % 3 == r for c in s)] for r in range(3)}
assert [len(v_same[r]) for r in range(3)] == [1, 4, 1]   # zeros 1, ones 4 (leave one out), twos 1
assert 36 + 1 + 1 + 4 == 42 == len(vgood) and 36 + 6 == 42
assert vans == F(42, 120) == F(7, 20) and 42 // 6 == 7 and 120 // 6 == 20
assert vans not in choices

print("answer", ans, "choice D; variant", vans, "- all checks pass")
