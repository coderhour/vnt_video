"""Verify c1-748: cake in 4 parts, 3 colors, turned cakes count once. Run: python3 verify.py"""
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


def ring(k):
    return color(4, [(0, 1), (1, 2), (2, 3), (3, 0)], k)  # top, right, bottom, left


turns = lambda c: {c[i:] + c[:i] for i in range(4)}
def cakes(k):
    return {min(turns(c)) for c in ring(k)}


choices, correct_index = [3, 4, 6, 9, 18], 2
said(", ".join(map(w, choices[:4])) + ", or " + w(choices[4]))
G, K = ring(3), cakes(3)
ans = len(K)
assert ans == choices[correct_index]
said(w(ans) + " cakes! That's choice C")
before("Six cakes!", "six")

# Solution 1: by number of colors
by = Counter(len(set(c)) for c in K)
assert by == {2: 3, 3: 3}
said(w(by[2]) + " plus " + w(by[3]) + " is")
assert len({frozenset(c) for c in K if len(set(c)) == 2}) == 3
assert all(c[0] == c[2] and c[1] == c[3] and c[1:] + c[:1] == (c[1], c[0]) * 2 for c in G if len(set(c)) == 2)
twice = lambda c: [x for x, n in Counter(c).items() if n == 2][0]
assert {twice(c) for c in K if len(set(c)) == 3} == {0, 1, 2}
for c in G:
    if len(set(c)) == 3:
        x = twice(c)
        assert (c[0] == c[2] == x) != (c[1] == c[3] == x)
        assert c[2:] + c[:2] == tuple(x if y == x else 3 - x - y for y in c)  # half turn = the other two trade places

# Solution 2: 18 colorings, grouped
same, diff = sum(c[0] == c[2] for c in G), sum(c[0] != c[2] for c in G)
assert same == 3 * 2 * 2 == 12 and diff == mul(3, 2) == 6
said(w(same) + " plus " + w(diff) + " is " + w(len(G)) + " colorings")
two, three = [c for c in G if len(set(c)) == 2], [c for c in G if len(set(c)) == 3]
assert len(two) == 3 * 2 == 6 and len(three) == 12
said(w(len(two)) + " of them use two colors")
said("the other " + w(len(three)) + " use all three colors")
assert all(len(turns(c)) == 2 for c in two) and all(len(turns(c)) == 4 for c in three)

# Traps
assert choices[0] == sum(c[0] == c[2] and c[1] == c[3] for c in K)
assert choices[4] == len(G) and choices[3] == len(G) // 2 and choices[1] == len(G) // 4 and len(G) % 4

# Variant: 4 colors
V = cakes(4)
vb = Counter(len(set(c)) for c in V)
assert vb == {2: 6, 3: 12, 4: 6}
assert vb[2] == len(list(combinations(range(4), 2))) and vb[3] == 4 * 3 and vb[4] == len(list(permutations(range(3))))
said(w(vb[2]) + " plus " + w(vb[3]) + " plus " + w(vb[4]) + " is")
v = len(V)
said(w(v) + " cakes!")
before("Twenty-four cakes!", w(v))
assert len(three) // 4 == by[3] == 3  # four looks each
print("all checks pass: answer", ans, "variant", v)
