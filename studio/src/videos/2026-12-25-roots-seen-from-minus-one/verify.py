"""Checks for 2026-12-25-roots-seen-from-minus-one (amc_practice_amc10_mock_test_template:c3-001)."""
import json
from itertools import combinations_with_replacement as cwr
from math import prod
from pathlib import Path

HERE = Path(__file__).resolve().parent


def P(roots, x):
    return prod(x - r for r in roots)


def search(n, p1=None, pm1=None, top=600):
    """Every multiset of n positive integer roots <= top that fits the given clues, by plain search."""
    # Each root factor must divide the clue, so filter candidates first; that loses nothing.
    c = [r for r in range(1, top) if (p1 is None or (r > 1 and p1 % (r - 1) == 0)) and (pm1 is None or pm1 % (r + 1) == 0)]
    return [R for R in cwr(c, n) if (p1 is None or P(R, 1) == p1) and (pm1 is None or P(R, -1) == pm1)]


# Fully blind search (roots <= 60: r - 1 <= 45 forces r <= 46)
assert [R for R in cwr(range(1, 61), 4) if P(R, 1) == 45 and P(R, -1) == 525] == [(2, 4, 4, 6)]
assert search(4, 45, 525) == [(2, 4, 4, 6)]
assert P((2, 4, 4, 6), 0) == 192
CHOICES = [96, 192, 240, 256, 525]
assert CHOICES.index(192) == 1  # correct_index

# Solution 1: every split of 45, and the +2 products
splits = [s for s in cwr(range(1, 46), 4) if prod(s) == 45]
table = {s: prod(k + 2 for k in s) for s in splits}
assert table == {(1, 1, 1, 45): 1269, (1, 1, 3, 15): 765, (1, 1, 5, 9): 693, (1, 3, 3, 5): 525}

# Solution 2: 525 alone is enough (r <= 524 because r + 1 divides 525)
assert 3 * 5 * 5 * 7 == 525
assert search(4, None, 525) == [(2, 4, 4, 6)]
assert len(search(4, 45, None)) == 4  # 45 alone is not enough
# Title "You only need one of these two clues" and the "just one split" line rest on the two lines above.

# Traps
assert P((2, 2, 6, 10), 0) == 240 and P((2, 2, 6, 10), 1) == 45 and P((2, 2, 6, 10), -1) == 693
assert P((2, 2, 4, 16), 0) == 256 and P((2, 2, 4, 16), 1) == 45 and P((2, 2, 4, 16), -1) == 765
assert P((2, 2, 4, 6), 0) == 96 and P((2, 2, 4, 6), 1) == 15

# Variant: cubic, P(1) = -45, P(-1) = -231
assert search(3, -45, -231) == search(3, None, -231) == [(2, 6, 10)]
assert P((2, 6, 10), 0) == -120

# Narration format
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(n["title"]) <= 60
assert set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 105 for l in lines)
print("ok,", len(lines), "lines")
