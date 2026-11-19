"""Verify 2026-11-16-unit-fractions-sixth (amc_practice_amc8_arithmetic_template:c1-099).

Count pairs of positive whole numbers a <= b with 1/a + 1/b = 1/6.
Answer: 5 pairs (choice B, index 1): (7,42) (8,24) (9,18) (10,15) (12,12).
Variant: 1/a + 1/b = 1/4 -> 3 pairs: (5,20) (6,12) (8,8).
"""
import json
import subprocess
from fractions import Fraction as F

CHOICES = [4, 5, 8, 9, 10]
CORRECT_INDEX = 1


def pairs(n, ordered=False, limit=2000):
    """Brute force: all (a, b) of positive whole numbers with 1/a + 1/b = 1/n (b <= n(n+1) < limit)."""
    out = []
    for a in range(1, limit):
        for b in range(1 if ordered else a, limit):
            if n * (a + b) == a * b:          # same as 1/a + 1/b = 1/n
                out.append((a, b))
    return out


def factor_pairs(m):
    return [(d, m // d) for d in range(1, m + 1) if m % d == 0 and d <= m // d]


def divisors(m):
    return [d for d in range(1, m + 1) if m % d == 0]


# --- 1. answer by brute force (b = 6a/(a-6) <= 42, the search limit is far beyond it)
P = pairs(6)
assert P == [(7, 42), (8, 24), (9, 18), (10, 15), (12, 12)], P
assert CHOICES.index(len(P)) == CORRECT_INDEX
print("answer:", len(P), "pairs", P)

try:
    q = json.loads(subprocess.run(
        ["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
         "amc_practice_amc8_arithmetic_template:c1-099"],
        capture_output=True, text=True, cwd="/home/brad/code/vnt_video", check=True).stdout)
    assert q["correct_index"] == CORRECT_INDEX
    assert [int(c.strip("\\()")) for c in q["choices"]] == CHOICES
    print("bank: correct_index", q["correct_index"], "matches")
except (FileNotFoundError, subprocess.CalledProcessError, json.JSONDecodeError) as ex:
    print("bank check skipped:", ex)

# --- 2. Solution 1: squeeze a, then test a = 7..12
# a > 6: 1/a = 1/6 - 1/b < 1/6.  a <= 12: 1/a >= 1/b, so 1/a >= half of 1/6 = 1/12.
assert all(6 < a <= 12 for a, b in P)
assert F(1, 6) / 2 == F(1, 12)
# the six tests, with the common bottoms said on screen
tests = {
    7: (F(7, 42), F(6, 42), F(1, 42)),
    8: (F(4, 24), F(3, 24), F(1, 24)),
    9: (F(3, 18), F(2, 18), F(1, 18)),
    10: (F(5, 30), F(3, 30), F(2, 30)),
    11: (F(11, 66), F(6, 66), F(5, 66)),
    12: (F(2, 12), F(1, 12), F(1, 12)),
}
for a, (sixth, inv_a, diff) in tests.items():
    assert sixth == F(1, 6) and inv_a == F(1, a) and diff == sixth - inv_a
assert F(2, 30) == F(1, 15)
assert F(5, 66).numerator != 1 and 66 % 5 != 0     # 5/66 is not one over a whole number
found = [(a, (F(1, 6) - F(1, a)).denominator) for a in range(7, 13)
         if (F(1, 6) - F(1, a)).numerator == 1]
assert found == P
print("solution 1 ok: a in 7..12, tests give", found)

# --- 3. Solution 2: multiply by 6ab -> 6b + 6a = ab -> rectangle -> (a-6)(b-6) = 36
for a, b in P:
    assert 6 * a * b * F(1, a) == 6 * b and 6 * a * b * F(1, b) == 6 * a and 6 * a * b * F(1, 6) == a * b
    assert 6 * a + 6 * b == a * b
    shaded = 6 * a + 6 * b - 36                    # bottom strip a x 6, left strip 6 x b, overlap 6 x 6
    assert a * b - shaded == 36                    # unshaded corner
    assert (a - 6) * (b - 6) == 36
assert factor_pairs(36) == [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)]
assert [(x + 6, y + 6) for x, y in factor_pairs(36)] == P
# negative factor pairs impossible (a, b >= 1 gives a-6, b-6 >= -5, product <= 25 < 36)
assert all((a - 6) * (b - 6) != 36 for a in range(1, 7) for b in range(1, 7))
print("solution 2 ok: (a-6)(b-6) = 36, factor pairs", factor_pairs(36))

# --- 4. traps
ordered = pairs(6, ordered=True)
assert len(ordered) == 9 == len(divisors(36))                  # D: both orders = 9 divisors of 36
assert divisors(36) == [1, 2, 3, 4, 6, 9, 12, 18, 36]
assert 2 * len(P) == 10                                        # E: doubling all five, (12,12) twice
unequal = [p for p in P if p[0] != p[1]]
assert 2 * len(unequal) == 8 == len(ordered) - 1               # C: both orders, but drop (12,12)
assert len(unequal) == 4                                       # A: skip a = b = 12
assert sorted(CHOICES) == sorted([len(unequal), len(P), 2 * len(unequal), len(ordered), 2 * len(P)])
print("traps ok: A 4 (no 12,12), C 8 (flips, no 12,12), D 9 (ordered), E 10 (all doubled)")

# --- 5. variant: 1/a + 1/b = 1/4
V = pairs(4)
assert V == [(5, 20), (6, 12), (8, 8)], V
assert factor_pairs(16) == [(1, 16), (2, 8), (4, 4)]
assert [(x + 4, y + 4) for x, y in factor_pairs(16)] == V
assert F(2, 12) + F(1, 12) == F(3, 12) == F(1, 4) and F(1, 6) == F(2, 12)   # check of (6, 12)
print("variant ok: 1/4 ->", len(V), "pairs", V)

# --- 6. recap rule: 1/a + 1/b = 1/n  <=>  (a-n)(b-n) = n*n, pairs = factor pairs of n*n
for n in range(1, 31):
    assert len(pairs(n, limit=n * (n + 1) + 2)) == len(factor_pairs(n * n)), n
print("recap rule ok for n = 1..30")
print("ALL OK")
