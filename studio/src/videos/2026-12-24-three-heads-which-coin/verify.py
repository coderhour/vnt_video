"""Checks for 2026-12-24-three-heads-which-coin (amc_practice_amc10_mixed_template:c4-084).

Fair, two-headed and 3/4-heads coins; one picked at random lands HHH. P(next is heads) = 353/396 (choice C).
Variant: two fair coins + one two-headed coin, HH seen. P(next is heads) = 5/6.
"""
import json
from fractions import Fraction as F
from itertools import product
from pathlib import Path


def count(dice, seen):
    """Equally likely (die, rolls) results: per die, how many show `seen` heads, and how many of those (one more roll) add a head."""
    fit = [sum(set(r) == {"H"} for r in product(d, repeat=seen)) for d in dice]
    more = [sum(set(r) == {"H"} for r in product(d, repeat=seen + 1)) for d in dice]
    return fit, more, F(sum(more), sum(fit) * len(dice[0]))


# Solution 1: each coin as a four-sided die, brute force over every roll
DICE = ["HHTT", "HHHH", "HHHT"]
fit, more, ans = count(DICE, 3)
assert fit == [8, 64, 27] and sum(fit) == 99 and sum(fit) * 4 == 396
assert more == [16, 256, 81] and sum(more) == 353
assert ans == F(353, 396)

# Solution 2: updated chances, then a weighted average
p = [F(1, 2), F(1), F(3, 4)]
like = [x**3 for x in p]
assert like == [F(1, 8), F(1), F(27, 64)] and [x * 64 for x in like] == [8, 64, 27]
parts = [w * x for w, x in zip([8, 64, 27], p)]
assert parts == [4, 64, F(81, 4)] and sum(parts) == F(353, 4)  # 88 1/4
assert sum(parts) / 99 == ans
assert [8 * 2, 64 * 0, 27 * 1] == [16, 0, 27] and 16 + 27 == 43 and 396 - 43 == 353  # tails check
assert F(16, 64 * 4) == F(1, 16)

# Bank choices
choices = [F(3, 4), F(29, 36), F(353, 396), F(9, 10), F(1)]
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")
if bank.exists():
    assert '"c4-084"' in bank.read_text()
assert choices.index(ans) == 2

# Traps
assert sum(p) / 3 == choices[0]                                   # A: no update
assert count(DICE, 1)[0] == [2, 4, 3]                             # B: only one head used
assert [w * x for w, x in zip([2, 4, 3], p)] == [1, 4, F(9, 4)] and F(29, 4) / 9 == choices[1] == count(DICE, 1)[2]
assert round(float(ans), 1) == 0.9 and round(float(ans), 3) == 0.891 and 396 * F(9, 10) == F(3564, 10)  # D
assert 8 + 27 == 35 and p[1] == choices[4]                        # E: 35 of 99 are other coins
assert ans > sum(p) / 3                                           # hook: a head got more likely

# Variant: two-sided coins, two heads seen
fit, more, v = count(["HT", "HT", "HH"], 2)
assert fit == [1, 1, 4] and more == [1, 1, 8] and v == F(10, 12) == F(5, 6)

# Script shape
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 105 for l in lines), [l for l in lines if len(n["captions"].get(l, l)) > 105]
print("all checks pass:", ans, "variant", v, "lines", len(lines))
