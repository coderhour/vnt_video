"""Verify 2026-12-28-husbands-apart-from-wives (amc_practice_amc10_counting_template:c1-408).

Four married couples stand in a row of 8 places, no husband next to his own wife. How many orders?
"""
import json
import re
from fractions import Fraction as F
from itertools import permutations
from math import comb, factorial as fact
from pathlib import Path

CHOICES = [13440, 13824, 17280, 24024, 40320]
CORRECT_INDEX = 1


def brute(couples, singles=0):
    """Orders of labelled people, person p in couple p // 2 (the last `singles` people have no partner)."""
    n = 2 * couples + singles
    ok = lambda p: all(p[i] // 2 != p[i + 1] // 2 for i in range(n - 1))
    return sum(map(ok, permutations(range(n))))   # one single = person 2c, alone in its pair


# ---- question, brute force ----
good = brute(4)
assert good == 13824 == CHOICES[CORRECT_INDEX]
assert fact(8) == 40320
assert good < 40320 / 2 and abs(F(good, 40320) - F(1, 3)) < F(1, 100)   # hook: about a third, fewer than half

# ---- Solution 1 ----
assert fact(7) == 5040 and 2 * fact(7) == 10080 and 4 * 10080 == 40320
assert fact(6) == 720 and comb(4, 2) == 6 and 6 * 720 * 2 * 2 == 17280
assert comb(4, 3) == 4 and fact(5) * 8 * 4 == 3840
assert fact(4) * 16 == 384
assert 40320 - 40320 + 17280 - 3840 + 384 == 17280 - 3840 + 384 == good


def net(j, m):
    """How often an order with exactly j couples together is counted after step m (0 = all orders)."""
    return sum((-1) ** k * comb(j, k) for k in range(m + 1))


assert net(2, 1) == -1 and net(2, 2) == 0            # subtracted twice, add back once
assert comb(3, 1) == comb(3, 2) == 3 and net(3, 2) == 1 and net(3, 3) == 0
assert 1 - 4 + 6 - 4 == net(4, 3) == -1 and net(4, 4) == 0

# ---- Solution 2: words AABBCCDD ----
words = set(permutations("AABBCCDD"))
good_words = sum(all(a != b for a, b in zip(w, w[1:])) for w in words)
assert len(words) == fact(8) // 2 ** 4 == 2520 and good_words == 864
assert [fact(8 - k) // 2 ** (4 - k) for k in range(1, 5)] == [630, 180, 60, 24]
assert 2520 - 4 * 630 + 6 * 180 - 4 * 60 + 24 == 864 and 864 * 16 == good

# ---- traps ----
assert CHOICES[4] == fact(8)                          # E: rule ignored
assert CHOICES[2] == 40320 - 40320 + 17280            # C: stopped after the pairs
assert CHOICES[0] == 17280 - 3840 == good - 384       # A: last step skipped
assert CHOICES[3] % 16 == 8 and F(CHOICES[3], 16) == F(3003, 2)   # D: 1501.5 words, impossible

# ---- variant: three couples and one friend, 7 places ----
assert fact(7) == 5040
assert fact(6) * 2 * 3 == 4320 and fact(5) * 4 * comb(3, 2) == 1440 and fact(4) * 8 == 192
assert 5040 - 4320 + 1440 - 192 == 1968 == brute(3, 1)
assert 1968 not in CHOICES and brute(3) == 240        # not the parent's variant (3 couples, 6 places)

# ---- files ----
here = Path(__file__).resolve().parent
n = json.loads((here / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert not re.search(r"chair|seat|\bsits?\b|probab|chance|thirty-five|seventy", " ".join(lines), re.I)   # parent leftovers

print(f"all checks passed: answer B 13824, variant 1968, {len(lines)} lines")
