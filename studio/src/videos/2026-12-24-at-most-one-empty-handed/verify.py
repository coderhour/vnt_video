"""at-most-one-empty-handed: brute force, and every spoken number re-derived."""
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

CH, IDX = [15, 18, 30, 33, 36], 3
S = splits(7, 3)                                  # (Mia, Leo, Sam)
good = [t for t in S if t.count(0) <= 1]
ans = len(good)
assert ans == CH[IDX] and CH.count(ans) == 1
says(ans, " ways! Choice D.")

def rows(n): return [sum(t[0] == m for t in splits(n, 3)) for m in range(n + 1)]
# Solution 1
r = rows(7); assert r == list(range(8, 0, -1))
says(words(r[:3], " plus "), ", all the way down to one, is ", sum(r)); assert sum(r) == len(S) == 36
bad = [t for t in S if t.count(0) >= 2]
assert sorted(bad) == [(0, 0, 7), (0, 7, 0), (7, 0, 0)] and not any(t.count(0) == 3 for t in S)
says("Only ", len(bad), " bad ways"); says(len(S), " minus ", len(bad), " is")
# Solution 2
some = [t for t in S if 0 not in t]; one = [t for t in S if t.count(0) == 1]
r4 = rows(7 - 3)
says(words(r4, " plus "), " is ", sum(r4)); assert sum(r4) == len(some) == 15
sam0 = [t for t in one if t[2] == 0]; assert sorted(t[0] for t in sam0) == [1, 2, 3, 4, 5, 6]
says("Three times ", len(sam0), " is ", len(one)); says(len(some), " plus ", len(one), " is ", ans)
# Traps
assert CH == [len(some), len(one), len(S) - 2 * len(bad), ans, len(S)]
says("Choice A, ", CH[0]); says("Choice B, ", CH[1]); says("Choice C, ", CH[2]); says("Choice E, ", CH[4])
says("thirty-six minus ", 2 * len(bad)); assert sum(t.count(0) for t in bad) == 2 * len(bad) == 6  # once per kid with none
# Variant: 6 candies
V = splits(6, 3); r = rows(6)
va = sum(t.count(0) <= 1 for t in V)
says(words(r[:3], " plus "), ", all the way down to one. That's ", len(V)); assert sum(r) == len(V)
vb = sum(t.count(0) >= 2 for t in V); assert vb == 3
says(len(V), " minus ", vb, " is"); says(va, " ways!"); assert va == 25
r3 = rows(3); ten = sum(0 not in t for t in V); fif = sum(t.count(0) == 1 for t in V)
says(words(r3, " plus "), " is ", ten, " ways"); assert sum(r3) == ten
says("three times five is ", fif); says(ten, " plus ", fif, " is ", va)
print("OK", ans, "variant", va)
