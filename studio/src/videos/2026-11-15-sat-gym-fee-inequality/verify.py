"""Verify every number in the SAT gym-fee inequality video (run: python3 verify.py)."""
import json
from pathlib import Path

q = json.loads((Path(__file__).parent / "question.json").read_text())


def gym_a(k, n):
    return k + 30 * n


def gym_b(n):
    return 45 * n


def fits(k, a=gym_a, b=gym_b, long=9, short=8):
    """A cheaper at `long` months, A NOT cheaper (tie or more) at `short` months."""
    return a(k, long) < b(long) and not (a(k, short) < b(short))


# --- Main question: brute force over whole k ---
good = [k for k in range(0, 1001) if fits(k)]
assert good == list(range(120, 135)), good
assert min(good) == 120 and max(good) == 134
choices = [120, 121, 134, 135]
assert q["correct_index"] == 0 and choices[q["correct_index"]] == min(good)

# Solution 1: two inequalities
assert 30 * 9 == 270 and 45 * 9 == 405 and 405 - 270 == 135      # k + 270 < 405  ->  k < 135
assert 30 * 8 == 240 and 45 * 8 == 360 and 360 - 240 == 120      # k + 240 >= 360 ->  k >= 120
# check at k = 120: tie at 8 months, cheaper at 9
assert gym_a(120, 8) == 360 == gym_b(8)
assert gym_a(120, 9) == 390 < 405 == gym_b(9)

# Solution 2: monthly savings
assert 45 - 30 == 15 and 15 * 8 == 120 and 15 * 9 == 135

# Solution 3: Desmos lines y = 45x and y = k + 30x cross at x = k / 15
assert 120 / 15 == 8                                              # k = 120 -> cross at exactly 8 months
assert gym_a(119, 8) == 359 < 360                                 # k = 119 -> A already cheaper at 8 months
assert not fits(119)
assert abs(119 / 15 - 7.93) < 0.01                                # crossing just before month 8

# --- Traps ---
# 121: "does not cost less" read as "costs more" (strict) -> k + 240 > 360 -> k > 120
strict = [k for k in range(0, 1001) if gym_a(k, 9) < gym_b(9) and gym_a(k, 8) > gym_b(8)]
assert min(strict) == 121
assert fits(120)                                                  # but the tie at 120 is allowed
# 134: greatest k keeping 9 months cheaper (k < 135) instead of the least
assert max(k for k in range(0, 1001) if gym_a(k, 9) < gym_b(9)) == 134
assert fits(134)                                                  # it works, it's just not the least
# 135: solving the 9-month clue with "=" -> k + 270 = 405
assert 405 - 270 == 135
assert gym_a(135, 9) == gym_b(9) == 405 and not fits(135)         # tie at 9 months -> A not cheaper, fails

# --- Variant: Plan A fee k + $20/month, Plan B $32/month.
# 10 months: A costs less. 9 months: A does not cost less. Greatest whole k?
pa = lambda k, n: k + 20 * n
pb = lambda n: 32 * n
vgood = [k for k in range(0, 1001) if fits(k, pa, pb, long=10, short=9)]
assert vgood == list(range(108, 120)), vgood
assert max(vgood) == 119
assert 32 - 20 == 12 and 12 * 9 == 108 and 12 * 10 == 120
assert pa(120, 10) == pb(10) == 320 and 120 not in vgood          # 120 is a tie at 10 months
print("all checks pass")
