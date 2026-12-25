import json, os
from fractions import Fraction as F
from math import gcd, isqrt
TEXT = " ".join(l for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"] for l in s["lines"]).lower()
U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
T = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def W(n):
    if n < 20: return U[n]
    if n < 100: return T[n // 10] + ("-" + U[n % 10] if n % 10 else "")
    return U[n // 100] + " hundred" + (" " + W(n % 100) if n % 100 else "")
def lst(xs, last="and "):
    w = [W(x) for x in xs]
    return w[0] if len(w) == 1 else f"{w[0]} and {w[1]}" if len(w) == 2 else ", ".join(w[:-1]) + ", " + last + w[-1]
def said(s):
    """the words the narration speaks, built from computed data"""
    assert s.lower() in TEXT, "not spoken: " + s

# k^2 + 60 a perfect square, k >= 1. Choices 1, 2, 3, 4, 6; correct_index 1.
CH, IDX = [1, 2, 3, 4, 6], 1
sq = lambda n: isqrt(n) ** 2 == n
def ks(c):  # next square after k^2 is 2k+1 away, so 2k+1 > c is impossible: k < c is a safe bound
    return [k for k in range(1, c) if sq(k * k + c)]
win = ks(60); assert win == [2, 14] and len(win) == CH[IDX]
assert 5 * 5 == 25 and 7 * 7 == 49 and not sq(61)
# solution 1: side grows by j -> two strips j*k and a j*j corner
for j in range(1, 9):
    sol = [k for k in range(1, 60) if 2 * j * k + j * j == 60]
    assert sol == {2: [14], 6: [2]}.get(j, [])
    if j % 2: assert all((2 * j * k + j * j) % 2 for k in range(1, 60))
assert 60 - 4 == 56 == 4 * 14 and 14 ** 2 == 196 and 196 + 60 == 256 == 16 ** 2
assert 60 - 16 == 44 and 44 % 8 and 60 - 36 == 24 == 12 * 2 and 4 + 60 == 64 == 8 ** 2 and 8 * 8 > 60
# solution 2
def pairs(c): return [(a, c // a) for a in range(1, isqrt(c) + 1) if c % a == 0]
P = pairs(60); said("list the pairs: " + ", ".join(f"{W(a)} and {W(b)}" for a, b in P))
ok = [(a, b) for a, b in P if (a + b) % 2 == 0]
said("Only " + ", and ".join(f"{W(a)} and {W(b)}" for a, b in ok) + ", pass")
assert ok == [(2, 30), (6, 10)] and [(b - a) // 2 for a, b in ok] == [14, 2] and 30 - 2 == 28 and 10 - 6 == 4
# traps
assert len(P) == CH[4] and 60 - 1 == 59 and 59 % 2
assert len([k for k in range(-60, 60) if k and sq(k * k + 60)]) == CH[3] and len(win[:1]) == CH[0] and len(ok) < CH[2]
# variant
v = ks(45); assert v == [2, 6, 22] and len(v) == 3
Q = pairs(45); said("forty-five are " + ", ".join(f"{W(a)} and {W(b)}" for a, b in Q[:-1]) + f", and {W(Q[-1][0])} and {W(Q[-1][1])}")
assert all(a % 2 and b % 2 for a, b in Q); said("gives k: " + lst([(b - a) // 2 for a, b in Q])); assert 4 + 45 == 49
print("ok: 2 (B); variant 3")
