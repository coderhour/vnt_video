"""Verify 2026-12-28-six-marbles-colors-apart (amc_practice_amc10_counting_template:c1-796).

2 red, 2 blue, 2 green drawn in random order: P(no two in a row match) = 1/3 (choice D).
Variant: 2 red, 2 blue, 1 green, 1 yellow -> 7/15.
"""
import json
from fractions import Fraction as Fr
from itertools import permutations
from math import comb, factorial as F
from pathlib import Path


def good(r):
    return all(a != b for a, b in zip(r, r[1:]))


def touching(r, c):
    return any(a == b == c for a, b in zip(r, r[1:]))


# ---- Answer: all 720 marble orders ----
ORDERS = list(permutations("RRBBGG"))
P = lambda ok, base=ORDERS: Fr(sum(map(ok, base)), len(base))
choices = [Fr(8, 45), Fr(4, 15), Fr(3, 10), Fr(1, 3), Fr(2, 5)]
assert len(ORDERS) == F(6) == 720
assert P(good) == Fr(1, 3) == choices[3]

# ---- Solution 1 ----
ROWS = set(ORDERS)
assert len(ROWS) == 90 == 720 // 2**3
assert all(ORDERS.count(r) == 8 for r in ROWS)  # equally likely colour rows
for c in "RBG":
    assert sum(touching(r, c) for r in ROWS) == 30 == F(5) // 4
for a, b in ("RB", "RG", "BG"):
    assert sum(touching(r, a) and touching(r, b) for r in ROWS) == 12 == F(4) // 2
assert sum(all(touching(r, c) for c in "RBG") for r in ROWS) == 6 == F(3)
assert F(5) == 120 and comb(3, 2) == 3 and 3 * 12 == 36
assert 90 - 3 * 30 == 0                       # hook
assert 90 - 90 + 36 - 6 == 30 == sum(map(good, ROWS)) and Fr(30, 90) == Fr(1, 3)

# ---- Solution 2: start red, blue (colours are symmetric) ----
given = lambda pre: [o for o in ORDERS if "".join(o).startswith(pre)]
assert P(lambda o: o[1] != o[0]) == Fr(4, 5)
assert P(lambda o: o[2] == "G", given("RB")) == Fr(2, 4)
assert P(lambda o: o[2] == "R", given("RB")) == Fr(1, 4)
assert P(lambda o: o[3] != "G", given("RBG")) == Fr(2, 3)
assert all(good(o) for o in given("RBG") if o[3] != "G")      # last two always safe
assert P(good, given("RBR")) == Fr(1, 3)
assert {"".join(o) for o in given("RBR") if good(o)} == {"RBRGBG"}
assert len({"".join(o) for o in given("RBR")}) == 3
green, red = Fr(4, 5) * Fr(2, 4) * Fr(2, 3), Fr(4, 5) * Fr(1, 4) * Fr(1, 3)
assert (green, red) == (Fr(4, 15), Fr(1, 15))
assert P(lambda o: good(o) and len(set(o[:3])) == 3) == green
assert P(lambda o: good(o) and o[2] == o[0]) == red
assert green + red == Fr(5, 15) == Fr(1, 3)

# ---- Wrong choices ----
assert choices[4] == Fr(36, 90)               # E: forgets the last - 6
assert choices[1] == green                    # B: green path only
assert choices[0] == green * Fr(2, 3)         # A: green path times 2/3 once more
three_safe = P(lambda o: good(o[:3]))
assert three_safe == Fr(4, 5) * Fr(3, 4) == Fr(3, 5)
assert choices[2] == three_safe / 2           # C: guesses that half of those finish

# ---- Variant ----
V = set(permutations("RRBBGY"))
assert len(V) == 180 == F(6) // 4
assert sum(touching(r, "R") for r in V) == sum(touching(r, "B") for r in V) == 60 == F(5) // 2
assert sum(touching(r, "R") and touching(r, "B") for r in V) == 24 == F(4)
assert sum(map(good, V)) == 84 == 180 - 120 + 24
assert P(good, list(permutations("RRBBGY"))) == Fr(84, 180) == Fr(7, 15)

# ---- Rows drawn in the brief ----
assert good("RBGRGB")                          # intro
assert good("RBGRBG") and good("RBRGBG")       # solution 2 paths
assert touching("GRRBBG", "R") and touching("GRRBBG", "B") and not touching("GRRBBG", "G")
assert [a == b for a, b in zip("RGBBRG", "GBBRG")] == [False, False, True, False, False]  # thumb: one touch

# ---- Script limits ----
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 95 for l in lines), [l for l in lines if len(n["captions"].get(l, l)) > 95]

print("answer 1/3 (D), variant 7/15,", len(lines), "lines, all checks pass")
