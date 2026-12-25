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

# n in 2..50 with proper divisor sum n - 1. Choices 3, 4, 5, 6, 15; correct_index 2.
CH, IDX = [3, 4, 5, 6, 15], 2
def pd(n): return [d for d in range(1, n) if n % d == 0]
def s(n): return sum(pd(n))
R = range(2, 51); win = [n for n in R if s(n) == n - 1]
assert len(win) == CH[IDX] == 5
said("two works as well"); said("Up to fifty, that's " + lst(win))
assert pd(14) == [1, 2, 7] and s(14) == 10 and 14 - 1 == 13
# groups cover the whole range once
pr = [n for n in R if s(n) == 1]; odd = [n for n in R if n % 2 and n not in pr]; six = [n for n in R if n % 6 == 0]
twop = [2 * p for p in pr if p > 3 and 2 * p <= 50]; pw = [4, 8, 16, 32]; big = [20, 28, 40]; small = [44, 50]
assert sorted(pr + odd + six + twop + pw + big + small) == list(R)
assert [p for p in pr if s(p) == p - 1] == [2]
assert pd(9) == [1, 3] and s(9) == 4 and s(15) == 9
gap = {n: n - 1 - s(n) for n in odd}
assert max(odd) == 49 and len(odd) == 10
assert gap[9] == 4 and 9 - 1 == 8 and all(g > 4 for n, g in gap.items() if n != 9)
for n in six: assert n // 2 + n // 3 + n // 6 == n and s(n) >= n
assert pd(10) == [1, 2, 5] and s(10) == 8
g2 = [n - 1 - s(n) for n in twop]; assert twop[:2] == [10, 14] and g2[:2] == [1, 3] and g2 == sorted(set(g2))
said(f"Twenty gives {W(s(20))}, twenty-eight gives {W(s(28))}, and forty gives {W(s(40))}"); assert all(s(n) > n - 1 for n in big)
said(f"Forty-four gives {W(s(44))}, and fifty gives {W(s(50))}"); assert all(s(n) < n - 1 for n in small)
said("What's left? " + lst(pw)); assert [s(n) for n in pw] == [3, 7, 15, 31]
# solution 2
said("Its divisors are " + lst(pd(16) + [16])); assert s(16) + 16 == 31 == 2 * 16 - 1
# traps
assert [n for n in win if n <= 8] == [2, 4, 8] and CH[0] == 3 and len(win) - 1 == CH[1] and max(win) == 32 and 64 > 50
assert s(1) == 0 == 1 - 1 and len(win) + 1 == CH[3] and len(pr) == CH[4]
# variant: total exactly n, 2..40
v = [n for n in range(2, 41) if s(n) == n]; assert v == [6, 28] and pd(6) == [1, 2, 3]
assert all(s(n) > n for n in six if 6 < n <= 40) and all(s(n) < n for n in pr + odd + twop) and s(20) > 20 and s(40) > 40
print("ok: 5 (C); variant 2")
