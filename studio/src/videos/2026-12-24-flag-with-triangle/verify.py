"""Verify c1-723: flag, triangle + 3 stripes, 4 colors. Run: python3 verify.py"""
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


T, M, U, L = range(4)  # triangle, middle, top (U), bottom (L)
E = [(T, M), (T, U), (T, L), (M, U), (M, L)]
choices, correct_index = [48, 64, 72, 96, 108], 0
said(", ".join(map(w, choices[:4])) + ", or " + w(choices[4]))
G = color(4, E, 4)
ans = len(G)
assert ans == choices[correct_index] == mul(4, 3, 2, 2)
said(w(ans) + " flags! That's choice A")
before("Forty-eight flags!", "forty-eight")
deg = Counter(x for e in E for x in e)
assert deg[T] == deg[M] == 3 and deg[U] == deg[L] == 2 and (U, L) not in E

# Solution 2
same, diff = [c for c in G if c[U] == c[L]], [c for c in G if c[U] != c[L]]
assert len(same) == mul(4, 3, 2) and all(len(set(c)) == 3 for c in same)
assert len(diff) == mul(4, 3, 2, 1) and all(len(set(c)) == 4 for c in diff)
said(w(len(same)) + " plus " + w(len(diff)) + " is")

# Traps: drop the forgotten borders and recount
drop = lambda *gone: len(color(4, [e for e in E if e not in gone], 4))
assert drop((T, U)) == choices[2] == mul(4, 3, 3, 2)
assert drop((T, U), (T, L)) == choices[4] == 4 * 3 * 3 * 3
assert drop((T, L), (M, L)) == choices[3] == 4 * 3 * 2 * 4
assert 4 * 4 * 2 * 2 == choices[1]  # middle given 4 choices, outer stripes still 2 each

# Variant: triangle 0, stripes 1-4 from the top, 5 colors
v = len(color(5, [(0, i) for i in range(1, 5)] + [(1, 2), (2, 3), (3, 4)], 5))
assert v == 5 * 4 * 3 ** 3 == mul(5, 4) * mul(3, 3, 3) == 540
said("five times four is " + w(20) + ". three times three times three is " + w(27))
said(w(20) + " times " + w(27) + " is")
said(w(v) + " flags!")
before("Five hundred forty flags!", w(v))
# Figures: every stripe has some of the triangle's slanted edge (apex y = 110) inside it, for both flags
for lines in ([10, 76.7, 143.3, 210], [10, 60, 110, 160, 210]):
    assert all(max(a, 10) < min(b, 210) for a, b in zip(lines, lines[1:]))
assert drop((T, L), (M, L)) == 4 * 3 * 2 * 4  # D as spoken: the bottom stripe may match its neighbors
print("all checks pass: answer", ans, "variant", v)
