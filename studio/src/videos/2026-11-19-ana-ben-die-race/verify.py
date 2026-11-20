"""Verify 2026-11-19-ana-ben-die-race (amc_practice_amc8_mock_test_template:c2-360).
Ana and Ben take turns rolling a fair die, Ana first. Ana wins on 5 or 6, Ben wins on 6.
Probability Ana wins? Choices 1/2, 2/3, 3/4, 4/5, 5/6; correct_index = 2.
"""
from fractions import Fraction as F
from itertools import product

CHOICES = [F(1, 2), F(2, 3), F(3, 4), F(4, 5), F(5, 6)]
CORRECT_INDEX = 2
FACES = range(1, 7)


def race(ana_win, ben_win, turns=400):
    """Exact-ish: add Ana's chance of winning turn by turn (leftover chance < 1e-40)."""
    p_ana, alive = F(0), F(1)
    for t in range(turns):
        win = F(len(ana_win), 6) if t % 2 == 0 else F(len(ben_win), 6)
        if t % 2 == 0:
            p_ana += alive * win
        alive *= 1 - win
    return p_ana, alive


def grid(ana_win, ben_win):
    """36 squares: row = Ana's roll, column = Ben's roll (Ben 'rolls anyway')."""
    ana = [(a, b) for a, b in product(FACES, FACES) if a in ana_win]
    ben = [(a, b) for a, b in product(FACES, FACES) if a not in ana_win and b in ben_win]
    none = [(a, b) for a, b in product(FACES, FACES) if a not in ana_win and b not in ben_win]
    assert len(ana) + len(ben) + len(none) == 36
    return ana, ben, none


A, B = {5, 6}, {6}

# --- brute-force answer (sum over turns) + exact closed form
p, alive = race(A, B)
assert alive < F(1, 10**40)
assert abs(float(p) - 0.75) < 1e-12
assert CHOICES[CORRECT_INDEX] == F(3, 4)
# turn-by-turn sum agrees with geometric series closed form exactly
assert F(1, 3) / (1 - F(5, 9)) == F(3, 4)

# --- Solution 1: the 36-square grid, cross out the do-overs
assert 6 * 6 == 36
ana, ben, none = grid(A, B)
assert len(ana) == 12 == 2 * 6          # rows 5 and 6
assert len(ben) == 4                    # Ana 1-4, Ben 6
assert len(none) == 20 == 4 * 5         # Ana 1-4, Ben 1-5
assert 12 + 4 == 16
assert F(12, 16) == F(3, 4)

# --- Solution 2: the game restarts, p = 1/3 + 5/9 p
assert F(2, 6) == F(1, 3)
assert F(4, 6) == F(2, 3)
assert F(2, 3) * F(5, 6) == F(10, 18) == F(5, 9)
pp = F(3, 4)
assert pp == F(1, 3) + F(5, 9) * pp
assert 1 - F(5, 9) == F(4, 9)
assert F(1, 3) * F(9, 4) == F(9, 12) == F(3, 4)
# round-by-round terms: 1/3, 5/9 * 1/3, ...
assert F(5, 9) * F(1, 3) == F(5, 27)
partial = sum(F(5, 9) ** k * F(1, 3) for k in range(60))
assert abs(float(partial) - 0.75) < 1e-12

# --- Traps
# B 2/3 (story 1): compare single rolls, Ana 2 faces vs Ben 1 face -> 2 to 1
assert F(2, 2 + 1) == CHOICES[1]
#   same as giving Ben the whole six column (6 squares) -> 12 vs 6
six_col = [(a, b) for a, b in product(FACES, FACES) if b == 6]
assert len(six_col) == 6 and sum(1 for a, b in six_col if a in A) == 2
assert F(12, 12 + 6) == CHOICES[1]
# B 2/3 (story 2, bank note): Ana's chance of missing her first roll
assert F(4, 6) == CHOICES[1]
# E 5/6: Ben's chance of missing a roll
assert F(5, 6) == CHOICES[4]
# A 1/2: "taking turns makes it fair"
assert CHOICES[0] == F(1, 2)
# D 4/5: would need Ana:Ben = 4:1; grid gives 12:4 = 3:1
assert CHOICES[3] == F(4, 4 + 1) and F(12, 4) == 3
# 1 - answer: Ben's chance is 1/4 (consistency)
assert abs(float(1 - p) - 0.25) < 1e-12

# --- Variant: Ben wins on 5 or 6 too; Ana still first -> 3/5
V = {5, 6}
pv, _ = race(A, V)
assert abs(float(pv) - 0.6) < 1e-12
ana, ben, none = grid(A, V)
assert len(ana) == 12 and len(ben) == 8 == 4 * 2 and len(none) == 16
assert F(12, 12 + 8) == F(12, 20) == F(3, 5)
assert F(2, 3) * F(2, 3) == F(4, 9)
assert F(3, 5) == F(1, 3) + F(4, 9) * F(3, 5)
assert 1 - F(4, 9) == F(5, 9) and F(1, 3) / F(5, 9) == F(3, 5)
# variant answer is not one of the main question's choices shown as a trap value
assert F(3, 5) not in CHOICES

print("verify: all checks pass. answer 3/4 (choice C), variant 3/5")
