"""two-each-ann-over-bo: brute force, and every spoken number re-derived."""
import json, os, re
from itertools import permutations, product
from math import comb

HERE = os.path.dirname(os.path.abspath(__file__))
TEXT = " ".join(l for s in json.load(open(HERE + "/narration.json"))["scenes"] for l in s["lines"]).lower()
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()

def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    return ONES[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")

def words(xs, sep=", ", last=None):
    xs = [w(x) for x in xs]
    return sep.join(xs) if last is None else sep.join(xs[:-1]) + last + xs[-1]

def says(*parts):
    """the narration really contains this sentence, built from computed numbers"""
    t = "".join(p if isinstance(p, str) else w(p) for p in parts).lower()
    assert t in TEXT, "not spoken: " + t

def splits(n, k):
    if k == 1: return [(n,)]
    return [(a,) + r for a in range(n + 1) for r in splits(n - a, k - 1)]

CH, IDX = [3, 6, 7, 12, 15], 1
def solve(n):
    S = [t for t in splits(n, 3) if min(t) >= 2]  # (Ann, Bo, Cy)
    X = [tuple(v - 2 for v in t) for t in S]      # extras
    assert sorted(X) == sorted(splits(n - 6, 3))
    wins = [t for t in X if t[0] > t[1]]; ties = [t for t in X if t[0] == t[1]]
    lose = [t for t in X if t[0] < t[1]]
    assert {(b, a, c) for a, b, c in wins} == set(lose)
    return X, wins, ties
X, wins, ties = solve(10); ans = len(wins)
assert ans == CH[IDX] and CH.count(ans) == 1 and 10 - 6 == 4
says(ans, " ways! Choice B.")
# Solution 1: by Cy's extras
by = [sorted(((a, b) for a, b, c in wins if c == k), reverse=True) for k in range(5)]
says("share four. It can be ", by[0][0][0], " and ", by[0][0][1], ", or ", by[0][1][0], " and ", by[0][1][1], ". Two and two is a tie. ", len(by[0]), " ways")
says("three are left. It can be ", by[1][0][0], " and ", by[1][0][1], ", or ", by[1][1][0], " and ", by[1][1][1], ". ", len(by[1]), " ways")
assert by[2] == [(2, 0)] and by[3] == [(1, 0)] and by[4] == []
says("Add the cases: ", words([len(b) for b in by if b], " plus "), " is")
# Solution 2
rows = [sum(c == k for a, b, c in X) for k in range(5)]
says(words(rows, " plus "), " is ", len(X)); assert sum(rows) == len(X)
assert sorted(t[0] for t in ties) == [0, 1, 2]
says("That's ", len(ties), " ties"); says(len(X), " minus ", len(ties), " is ", len(X) - len(ties)); assert (len(X) - len(ties)) / 2 == ans
# Cy may get more than Ann (asked)
assert any(c > a for a, b, c in wins)
# Traps
assert CH == [len(ties), ans, len(X) // 2, len(X) - len(ties), len(X)]
for l, i in zip("ACDE", (0, 2, 3, 4)): says("Choice ", l, ", ", CH[i])
# Variant: 11 candies
X, wins, ties = solve(11); va = len(wins)
rows = [sum(c == k for a, b, c in X) for k in range(6)]
says(words(rows[:3], " plus "), ", all the way down to one. That's ", len(X)); assert rows == [6, 5, 4, 3, 2, 1]
assert sorted(t[0] for t in ties) == [0, 1, 2]
says(len(X), " minus ", len(ties), " is ", len(X) - len(ties)); assert 2 * va == len(X) - len(ties) and va == 9
says(va, " ways!"); says("Cy's cases: ", words([sum(c == k for a, b, c in wins) for k in range(6)], ", ", " and "))
print("OK", ans, "variant", va)
