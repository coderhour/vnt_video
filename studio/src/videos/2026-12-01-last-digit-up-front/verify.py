"""verify.py for 2026-12-01-last-digit-up-front (amc_practice_amc8_number_theory_template:c1-746).
Every number the narration states is checked here. Run: python3 verify.py"""
import json, subprocess
from fractions import Fraction as Fr

def move(n, width):
    """move the ones digit of an n-digit number to the front"""
    q, d = divmod(n, 10)
    return d * 10 ** (width - 1) + q

# --- question: brute force ---
sols = [n for n in range(100, 1000) if n % 10 and Fr(move(n, 3), n) == Fr(4, 3)]
assert sols == [162, 243, 324, 405, 486, 567, 648, 729], sols
choices = [1, 7, 8, 9, 10]
bank = json.loads(subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
                                  "amc_practice_amc8_number_theory_template:c1-746"], capture_output=True, text=True,
                                 cwd="/home/brad/code/vnt_video").stdout)
assert choices[bank["correct_index"]] == len(sols) == 8
assert move(385, 3) == 538                                     # the prompt's example

# --- solution 1 (place value): old = 10F + L, new = 100L + F ---
assert 10 * 38 + 5 == 385 and 100 * 5 + 38 == 538
for F in range(10, 100):
    for L in range(1, 10):
        old, new = 10 * F + L, 100 * L + F
        assert 3 * new == 300 * L + 3 * F and 4 * old == 40 * F + 4 * L
        # 300L + 3F = 40F + 4L  <=>  296L = 37F
        assert (3 * new == 4 * old) == (296 * L == 37 * F)
assert 300 - 4 == 296 and 40 - 3 == 37 and 296 == 8 * 37
pairs = [(L, 8 * L) for L in range(1, 10)]
assert pairs[0] == (1, 8)                                      # front 8: only one digit -> 81, not three-digit
assert 10 * 8 + 1 == 81 and len(str(81)) == 2
assert [10 * F + L for L, F in pairs if F >= 10] == sols       # L = 2..9, fronts 16..72
assert (8 * 2, 8 * 9) == (16, 72)
assert move(162, 3) == 216 and 162 + 162 // 3 == 216 and 162 // 3 == 54 and Fr(216, 162) == Fr(4, 3)

# --- solution 2: the number is 81L, the new one 108L ---
for L in range(2, 10):
    assert 80 * L + L == 81 * L and 100 * L + 8 * L == 108 * L
    assert 81 * L in sols and move(81 * L, 3) == 108 * L
assert Fr(108, 81) == Fr(4, 3)                                 # seed pair 081 -> 108
assert (81 * 2, 108 * 2) == (162, 216) and (81 * 9, 108 * 9) == (729, 972)
assert 81 * 9 == 729 and 81 * 10 == 810 and 810 % 10 == 0     # times ten ends in zero

# --- traps (every wrong choice) ---
assert len(sols) + 1 == 9                                      # D: counting L = 1 (081)
assert len(range(0, 10)) == 10                                 # E: L from zero to nine
assert 8 * 0 == 0                                              # L = 0 gives front 0, number 0
assert 9 - 2 == 7 and 9 - 2 + 1 == 8                           # B: nine minus two vs both ends
assert sols[0] == 162 and sols[-1] == 729                      # A: stopped after 162

# --- variant: four-digit numbers, new = 7/4 old ---
var = [n for n in range(1000, 10000) if n % 10 and Fr(move(n, 4), n) == Fr(7, 4)]
assert var == [1212, 2424, 3636, 4848], var
for F in range(100, 1000):
    for L in range(1, 10):
        old, new = 10 * F + L, 1000 * L + F
        assert 4 * new == 4000 * L + 4 * F and 7 * old == 70 * F + 7 * L
        assert (4 * new == 7 * old) == (3993 * L == 66 * F) == (121 * L == 2 * F)
assert 4000 - 7 == 3993 and 70 - 4 == 66 and 3993 // 33 == 121 and 66 // 33 == 2 and 3993 % 33 == 0
assert [L for L in range(1, 10) if (121 * L) % 2 == 0] == [2, 4, 6, 8]
assert [121 * L // 2 for L in (2, 4, 6, 8)] == [121, 242, 363, 484]
assert len(var) == 4 and move(1212, 4) == 2121 and 1212 * 7 == 2121 * 4

# no labelled figure in this video -> no to-scale concern
print("all checks pass: answer 8 (choice C), variant 4")
