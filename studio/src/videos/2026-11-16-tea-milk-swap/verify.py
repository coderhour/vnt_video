"""Verify 2026-11-16-tea-milk-swap (amc_practice_amc8_mock_test_template:c2-886).

Cup A: 100 mL tea, cup B: 100 mL milk. Pour 20 mL A -> B, stir; pour 30 mL B -> A, stir.
Fraction of cup A that is milk? Answer 25/110 = 5/22 (choice C, index 2).
"""
import json
import subprocess
from fractions import Fraction as F

BANK = "amc_practice_amc8_mock_test_template:c2-886"
CHOICES = [F(1, 5), F(5, 24), F(5, 22), F(1, 4), F(3, 11)]
CORRECT_INDEX = 2


def pour(src, dst, amount):
    """Move `amount` mL of a well-stirred cup src {'milk','tea'} into dst (exact fractions)."""
    total = src["milk"] + src["tea"]
    assert 0 < amount <= total
    moved = {k: src[k] * F(amount, 1) / total for k in src}
    for k in src:
        src[k] -= moved[k]
        dst[k] += moved[k]
    return moved


def run(first, second):
    A = {"milk": F(0), "tea": F(100)}
    B = {"milk": F(100), "tea": F(0)}
    m1 = pour(A, B, first)
    snapB = dict(B)
    m2 = pour(B, A, second)
    return A, B, snapB, m1, m2


# --- 1. exact answer
A, B, B1, m1, m2 = run(20, 30)
frac = A["milk"] / (A["milk"] + A["tea"])
assert frac == F(5, 22) and CHOICES.index(frac) == CORRECT_INDEX, frac
print("answer:", frac, "choice", "ABCDE"[CORRECT_INDEX])

# --- 2. brute force: 0.1 mL "drops", stirring = a seeded shuffle; checks the proportion model above
import random
rng = random.Random(1)
trials, acc = 200, 0.0
for _ in range(trials):
    cupA = ["t"] * 1000      # 100 mL tea in 0.1 mL drops
    cupB = ["m"] * 1000
    rng.shuffle(cupA)
    cupB += [cupA.pop() for _ in range(200)]   # 20 mL
    rng.shuffle(cupB)                         # stir
    cupA += [cupB.pop() for _ in range(300)]  # 30 mL
    acc += cupA.count("m") / len(cupA)
print("simulation mean milk fraction in A:", round(acc / trials, 4), "(5/22 =", round(5 / 22, 4), ")")
assert abs(acc / trials - 5 / 22) < 0.005

# --- 3. Solution 1 numbers (table)
assert (100 - 20) == 80                                   # A tea after pour 1
assert B1 == {"milk": 100, "tea": 20} and sum(B1.values()) == 120
assert F(100, 20) == 5                                    # 100 milk : 20 tea = 5 : 1
assert 100 // 20 == 5 and 20 // 20 == 1 and 5 + 1 == 6     # each 6 mL: 5 milk, 1 tea
assert 30 == 5 * 6                                        # 30 mL = five groups of six
assert m2 == {"milk": 25, "tea": 5} and 5 * 5 == 25 and 5 * 1 == 5 and 25 + 5 == 30
assert A == {"milk": 25, "tea": 85} and 80 + 5 == 85 and 85 + 25 == 110
assert F(25, 110) == F(5, 22) and 25 // 5 == 5 and 110 // 5 == 22
assert sum(B.values()) == 90 and 120 - 30 == 90 and 110 + 90 == 200
assert B == {"milk": 75, "tea": 15}
print("sol1: B after pour 1 =", B1, "| poured back =", m2, "| A =", A, "| B =", B)

# --- 4. Solution 2 numbers (totals first, quarter of the cup)
assert 100 - 20 + 30 == 110
assert F(30, 120) == F(1, 4) and 120 // 4 == 30
assert F(1, 4) * 100 == 25
print("sol2: total 100 - 20 + 30 = 110; 30/120 = 1/4; 1/4 of 100 milk = 25")

# --- 5. traps
traps = {
    0: F(20, 100),   # A 1/5: first pour's numbers, 20 out of 100
    1: F(25, 120),   # B 5/24: milk over cup B's total
    3: F(25, 100),   # D 1/4: forgets A holds 110
    4: F(30, 110),   # E 3/11: treats all 30 mL as milk
}
for i, v in traps.items():
    assert v == CHOICES[i], (i, v, CHOICES[i])
assert F(20, 100) == F(1, 5) and F(25, 120) == F(5, 24) and F(25, 100) == F(1, 4) and F(30, 110) == F(3, 11)
print("traps: A 20/100=1/5, B 25/120=5/24, D 25/100=1/4, E 30/110=3/11")

# --- 6. variant: pour 40 A -> B, then 70 B -> A
A, B, B1, m1, m2 = run(40, 70)
vfrac = A["milk"] / (A["milk"] + A["tea"])
assert B1 == {"milk": 100, "tea": 40} and sum(B1.values()) == 140
assert F(70, 140) == F(1, 2) and F(1, 2) * 100 == 50 and F(1, 2) * 40 == 20      # half the cup, half the milk
assert F(100, 40) == F(5, 2) and 5 + 2 == 7 and 70 == 10 * 7 and m2 == {"milk": 50, "tea": 20}  # each 7 mL: 5 milk, 2 tea
assert 100 - 40 + 70 == 130 and sum(A.values()) == 130 and A == {"milk": 50, "tea": 80} and 60 + 20 == 80
assert vfrac == F(50, 130) == F(5, 13)
print("variant: B after pour 1 =", B1, "| poured back =", m2, "| A =", A, "| answer", vfrac)

# --- 7. bank check (optional, if the bank is reachable)
try:
    out = subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show", BANK],
                         capture_output=True, text=True, cwd="/home/brad/code/vnt_video", timeout=30)
    q = json.loads(out.stdout)
    assert q["correct_index"] == CORRECT_INDEX
    print("bank correct_index matches:", q["correct_index"])
except (OSError, ValueError, subprocess.TimeoutExpired) as e:
    print("bank check skipped:", e)

print("all checks passed")
