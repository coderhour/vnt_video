"""Verify c1-742: center circle + ring of 4, 4 colors. Run: python3 verify.py"""
import json, os
from collections import Counter
from itertools import product, combinations, permutations

HERE = os.path.dirname(os.path.abspath(__file__))
N = json.load(open(HERE + "/narration.json"))
TEXT = " ".join(l for s in N["scenes"] for l in s["lines"]).lower()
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


def mul(*f):
    """Product, and the narration says it as 'a times b times c'."""
    said(" times ".join(map(w, f)))
    p = 1
    for x in f:
        p *= x
    return p


def before(line_start, word):
    """No line before the one starting with line_start has the word, except the choice row."""
    for s in N["scenes"]:
        for l in s["lines"]:
            if l.startswith(line_start):
                return
            assert "?" in l and s["id"] == "question" or word not in l.lower(), l
    raise AssertionError("no line " + line_start)


def color(n, edges, k):
    return [c for c in product(range(k), repeat=n) if all(c[a] != c[b] for a, b in edges)]


C, T, R, B, L = range(5)  # center, top, right, bottom, left
RING = [(T, R), (R, B), (B, L), (L, T)]
E = [(C, x) for x in (T, R, B, L)] + RING
choices, correct_index = [72, 84, 96, 108, 144], 0
said(", ".join(map(w, choices[:4])) + ", or " + w(choices[4]))
G = color(5, E, 4)
ans = len(G)
assert ans == choices[correct_index]
said(w(ans) + " colorings! That's choice A")
before("Seventy-two colorings!", w(ans))


def ring(k):
    return color(4, [(0, 1), (1, 2), (2, 3), (3, 0)], k)  # top, right, bottom, left


r3 = ring(3)
same, diff = sum(c[0] == c[2] for c in r3), sum(c[0] != c[2] for c in r3)
assert same == mul(3, 2, 2) == 12 and diff == mul(3, 2) == 6
assert all(c[1] == c[3] == 3 - c[0] - c[2] for c in r3 if c[0] != c[2])
said(w(same) + " plus " + w(diff) + " is " + w(len(r3)))
assert mul(4, len(r3)) == ans

# Solution 2: by number of ring colors
by = Counter(len(set(c)) for c in r3)
assert by == {2: 6, 3: 12} and by[3] == mul(2, 3, 2)
for c in r3:
    if len(set(c)) == 3:
        x = [k for k, n in Counter(c).items() if n == 2][0]
        assert (c[0] == c[2] == x) != (c[1] == c[3] == x)
said(w(by[2]) + " plus " + w(by[3]) + " is " + w(len(r3)))

# Traps
row = len(color(4, [(0, 1), (1, 2), (2, 3)], 3))
assert row == 24 == 3 * 2 ** 3 and 4 * row == choices[2]
assert len(ring(4)) == choices[1]
assert mul(4, 3) * 3 * 2 * 2 == choices[4]  # center, top, bottom, then 2 each for left and right
assert choices[3] == 4 * 27 and 27 > row
said("needs " + w(choices[3] // 4) + " ways for the ring. Even a row of four has only " + w(row))

# Variant: 5 colors
v = len(color(5, E, 5))
r4 = ring(4)
s4, d4 = sum(c[0] == c[2] for c in r4), sum(c[0] != c[2] for c in r4)
assert s4 == mul(4, 3, 3) == 36 and d4 == 4 * 3 * 2 * 2 == 48
said(w(s4) + " plus " + w(d4) + " is " + w(len(r4)))
assert v == mul(5, len(r4)) == 420
said(w(v) + " colorings!")
before("Four hundred twenty colorings!", w(v))
assert mul(4, 3, 2, 2, 2) == choices[2]
print("all checks pass: answer", ans, "variant", v)
