"""ann-takes-threes: brute force, and every spoken number re-derived."""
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

CH, IDX = [18, 24, 26, 30, 66], 2
S = splits(10, 3)                                 # (Ann, Ben, Cy)
W = [t for t in S if t[0] % 3 == 0]; ans = len(W)
assert ans == CH[IDX] and CH.count(ans) == 1
says(ans, " ways! Choice C.")
# Solution 1
A = sorted({t[0] for t in W}); says("Count by threes: ", words(A)); assert A[-1] + 3 == 12 > 10
case = [sum(t[0] == a for t in W) for a in A]
says("So ", case[0], " ways")
for a, c in list(zip(A, case))[1:3]: says("Ann gets ", a, ": ", 10 - a, " are left. Ben can have zero to ", 10 - a, ". ", c, " ways")
says("Ann gets nine: one is left. Ben gets it, or Cy does. ", case[3], " ways")
assert all(x - y == 3 for x, y in zip(case, case[1:]))
says("Add the cases: ", words(case, " plus "), " is")
# Solution 2: by Ben
opt = {b: [t[0] for t in W if t[1] == b] for b in range(11)}
groups = [(0, 1), (2, 3, 4), (5, 6, 7), (8, 9, 10)]
for g in groups:
    o = [sorted(opt[b]) for b in g]; assert all(x == o[0] for x in o)
    says("Ben gets ", words(g, ", ", " or "), ": ")
    if len(o[0]) > 1: says("Ann can take ", words(o[0], ", ", " or "), ". ", len(o[0]), " choices")
    says(len(g), " times ", len(o[0]), " is ", len(g) * len(o[0]))
assert opt[8] == [0]
says(words([len(g) * len(opt[g[0]]) for g in groups], " plus "), " is ", ans)
# Traps
assert CH[1] == ans - case[3] and CH[4] == len(S)
assert CH[0] == sum(t[1] > 0 and t[2] > 0 for t in W)
assert CH[3] == sum(c + 1 for c in case); says("in each case: ", words([c + 1 for c in case], ", ", " and "))
for l, i in zip("ABDE", (0, 1, 3, 4)): says("Choice ", l, ", ", CH[i])
# Variant: 7 candies, Ann even
V = [t for t in splits(7, 3) if t[0] % 2 == 0]; va = len(V); assert va == 20
A = sorted({t[0] for t in V}); says("Ann can get ", words(A, ", ", " or "), ". ", A[-1] + 2, " is more than seven, so that's ", len(A), " cases"); assert A[-1] + 2 == 8 > 7
case = [sum(t[0] == a for t in V) for a in A]
says("Ben can have zero to seven. ", case[0], " ways"); says("five are left, so ", case[1], " ways"); says("three are left, so ", case[2], " ways"); says("one is left, so ", case[3], " ways")
says(words(case, " plus "), " is"); says(va, " ways!")
print("OK", ans, "variant", va)
