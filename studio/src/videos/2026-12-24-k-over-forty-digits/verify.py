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

# k/40, k = 1..40, exactly 2 digits after the point. Choices 4, 8, 10, 12, 16; correct_index 2.
CH, IDX = [4, 8, 10, 12, 16], 2
def digits(x):
    d = 0
    while x.denominator != 1: x *= 10; d += 1; assert d < 20
    return d
def dec(x):
    """spoken decimal"""
    d = digits(x); n = int(x * 10 ** d); s = str(n).zfill(d + 1)
    return W(int(s[:-d])) + " point " + " ".join(U[int(c)] for c in s[-d:]) if d else W(n)
K = range(1, 41); D = {k: digits(F(k, 40)) for k in K}
win = [k for k in K if D[k] == 2]
assert len(win) == CH[IDX] == 10
assert digits(F(12, 100)) == 2 and digits(F(7, 100)) == 2 and digits(F(30, 100)) == 1
assert 40 * 25 == 1000
said("That's " + dec(F(1, 40)))
said(f"Two over forty is {dec(F(2,40))}. Three gives {dec(F(3,40))}. Four gives {dec(F(4,40))}.")
said("Count the digits: " + ", ".join(W(D[k]) for k in (1, 2, 3, 4)))
said(f"Five gives {dec(F(5,40))}. Six gives {dec(F(6,40))}. Seven gives {dec(F(7,40))}. Eight gives {dec(F(8,40))}.")
assert F(4, 40) == F(1, 10) and D[40] == 0
for b in range(10): assert [k for k in range(4*b+1, 4*b+5) if D[k] == 2] == [4*b+2]
# solution 2
H = [k for k in K if (F(k, 40) * 100).denominator == 1]; Te = [k for k in K if (F(k, 40) * 10).denominator == 1]
assert H == [k for k in K if k % 2 == 0] and len(H) == 20 and Te == [k for k in K if k % 4 == 0] and len(Te) == 10
assert F(2, 40) == F(5, 100) and F(1, 40) * 100 == F(5, 2) and set(H) - set(Te) == set(win)
said(f"{lst(win[:3], '')}, and so on, up to {W(win[-1])}")
# traps
assert len([k for k in K if k % 10 == 0]) == CH[0] and dec(F(20, 40)) == "zero point five" and F(40, 40) == 1
assert len([k for k in win if F(k, 40) not in (F(1, 4), F(3, 4))]) == CH[1] and [k for k in win if k % 10 == 0] == [10, 30]
assert len(win + [20, 40]) == CH[3]
red = [k for k in K if gcd(k, 40) == 1]; assert len(red) == CH[4] and all(D[k] == 3 for k in red)
# variant: k/200, k = 1..100
V = range(1, 101); v = [k for k in V if digits(F(k, 200)) == 2]
assert len(v) == 45 and len([k for k in V if k % 2 == 0]) == 50 and len([k for k in V if k % 20 == 0]) == 5
assert all(digits(F(k, 200)) == 3 for k in V if k % 2) and F(2, 200) == F(1, 100) and F(20, 200) == F(1, 10)
assert set(v) == {k for k in V if k % 2 == 0 and k % 20}
assert [k for k in V if (F(k, 200) * 10).denominator == 1] == [20, 40, 60, 80, 100]  # only multiples of 20 give whole tenths
print("ok: 10 (C); variant 45")
