"""Verify c1-732: two overlapping circles in a rectangle, 5 colors. Run: python3 verify.py"""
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


O, A, M, Z = range(4)  # outside, left moon, overlap, right moon
E = [(O, A), (A, M), (M, Z), (Z, O)]
# borders from the figure (circles r 65 at (120,100), (180,100) in a 280 x 180 box): sample both sides of each circle
def region(x, y):
    a, b = (x - 120) ** 2 + (y - 100) ** 2 < 65 ** 2, (x - 180) ** 2 + (y - 100) ** 2 < 65 ** 2
    return M if a and b else A if a else Z if b else O
import math
found = set()
for cx in (120, 180):
    for i in range(3600):
        t = (i + .37) * math.pi / 1800
        p = [region(cx + r * math.cos(t), 100 + r * math.sin(t)) for r in (64.999, 65.001)]
        found.add(frozenset(p))
assert found == {frozenset(e) for e in E}

choices, correct_index = [180, 240, 256, 260, 320], 3
said(", ".join(map(w, choices[:4])) + ", or " + w(choices[4]))
G = color(4, E, 5)
ans = len(G)
assert ans == choices[correct_index]
said(w(ans) + " colorings! That's choice D")
same, diff = sum(c[O] == c[M] for c in G), sum(c[O] != c[M] for c in G)
assert same == mul(5, 4, 4) == 80 and diff == mul(5, 4, 3, 3) == 180
said(w(same) + " plus " + w(diff) + " is")

# Solution 2: a row, minus the rows whose ends match
row = color(4, E[:3], 5)
bad = [c for c in row if c[O] == c[Z]]
assert len(row) == mul(5, 4, 4, 4) == 320 and len(bad) == mul(5, 4, 3) == 60
assert all(len({c[O], c[A], c[M]}) == 3 for c in bad)
said(w(len(row)) + " minus " + w(len(bad)) + " is")
assert len(row) - len(bad) == ans

# Traps
assert choices[0] == diff and choices[4] == len(row) and choices[2] == 4 ** 4
assert choices[1] == 5 * 4 * 4 * 3  # outside, both moons, then always 3 for the overlap
opts = lambda c: 5 - len({c[A], c[Z]})
assert {opts(c) for c in G if c[A] == c[Z]} == {4} and {opts(c) for c in G if c[A] != c[Z]} == {3}

# Variant: 2 x 2 window, panes 0 1 / 2 3, 4 colors
V = color(4, [(0, 1), (0, 2), (1, 3), (2, 3)], 4)
v1, v2 = sum(c[0] == c[3] for c in V), sum(c[0] != c[3] for c in V)
assert v1 == mul(4, 3, 3) == 36 and v2 == 4 * 3 * 2 * 2 == 48 and len(V) == 84
said("that's " + w(v2))
said(w(v1) + " plus " + w(v2) + " is")
said(w(len(V)) + " ways!")
v, ans = len(V), ans
before("Eighty-four ways!", w(v))
before("Two hundred sixty colorings!", w(ans))
assert N["scenes"][[x["id"] for x in N["scenes"]].index("variant")]["lines"][2].endswith("not every color has to be used.")
assert sum(len(set(c)) == 4 for c in V) == 24 != v  # the reading that rule shuts out
print("all checks pass: answer", ans, "variant", v)
