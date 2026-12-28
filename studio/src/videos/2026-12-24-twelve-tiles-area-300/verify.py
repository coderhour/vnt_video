"""Verify amc_practice_amc8_number_theory_template:c1-322 (area 300, 12 largest square tiles, greatest perimeter)."""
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


CHOICES = [35, 65, 70, 80, 130]
CORRECT_INDEX = 4


def pairs(n):
    return [(a, n // a) for a in range(1, isqrt(n) + 1) if n % a == 0]


def tiles(a, b):
    g = gcd(a, b)
    return a * b // g ** 2


per = lambda r: 2 * sum(r)
ok = [r for r in pairs(300) if tiles(*r) == 12]
assert ok == [(5, 60), (15, 20)]
assert max(map(per, ok)) == 130 == CHOICES[CORRECT_INDEX]

# Solution 1: tile 25 = 5 x 5; grids of 12
assert 300 // 12 == 25 == 5 * 5
grids = pairs(12)
said("Twelve splits as " + "one times twelve, two times six, or three times four"); assert grids == [(1, 12), (2, 6), (3, 4)]
assert [g for g in grids if gcd(*g) == 1] == [(1, 12), (3, 4)]
assert tiles(10, 30) == 3 and gcd(10, 30) == 10                      # 2 x 6 merges into three bigger tiles
for x, y in [(1, 12), (3, 4)]:
    a, b = 5 * x, 5 * y
    assert (a, b) in ok
    said(f"{w(a)} plus {w(b)} is {w(a + b)}")
said("doubles to " + w(per((15, 20)))); said(w(per((5, 60))) + " centimeters!")

# Solution 2: thinnest first
P = [per(r) for r in pairs(300)]
assert P == sorted(P, reverse=True) and len(set(P)) == len(P)        # thicker = shorter perimeter
first = next(r for r in pairs(300) if tiles(*r) == 12)
assert first == (5, 60)
before = [(r, gcd(*r), tiles(*r)) for r in pairs(300) if r[0] < 5]
assert before == [((1, 300), 1, 300), ((2, 150), 2, 75), ((3, 100), 1, 300), ((4, 75), 1, 300)]
said("One by three hundred: the largest tile has side one. That takes three hundred tiles")
said("Two by one hundred fifty: the largest tile has side two, area four. That takes seventy-five tiles")
said("Three by one hundred, and four by seventy-five: side one again, three hundred tiles each")
said("Five by sixty: the largest tile has side five, area twenty-five. That takes twelve tiles")

assert P[0] == 602 and per((15, 20)) == 70
said(f"One by three hundred goes {w(P[0])} around. Fifteen by twenty goes only {w(per((15, 20)))}")

# Traps, as spoken
assert per((10, 30)) == CHOICES[3] and (10, 30) == (5 * 2, 5 * 6)
assert per((15, 20)) == CHOICES[2]
assert 5 + 60 == CHOICES[1]
assert 15 + 20 == CHOICES[0]

# Variant: area 162, 18 tiles, SMALLEST perimeter
v = [r for r in pairs(162) if tiles(*r) == 18]
assert v == [(3, 54), (6, 27)] and min(map(per, v)) == 66 and 66 not in CHOICES
assert 162 // 18 == 9 and pairs(18) == [(1, 18), (2, 9), (3, 6)] and gcd(3, 6) == 3 and tiles(9, 18) == 2
said("three by fifty-four. That's " + w(3 + 54) + ", doubled: " + w(per((3, 54))))
said("six by twenty-seven. That's " + w(6 + 27) + ", doubled"); said(w(66) + " centimeters!")

said("tiles with side ten cover it too, and it takes only " + w(tiles(10, 30)) + " of them")
said("area " + w(162) + " takes exactly eighteen"); said("Eighteen splits as one times eighteen, two times nine, or three times six")

# Figure before the pause: 700 x 400 px, only "area = 300" on it. Read as a true-scale drawing its perimeter is
s = (300 / (700 * 400)) ** 0.5 * 2 * 1100
assert min(CHOICES, key=lambda c: abs(c - s)) != 130, s
# ...and with the tile icon as a ruler (rectangle width px, tile px; same numbers as Composition.tsx)
ruler = lambda rect, tile, side: 2 * rect * 11 / 7 / tile * side
for rect, tile in [(700, 120), (620, 110), (480, 80), (220, 80), (595, 120)]:   # intro, question, asked, try1, thumb
    assert min(CHOICES, key=lambda c: abs(c - ruler(rect, tile, 5))) != 130, (rect, tile)
for rect, tile in [(620, 110), (520, 100)]:                                     # variant, try2
    assert abs(ruler(rect, tile, 3) - 66) > 10, (rect, tile)
print("ok: 130 (E), variant 66; figure read by area:", round(s, 1))
