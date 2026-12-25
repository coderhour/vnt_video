"""Verify amc_practice_amc8_number_theory_template:c1-321 (perimeter 84, largest square tile 2)."""
import json, os
from fractions import Fraction as F
from itertools import combinations
from math import gcd, isqrt

TEXT = [l for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"] for l in s["lines"]]
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """Whole number -> spoken words, as the narration writes them."""
    n = int(n)
    if n >= 100:
        return ONES[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return ONES[n] if n < 20 else TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")


def lst(ns):
    ns = [w(n) for n in ns]
    return ", ".join(ns[:-1]) + " and " + ns[-1]


def said(s):
    """A line of the script really says s (built from COMPUTED values)."""
    assert any(s.lower() in l.lower() for l in TEXT), "not in the script: " + s


CHOICES = [3, 4, 5, 6, 10]
CORRECT_INDEX = 3


def rects(per, tile):
    return [(a, b) for a in range(1, per) for b in range(a, per) if 2 * (a + b) == per and gcd(a, b) == tile]


def largest_tile(a, b):
    return max(d for d in range(1, a + 1) if a % d == 0 and b % d == 0)


main = rects(84, 2)
assert len(main) == 6 == CHOICES[CORRECT_INDEX]
assert all(largest_tile(a, b) == 2 for a, b in main)
said("half of eighty-four, " + w(84 // 2))

# Solution 1: tile counts x <= y, x + y = 21
rows = [(x, 21 - x) for x in range(1, 21) if x <= 21 - x]
assert 84 // 2 // 2 == 21 and len(rows) == 10 and rows[-1] == (10, 11)
kept = [x for x, y in rows if gcd(x, y) == 1]
assert [(2 * x, 42 - 2 * x) for x in kept] == main
said("in tiles: " + lst(kept) + ". The real sides are twice as long")
said("Take three tiles by eighteen tiles")
assert (3, 18) in rows and largest_tile(6, 36) == 6 == 3 * 2          # 3x3 blocks -> side 6
for x, y in rows:                                                    # any shared factor divides 21
    assert 21 % gcd(x, y) == 0
    assert (gcd(x, y) > 1) == (x % 3 == 0 or x % 7 == 0)
assert [d for d in range(2, 22) if 21 % d == 0] == [3, 7, 21] and all(x < 21 for x, _ in rows)
threes, sevens = [x for x, _ in rows if x % 3 == 0], [x for x, _ in rows if x % 7 == 0]
said("Cross out " + lst(threes)); said("Cross out " + w(sevens[0]) + "."); assert len(sevens) == 1
out = set(threes) | set(sevens)
said(f"{w(len(rows))} rows take away {w(len(out))} leaves"); assert len(rows) - len(out) == 6
said(w(len(kept)) + " rectangles!")

# Solution 2: x from 1 to 20, then halve
t, s = [x for x in range(1, 21) if x % 3 == 0], [x for x in range(1, 21) if x % 7 == 0]
said("multiples of three: " + lst(t) + f". That's {w(len(t))} gone")
said("multiples of seven: " + lst(s) + f". That's {w(len(s))} more"); assert not set(t) & set(s)
good = [x for x in range(1, 21) if gcd(x, 21 - x) == 1]
assert good == [x for x in range(1, 21) if x not in t + s]
said(f"Twenty take away {w(len(t + s))} leaves {w(len(good))} good numbers")
assert all(21 - x in good and 21 - x != x for x in good) and 5 in good and 16 in good and len(good) // 2 == 6

# Traps, as spoken
assert len(rows) == CHOICES[4]                                       # E: every split
assert len(out) == CHOICES[1]                                        # B: rows crossed out
assert len([x for x in kept if (x, 21 - x) != (1, 20)]) == CHOICES[2]  # C: 1 by 20 crossed out as well
assert len(rows) - len(out) == 6 and 6 // 2 == CHOICES[0]            # A: halved a list with no repeats

# Variant: perimeter 210, tile 3
v = rects(210, 3)
assert len(v) == 12 and 12 not in CHOICES
assert 210 // 2 == 105 and 105 // 3 == 35 == 5 * 7
vr = [x for x in range(1, 35) if x <= 35 - x]
said("In tiles, the short side runs from one to " + w(vr[-1])); assert len(vr) == 17
f5, f7 = [x for x in vr if x % 5 == 0], [x for x in vr if x % 7 == 0]
said(f"Cross out {lst(f5)}, then {lst(f7)}"); assert not set(f5) & set(f7) and len(f5 + f7) == 5
said("Seventeen take away those five"); assert 17 - 5 == len(v)
said(w(len(v)) + " rectangles!")
# recap rule: two numbers with a shared factor -> it divides the sum
assert all((a + b) % gcd(a, b) == 0 for a in range(1, 60) for b in range(1, 60))
# figure: 700 x 400 px, no side labelled, so no length can be read off
print("ok: 6 (D), variant 12")
