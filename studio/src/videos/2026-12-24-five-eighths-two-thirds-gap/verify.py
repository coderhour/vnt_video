"""Smallest denominator strictly between 5/8 and 2/3 (amc8 arithmetic c1-010). Every number the narration says."""
import json, os
from fractions import Fraction as F
from math import lcm

NAR = {s["id"]: s["lines"] for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"]}
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000: return ONES[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")


def say(scene, line, *parts):
    """The narration line contains these derived numbers / phrases, in this order."""
    t, i = NAR[scene][line].lower(), 0
    for p in parts:
        p = w(p) if isinstance(p, int) else p
        j = t.find(p, i)
        assert j >= 0, (scene, line, p, t)
        i = j + len(p)


def between(d, lo, hi): return [t for t in range(d + 1) if lo < F(t, d) < hi]
def best(d, hi): return max(t for t in range(d + 1) if F(t, d) < hi)
def smallest(lo, hi): return next(d for d in range(1, 1000) if between(d, lo, hi))


LO, HI = F(5, 8), F(2, 3)
CHOICES = [9, 11, 12, 24, 48]
N = smallest(LO, HI)
assert N == CHOICES[1] == 11 and between(N, LO, HI) == [7]  # correct_index 1
# Solution 1: the best try of each bottom
B = {d: best(d, HI) for d in range(1, N + 1)}
V = {d: F(B[d], d) for d in B}
assert all(V[d] <= LO for d in range(1, N)) and V[N] > LO
assert V[1] == 0 and V[3] == F(1, 3); say("list", 3, "bottom one gives zero", "bottom three gives one third")
assert [d for d in V if V[d] == F(1, 2)] == [2, 4, 6] and F(1, 2) == F(4, 8) < LO
say("list", 4, 2, 4, 6, "one half", "four eighths")
assert B[5] == 3; say("list", 5, "bottom five", "three fifths")
assert 3 * 8 < 5 * 5; say("list", 6, 3, 8, 3 * 8, 5, 5, 5 * 5)
assert B[7] == 4 and 4 * 8 < 5 * 7; say("list", 7, "bottom seven", "four sevenths", 4 * 8, 5 * 7)
assert V[8] == LO; say("list", 8, "bottom eight", "five eighths itself")
assert B[9] == 5; say("list", 9, "bottom nine", "five ninths")
assert B[10] == 6 and V[10] == F(3, 5); say("list", 10, "bottom ten", "six tenths", "three fifths")
assert B[11] == 7 and 7 * 8 > 5 * N and 7 * 3 < 2 * N
say("list", 11, "seven on top", 7, 8, 7 * 8, 5, 5 * N); say("list", 12, 7, 3, 7 * 3, 2, 2 * N)
say("list", 13, N, "choice b")
# Solution 2: 3(8n - 5d) + 8(2d - 3n) = d, both gaps are whole numbers >= 1
for n in range(60):
    for d in range(1, 90):
        a, b = 8 * n - 5 * d, 2 * d - 3 * n
        assert 3 * a + 8 * b == d and (a > 0 and b > 0) == (LO < F(n, d) < HI)
        assert 3 * a == 24 * n - 15 * d and 8 * b == 16 * d - 24 * n
say("gap", 3, "three copies", 24, 15, "at least", 3); say("gap", 4, "eight copies", 16, 24, "at least", 8)
assert 3 + 8 == N; say("gap", 5, 3, "plus", 8); say("gap", 6, N, "seven elevenths")
# Traps
assert F(6, 9) == HI and not between(9, LO, HI)
assert F(8, 12) == HI and best(12, HI) == 7 and F(7, 12) < LO; say("traps", 1, 12, "eight twelfths", "seven twelfths", 7 * 8, 5 * 12)
assert lcm(8, 3) == 24 and (LO * 24, HI * 24) == (15, 16) and not between(24, LO, HI); say("traps", 2, 24, 15, 16)
assert (LO * 48, HI * 48) == (30, 32) and between(48, LO, HI) == [31]; say("traps", 4, 48, 31, 30, 32, N)
# Variant: between 3/4 and 4/5
lo, hi = F(3, 4), F(4, 5)
v = smallest(lo, hi)
assert v == 9 and between(v, lo, hi) == [7]
W = {d: F(best(d, hi), d) for d in range(1, v)}
assert all(W[d] < lo for d in (1, 2, 3, 5, 6, 7)) and W[4] == W[8] == lo
assert [best(d, hi) for d in (5, 6, 7)] == [3, 4, 5]; say("variant-answer", 1, "three fifths", "four sixths")
assert 5 * 4 + 1 == 3 * 7; say("variant-answer", 2, "five sevenths", 5, 4, 5 * 4, 3, 7, 3 * 7)
say("variant-answer", 3, 7, 4, 7 * 4, 3, 3 * v); assert 28 > 27
say("variant-answer", 4, v); say("variant-answer", 5, "seven ninths", 7, 5, 7 * 5, 4, 9, 4 * 9); assert 35 < 36
say("list", 1, "biggest", "under two thirds", "equal doesn't count")
say("traps", 0, 9, "six ninths", "two thirds"); say("traps", 3, 15, 16, 24)
assert [W[d] for d in (1, 2, 3)] == [0, F(1, 2), F(2, 3)]; say("variant-answer", 0, "under four fifths", 1, 2, 3, "under three fourths")
say("variant-answer", 1, *[d for d in W if W[d] == lo], "three fourths itself", 5, 6); say("variant-answer", 3, "after eight"); assert v == 8 + 1
print("ok:", N, "(B); variant", v)
