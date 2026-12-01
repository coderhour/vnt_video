"""Verification for 2026-11-30-red-used-up-second (amc_practice_amc10_counting_template:c2-058).

Bag: 3 red, 4 white, 5 blue. Draw all 12. Probability that red is the SECOND color used up.
Every arrangement of the colored string R^3 W^4 B^5 is equally likely (12!/(3!4!5!) = 27720 strings).
"""
from fractions import Fraction as F
from itertools import combinations
from math import comb, factorial


def arrangements(counts):
    """All distinct color strings with the given counts {color: n}."""
    colors = list(counts)
    n = sum(counts.values())

    def rec(slots, i):
        if i == len(colors):
            yield {}
            return
        c = colors[i]
        for pos in combinations(sorted(slots), counts[c]):
            rest = slots - set(pos)
            for tail in rec(rest, i + 1):
                d = dict(tail)
                for p in pos:
                    d[p] = c
                yield d

    for d in rec(set(range(n)), 0):
        yield "".join(d[k] for k in range(n))


def order_used_up(s):
    last = {c: s.rindex(c) for c in set(s)}
    return sorted(last, key=last.get)  # first used up ... last used up


def dist(counts):
    """P(color c is used up at place k) for every color and place, by brute force."""
    total = 0
    tally = {}
    for s in arrangements(counts):
        total += 1
        for k, c in enumerate(order_used_up(s)):
            tally[(c, k)] = tally.get((c, k), 0) + 1
    return total, {key: F(v, total) for key, v in tally.items()}


# ---------- main question ----------
main = {"R": 3, "W": 4, "B": 5}
total, P = dist(main)
assert total == factorial(12) // (factorial(3) * factorial(4) * factorial(5)) == 27720
red_first, red_second, red_last = P[("R", 0)], P[("R", 1)], P[("R", 2)]
assert red_second == F(17, 56)
assert red_first == F(25, 56)
assert red_last == F(1, 4) == F(14, 56)
assert red_first + red_second + red_last == 1

# Bank check: choices and correct_index
choices = [F(1, 4), F(17, 56), F(1, 3), F(25, 56), F(31, 56)]
correct_index = 1
assert choices[correct_index] == red_second
# wrong-choice stories
assert choices[0] == red_last                     # A: red used up LAST
assert choices[3] == red_first                    # D: red used up FIRST
assert choices[4] == 1 - red_first                # E: red NOT first (second or last)
assert choices[2] == F(1, 3)                      # C: "three places, each equally likely" guess
assert red_second != F(1, 3) and red_first != F(1, 3) and red_last != F(1, 3)

# ---------- Solution 1: read backward, direct ----------
# Last marble white (4/12); then among the 8 red+blue marbles, the latest one is red (3/8): red second.
# Last marble blue (5/12); then among the 7 red+white marbles, the latest one is red (3/7): red second.
s1_white = F(4, 12) * F(3, 8)
s1_blue = F(5, 12) * F(3, 7)
assert s1_white == F(1, 8) == F(7, 56)
assert s1_blue == F(5, 28) == F(10, 56)
assert s1_white + s1_blue == F(17, 56)
# If the last marble is red, red is used up last, never second.
assert F(3, 12) == F(1, 4)

# Check the "among red and blue only" claim by brute force:
# given the last marble is white, P(latest red/blue marble is red) = 3/8.
num = den = 0
num2 = den2 = 0
for s in arrangements(main):
    if s[-1] == "W":
        den += 1
        t = [c for c in s if c in "RB"]
        num += t[-1] == "R"
    if s[-1] == "B":
        den2 += 1
        t = [c for c in s if c in "RW"]
        num2 += t[-1] == "R"
assert F(num, den) == F(3, 8)
assert F(num2, den2) == F(3, 7)
# last-marble probabilities
assert F(sum(1 for s in arrangements(main) if s[-1] == "W"), total) == F(4, 12)
assert F(sum(1 for s in arrangements(main) if s[-1] == "B"), total) == F(5, 12)

# ---------- Solution 2: complement = 1 - P(red first) - P(red last) ----------
p_last = F(3, 12)                                       # 1/4 = 14/56
p_first = F(4, 12) * F(5, 8) + F(5, 12) * F(4, 7)       # white last & blue outlasts red, or blue last & white outlasts red
assert F(4, 12) * F(5, 8) == F(5, 24)
assert F(5, 12) * F(4, 7) == F(5, 21)
assert p_first == F(25, 56)
assert F(5, 24) == F(35, 168) and F(5, 21) == F(40, 168) and F(75, 168) == F(25, 56)
assert 1 - p_first - p_last == F(17, 56)
assert F(56, 56) - F(25, 56) - F(14, 56) == F(17, 56)

# ---------- hook fact (surprise) ----------
# Red has the fewest marbles, yet it's used up first LESS than half the time (25/56 < 1/2).
assert red_first < F(1, 2)
assert F(25, 56) < F(28, 56)
# And to know which color runs out LAST you only need the very last marble.
for s in list(arrangements(main))[:2000]:
    assert order_used_up(s)[-1] == s[-1]

# Full table for reference
for c in "RWB":
    print(c, [str(P.get((c, k), 0)) for k in range(3)])

# ---------- Variant: 2 red, 3 white, 5 blue (10 marbles), P(red second) ----------
var = {"R": 2, "W": 3, "B": 5}
vt, VP = dist(var)
assert vt == factorial(10) // (factorial(2) * factorial(3) * factorial(5)) == 2520
v_direct = F(3, 10) * F(2, 7) + F(5, 10) * F(2, 5)
assert F(3, 10) * F(2, 7) == F(3, 35) == F(6, 70)
assert F(5, 10) * F(2, 5) == F(1, 5) == F(14, 70)
assert v_direct == F(2, 7) == F(20, 70)
assert VP[("R", 1)] == F(2, 7)
# complement check for the variant
v_last = F(2, 10)
v_first = F(3, 10) * F(5, 7) + F(5, 10) * F(3, 5)
assert F(3, 10) * F(5, 7) == F(3, 14) == F(15, 70)
assert F(5, 10) * F(3, 5) == F(3, 10) == F(21, 70)
assert v_first == F(36, 70) == F(18, 35)
assert v_last == F(14, 70)
assert 1 - v_first - v_last == F(2, 7)
assert VP[("R", 0)] == v_first and VP[("R", 2)] == v_last

print("main: red first", red_first, "second", red_second, "last", red_last)
print("variant: red second", VP[("R", 1)])
print("all checks passed")

# ---------- example rows drawn on screen (brief) ----------
ROW_W = "BRWBWBRBWBRW"   # last marble white; blue out first, red second, white last
ROW_B = "WRBWBRWBWRBB"   # last marble blue; white out first, red second, blue last
for row, want in ((ROW_W, ["B", "R", "W"]), (ROW_B, ["W", "R", "B"])):
    assert sorted(row) == sorted("R" * 3 + "W" * 4 + "B" * 5)
    assert order_used_up(row) == want
assert [ROW_W.rindex(c) + 1 for c in "BRW"] == [10, 11, 12]
assert [ROW_B.rindex(c) + 1 for c in "WRB"] == [9, 10, 12]
print("example rows ok")
