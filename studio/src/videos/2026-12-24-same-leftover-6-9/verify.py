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

# n in 1..200 with n % 6 == n % 9. Choices 22, 66, 67, 68, 100; correct_index 3.
CH, IDX = [22, 66, 67, 68, 100], 3
R = range(1, 201); M = lambda n: n % 6 == n % 9
win = [n for n in R if M(n)]; assert len(win) == CH[IDX] == 68
assert (10 % 6, 10 % 9) == (4, 1)
# solution 1
assert [n for n in range(1, 19) if M(n)] == [1, 2, 3, 4, 5, 18] and all(n % 6 == n % 9 == n for n in range(1, 6))
assert (6 % 6, 6 % 9) == (0, 6) and [(n % 6, n % 9) for n in (7, 8)] == [(1, 7), (2, 8)]
assert all(abs(n % 6 - n % 9) == 3 for n in range(9, 18)) and 18 % 6 == 18 % 9 == 0
assert all(((n + 18) % 6, (n + 18) % 9) == (n % 6, n % 9) for n in range(1, 400))
assert 11 * 18 == 198 and len([n for n in win if n <= 198]) == 66 and [n for n in win if n > 198] == [199, 200] and 199 - 198 == 1
# solution 2
lcm = lambda a, b: a * b // gcd(a, b)
assert lcm(6, 9) == 18 and all((n - n % 6) % 18 == 0 for n in win)
mult = list(range(0, 201, 18)); assert len(mult) == 12 and mult[-1] == 198
allc = [m + r for m in mult for r in range(6)]; assert len(allc) == 72
out = [x for x in allc if x not in R]; assert out == [0, 201, 202, 203] and sorted(set(allc) - set(out)) == win
said("zero itself, and " + lst(out[1:]))
# traps
assert len([n for n in R if n % 9 == 0]) == CH[0] and 9 % 6 == 3
assert 11 * 6 == CH[1] and len([n for n in win if n != 200]) == CH[2] and len(R) // 2 == CH[4] and F(6, 18) == F(1, 3)
# variant: 4 and 10, 1..150
v = [n for n in range(1, 151) if n % 4 == n % 10]; assert len(v) == 31 and lcm(4, 10) == 20
b = [n for n in v if n <= 20]; said("in the first block, " + lst(b) + " match"); assert len(b) == 4 and 7 * 20 == 140
assert len([n for n in v if n <= 140]) == 28 and [n for n in v if n > 140] == [141, 142, 143]
print("ok: 68 (D); variant 31")
