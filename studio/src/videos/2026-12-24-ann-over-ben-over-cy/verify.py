"""ann-over-ben-over-cy: brute force, and every spoken number re-derived."""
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

CH, IDX = [7, 12, 14, 19, 72], 1
def order(n): return [t for t in splits(n, 3) if t[0] > t[1] > t[2]]  # (Ann, Ben, Cy)
W = order(12); ans = len(W)
assert ans == CH[IDX] and CH.count(ans) == 1
says(ans, " ways! Choice B.")
def bens(W, c): return sorted(b for a, b, k in W if k == c)
# Solution 1: by Cy's share; it stops because 4 + 5 + 6 is too many
assert min(c + (c + 1) + (c + 2) for c in range(4, 13)) == 4 + 5 + 6 == 15 > 12 and max(t[2] for t in W) == 3
says("Cy gets none: Ben can have ", words(bens(W, 0), ", ", " or ")); says("At six, they tie. ", len(bens(W, 0)), " ways"); assert 12 - 6 == 6
says("Ben needs at least two. Ben can have ", words(bens(W, 1), ", ", " or "), ". ", len(bens(W, 1)), " ways")
assert 11 - 5 == 6 and 11 - 6 == 5
says("ten are left. Ben can have ", words(bens(W, 2), ", ", " or "), ". At five, they tie. ", len(bens(W, 2)), " ways")
assert [t for t in W if t[2] == 3] == [(5, 4, 3)]
says("Add the cases: ", words([len(bens(W, c)) for c in range(4)], " plus "), " is")
assert len(order(11)) != 11 and len(order(13)) != 13      # "just a coincidence"
# Solution 2
S = splits(12, 3); rows = [sum(t[2] == c for t in S) for c in range(13)]
assert rows == list(range(13, 0, -1))
says(words(rows[:3], " plus "), ", all the way down to one, is ", len(S))
tie = [[t for t in S if t[i] == t[j]] for i, j in ((0, 1), (1, 2), (0, 2))]
assert [len(t) for t in tie] == [7, 7, 7] and sorted(t[0] for t in tie[0]) == list(range(7))
assert set(tie[0]) & set(tie[1]) & set(tie[2]) == {(4, 4, 4)} == set(tie[0]) & set(tie[1])
T = set().union(*tie); says("Three times seven is ", 21); says("twenty-one minus two: ", len(T), " ways with a tie")
D = [t for t in S if len(set(t)) == 3]
says(len(S), " minus ", len(T), " is ", len(D)); assert len(D) == 6 * ans
says(len(D), " over six is ", ans)
# Traps
assert CH[4] == len(D) and CH[0] == sum(t[2] > 0 for t in W) and ans - CH[0] == 5
allties = [t for t in S if t[0] >= t[1] >= t[2]]; assert CH[3] == len(allties) and (8, 2, 2) in allties
ab = [t for t in S if t[0] >= t[1] > t[2]]; assert CH[2] == len(ab) and set(ab) - set(W) == {(6, 6, 0), (5, 5, 2)}
for l, i in zip("ACDE", (0, 2, 3, 4)): says("Choice ", l, ", ", CH[i])
# Variant: 10 candies
V = order(10); va = len(V); assert 3 + 4 + 5 == 12 > 10 and va == 8
says("Cy gets none: Ben can have ", words(bens(V, 0), ", ", " or "), ". At five, they tie. ", len(bens(V, 0)), " ways")
says("nine are left. Ben can have ", words(bens(V, 1), ", ", " or "), ". At five, Ben passes Ann. ", len(bens(V, 1)), " ways")
assert 10 - 1 - 5 == 4 < 5
assert [t for t in V if t[2] == 2] == [(5, 3, 2)] and 10 - 2 - 4 == 4
says(words([len(bens(V, c)) for c in range(3)], " plus "), " is"); says(va, " ways!")
print("OK", ans, "variant", va)
