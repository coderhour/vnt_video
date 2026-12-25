"""Bank c1-319: 48 x 84 ft floor, largest square tiles, corner-to-corner line passes 10 tiles (choice B, index 1). Variant 40 x 72 -> 13."""
import json, os
from fractions import Fraction as F
from itertools import combinations, permutations, product
from math import comb, gcd, isqrt

HERE = os.path.dirname(os.path.abspath(__file__))
N = {s["id"]: s["lines"] for s in json.load(open(HERE + "/narration.json"))["scenes"]}
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """number -> spoken words"""
    if n < 0: return "negative " + w(-n)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000: return ONES[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")


def said(scene, line, *parts):
    """narration scene, 1-based line, contains every (derived) part in this order"""
    t, i = N[scene][line - 1].lower(), 0
    for p in parts:
        p = w(p) if isinstance(p, int) else p.lower()
        j = t.find(p, i)
        assert j >= 0, (scene, line, p, t)
        i = j + len(p)


def before_reveal(word, *scenes):
    for s in scenes:
        for l in N[s]: assert word not in l.lower().replace(",", ""), (s, word, l)


CHOICES, CI = [7, 10, 11, 12, 28], 1


def tile(a, b): return max(t for t in range(1, min(a, b) + 1) if a % t == 0 == b % t)


def columns(h, k):
    """h rows, k columns: per column, how many tiles have their open inside on the line y = h x / k"""
    return [sum(1 for j in range(h) if F(h * i, k) < j + 1 and j < F(h * (i + 1), k)) for i in range(k)]


a, b = 48, 84
t = tile(a, b); h, k = a // t, b // t
col = columns(h, k); ans = sum(col)
assert (t, h, k, ans) == (12, 4, 7, 10) and CHOICES[CI] == ans
assert not [x for x in range(1, k) if h * x % k == 0]  # no point where four tiles meet, on the way
said("question", 2, a, b); said("question", 5, *CHOICES)
x, y, steps = a, b, []
for p in (2, 2, 3):
    assert x % p == 0 == y % p; x //= p; y //= p; steps += [x, y]
assert (x, y) == (h, k) and gcd(x, y) == 1
said("sol1-tile", 1, a, b); said("sol1-tile", 3, 2, *steps[:2], 2, *steps[2:4], 3, *steps[4:]); said("sol1-tile", 4, h, k, "two times two times three is twelve")
said("sol1-tile", 5, t, h, k); said("sol1-walk", 3, k, k - 1, h, h - 1); said("sol1-walk", 5, h, "over", k)
assert 1 + (k - 1) + (h - 1) == ans; said("sol1-answer", 1, 1, k - 1, h - 1); said("sol1-answer", 3, ans)
for sc in ("intro", "asked"): before_reveal("ten", sc)
assert all(" ten " not in " " + l.lower().replace(",", "").replace(".", "") + " " for s in ("sol1-tile", "sol1-walk") for l in N[s]) and "ten" not in " ".join(N["sol1-answer"][:2]).lower().split()
# solution 2
lev = [F(k * j, h) for j in range(1, h)]
assert lev == [F(7, 4), F(7, 2), F(21, 4)] and lev == [1 + F(3, 4), 3 + F(1, 2), 5 + F(1, 4)]
inside = [int(v) + 1 for v in lev]; assert inside == [2, 4, 6] == [i + 1 for i, n in enumerate(col) if n == 2]
said("sol2", 3, h, k, k, "over", h, "one and three quarters"); said("sol2", 4, "one and three quarters", "column", inside[0])
said("sol2", 5, "three and a half", inside[1], "five and a quarter", inside[2]); said("sol2", 6, *col, ans)
# traps
assert [k, h + k, t, h * k] == [CHOICES[i] for i in (0, 2, 3, 4)]
said("traps", 1, h + k, h, k); said("traps", 2, k, "one tile per column", col.count(2)); said("traps", 3, t); said("traps", 4, h * k, h, k); assert h * k - ans > h * k / 2
# variant
A, B = 40, 72
T = tile(A, B); H, K = A // T, B // T; v = sum(columns(H, K))
assert (T, H, K, v) == (8, 5, 9, 13) and 1 + (K - 1) + (H - 1) == v and gcd(H, K) == 1
said("variant", 1, A, B); said("variant-answer", 1, A, B, T, T); said("variant-answer", 2, H, K, H, K); said("variant-answer", 3, 1, K - 1, H - 1)
said("variant-answer", 4, 1, K - 1, H - 1); said("variant-answer", 5, v); assert all("thirteen" not in l.lower() for l in N["variant"] + N["variant-answer"][:4])
# recap: largest tiles -> no meeting point on the way, for every floor up to 60 x 60
for p in range(1, 61):
    for q in range(1, 61):
        g = tile(p, q); assert gcd(p // g, q // g) == 1
        if p <= 20 and q <= 20: assert sum(columns(p // g, q // g)) == p // g + q // g - 1
# pre-pause floor is drawn 900 x 600 with no tiles, not 84 : 48
assert F(900, 600) != F(84, 48)
print("OK", ans, col, "variant", v)
