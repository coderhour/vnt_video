"""Verify c1-739: random 2-by-3 grid, 3 colors, P(no side neighbors match). Run: python3 verify.py"""
from fractions import Fraction as F
import json, os
from itertools import product, combinations

HERE = os.path.dirname(os.path.abspath(__file__))
TEXT = " ".join(l for s in json.load(open(HERE + "/narration.json"))["scenes"] for l in s["lines"]).lower()
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """Number -> spoken words, as in the narration."""
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    return w(n // 100) + " hundred" + (" " + w(n % 100) if n % 100 else "")


def said(s):
    """The narration really says this (numbers in s are computed, not typed)."""
    assert s.lower() in TEXT, "not in narration: " + s


def rows(n, k):
    return [c for c in product(range(k), repeat=n) if all(a != b for a, b in zip(c, c[1:]))]


def rings(n, k):
    return [c for c in rows(n, k) if c[0] != c[-1]]


frac = lambda f: w(f.numerator) + " over " + w(f.denominator)
choices, correct_index = [F(1, 27), F(2, 27), F(1, 9), F(4, 27), F(2, 9)], 1


def good(top, bot):
    return all(a != b for a, b in zip(top, bot)) and all(a != b for r in (top, bot) for a, b in zip(r, r[1:]))


def prob(cols):
    """Brute force over every coloring of a 2-by-cols grid."""
    A = list(product("RBG", repeat=cols))
    n = sum(good(t, b) for t in A for b in A)
    return n, len(A) ** 2


n, total = prob(3)
ans = F(n, total)
assert ans == choices[correct_index] and total == 3 ** 6
said(", ".join(frac(c) for c in choices[:4]) + ", or " + frac(choices[4]))
said(frac(ans) + "! That's choice B")
said("That's " + w(total) + ", and they're all equally likely")
A = list(product("RBG", repeat=3))
assert any(good(t, b) and t[0] == b[1] for t in A for b in A)  # corner touch may match
assert any(good(t, b) and len(set(t + b)) == 2 for t in A for b in A)  # two colors can be enough

# Solution 1: columns
pairs = list(product("RBG", repeat=2))
cols = [p for p in pairs if p[0] != p[1]]
fit = lambda p: [q for q in cols if q[0] != p[0] and q[1] != p[1]]
assert len(cols) == 3 * 2 == 6 and all(len(fit(p)) == 3 for p in cols)
name = dict(R="red", B="blue", G="green")
p = ("R", "B")
tops, bots = [c for c in "BRG" if c != p[0]], [c for c in "RBG" if c != p[1]]
said("next to red, so it's " + " or ".join(name[c] for c in tops))
said("next to blue, so it's " + " or ".join(name[c] for c in bots))
four = [(a, b) for a in tops for b in bots]
assert len(four) == 4 and [q for q in four if q[0] == q[1]] == [("G", "G")]
ok = [q for q in four if q[0] != q[1]]
assert sorted(ok) == sorted(fit(p))
t = [name[a] + " over " + name[b] for a, b in ok]
said("only three pairs fit: " + t[0] + ", " + t[1] + ", and " + t[2])
assert n == 6 * 3 * 3
said("six times three times three, " + w(n) + " good colorings out of " + w(total))
assert (n // 27, total // 27) == (2, 27) and n % 27 == total % 27 == 0

# Solution 2: chances
first, nxt, alone = F(len(cols), len(pairs)), F(3, len(pairs)), F(len(cols), len(pairs))
assert len(pairs) == 9 and first == F(2, 3) and nxt == F(1, 3) and first * nxt * nxt == ans
said("a chance of " + frac(first))
said(" times ".join(frac(x) + "," for x in (first, nxt)) + " times " + frac(nxt))

# Traps as spoken
assert first * nxt == choices[4] == F(*prob(2))
assert nxt * nxt == choices[2]
assert nxt ** 3 == choices[0]
assert first * nxt * alone == choices[3]
bf = sum(good(t[:2], b[:2]) and t[2] != b[2] for t in A for b in A)
assert F(bf, total) == choices[3]  # last column fine inside only

# Variant: 2-by-5 (transfer count and brute force over good columns)
g5 = [(q,) for q in cols]
for _ in range(4):
    g5 = [s + (q,) for s in g5 for q in cols if q[0] != s[-1][0] and q[1] != s[-1][1]]
assert all(good([c[0] for c in s], [c[1] for c in s]) for s in g5) and len(set(g5)) == len(g5)
v = F(len(g5), 3 ** 10)
assert v == first * nxt ** 4 == F(2, 243) and 3 ** 5 == 243
assert prob(4) == (6 * 3 ** 3, 3 ** 8)
said("five threes multiplied: " + w(3 ** 5))
said(frac(v) + "!")
# Figure: equal unit squares, no lengths, nothing to scale-check.
print("all checks pass: answer", ans, "variant", v)
