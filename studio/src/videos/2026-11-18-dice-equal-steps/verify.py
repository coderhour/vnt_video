"""Verify 2026-11-18-dice-equal-steps (amc_practice_amc8_counting_template:c1-957).

Three fair six-sided dice. P(the three numbers can be ordered with equal steps, step 0 allowed)?
Choices 1/9, 5/36, 1/6, 7/36, 2/9; correct_index 3 (= 7/36).
"""
from fractions import Fraction as F
from itertools import product, permutations

CHOICES = [F(1, 9), F(5, 36), F(1, 6), F(7, 36), F(2, 9)]
CORRECT_INDEX = 3


def evenly(roll):
    """Some order of the roll has equal steps (= the sorted roll does)."""
    return any(p[1] - p[0] == p[2] - p[1] for p in permutations(roll))


def brute(faces):
    rolls = list(product(range(1, faces + 1), repeat=3))
    good = [r for r in rolls if evenly(r)]
    return len(good), len(rolls), good


# --- brute force, 6-sided
good, total, rolls = brute(6)
assert total == 6 * 6 * 6 == 216
assert good == 42 and F(good, total) == F(7, 36) == CHOICES[CORRECT_INDEX]
print(f"brute force: {good}/{total} = {F(good, total)}  choice {'ABCDE'[CORRECT_INDEX]}")
assert F(7, 36) > F(1, 6) == F(6, 36)          # hook: better than one in six, by 1/36
assert 42 // 6 == 7 and 216 // 6 == 36

# --- asked: examples
assert evenly((2, 6, 4)) and evenly((5, 5, 5))

# --- sol1: list by step size (sorted sets)
def sets_by_step(faces):
    out = {}
    for d in range(0, faces):
        out[d] = [(a, a + d, a + 2 * d) for a in range(1, faces + 1) if a + 2 * d <= faces]
    return out

S = sets_by_step(6)
assert S[1] == [(1, 2, 3), (2, 3, 4), (3, 4, 5), (4, 5, 6)]      # 5,6,7 needs a seven
assert S[2] == [(1, 3, 5), (2, 4, 6)]                            # 3,5,7 too big
assert S[3] == [] and all(S[d] == [] for d in range(3, 6))       # 1,4,7 too big
assert len(S[0]) == 6                                            # 1,1,1 ... 6,6,6
# two same + one different never works
for a in range(1, 7):
    for b in range(1, 7):
        if a != b:
            assert not evenly((a, a, b))
# orders: three different numbers -> 3*2*1 = 6 rolls, all same -> 1 roll
assert len(set(permutations((2, 4, 6)))) == 3 * 2 * 1 == 6
assert len(set(permutations((5, 5, 5)))) == 1
diff_sets = len(S[1]) + len(S[2])
assert diff_sets == 4 + 2 == 6 and diff_sets * 6 == 36 and 36 + 6 == 42
# cross-check: every good roll is a permutation of one listed set
listed = {s for d in S for s in S[d]}
assert {tuple(sorted(r)) for r in rolls} == listed
print("sol1: step1 4 sets, step2 2 sets, 6x6 = 36, + 6 all-same = 42")

# --- sol2: the ends pick the middle (same parity -> whole-number midpoint)
pairs = [(a, c) for a in range(1, 7) for c in range(a + 1, 7) if (a + c) % 2 == 0]
odd = [p for p in pairs if p[0] % 2 == 1]
even = [p for p in pairs if p[0] % 2 == 0]
assert odd == [(1, 3), (1, 5), (3, 5)] and even == [(2, 4), (2, 6), (4, 6)]
mids = {(a, (a + c) // 2, c) for a, c in pairs}
assert mids == set(S[1]) | set(S[2])            # same six sets
assert all(((a + c) % 2 == 1) for a in range(1, 7) for c in range(a + 1, 7)
           if (a, c) not in pairs)              # mixed parity -> no whole middle
print("sol2: 3 odd pairs + 3 even pairs = 6 sets ->", sorted(mids))

# --- traps (each story reproduces its choice)
assert F(36, 216) == F(1, 6) == CHOICES[2] and 216 // 36 == 6          # C: forgot all-same
assert 4 * 6 == 24 and F(24, 216) == F(1, 9) == CHOICES[0] and 216 // 24 == 9   # A: step one only
assert 24 + 6 == 30 and F(30, 216) == F(5, 36) == CHOICES[1] and 30 // 6 == 5 and 216 // 6 == 36  # B: forgot step two
assert 42 + 6 == 48 and F(48, 216) == F(2, 9) == CHOICES[4] and 48 // 24 == 2 and 216 // 24 == 9  # E: let 3,5,7 in
print("traps: A 24/216=1/9, B 30/216=5/36, C 36/216=1/6, E 48/216=2/9")

# --- variant: three fair eight-sided dice
vg, vt, _ = brute(8)
V = sets_by_step(8)
assert vt == 8 * 8 * 8 == 512
assert len(V[1]) == 6 and len(V[2]) == 4 and V[3] == [(1, 4, 7), (2, 5, 8)] and V[4] == []
assert 6 + 4 + 2 == 12 and 12 * 6 == 72 and len(V[0]) == 8 and 72 + 8 == 80
assert vg == 80 and F(80, 512) == F(5, 32) and 80 // 16 == 5 and 512 // 16 == 32
print(f"variant (8-sided): {vg}/{vt} = {F(vg, vt)}")
print("all checks pass")
