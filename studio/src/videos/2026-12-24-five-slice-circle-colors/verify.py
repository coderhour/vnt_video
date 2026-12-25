"""Verify c1-730: circle in 5 parts, 3 colors, border neighbors differ. Run: python3 verify.py"""
from collections import Counter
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


choices, correct_index = [30, 32, 48, 96, 243], 0
G = rings(5, 3)
ans = len(G)
assert ans == choices[correct_index]
said(", ".join(w(c) for c in choices[:4]) + ", or " + w(choices[4]))
said(w(ans) + " colorings! That's choice A")
touch = lambda i, j: (i - j) % 5 in (1, 4)
assert all(sum(touch(i, j) for j in range(5)) == 2 for i in range(5))  # two border neighbors, two center-only
assert all(c[1:] + c[:1] in G and c[1:] + c[:1] != c for c in G)  # a turned coloring is another coloring

# Solution 1: at most twice, so 2 + 2 + 1
free = [s for r in range(6) for s in combinations(range(5), r) if not any(touch(i, j) for i, j in combinations(s, 2))]
assert max(map(len, free)) == 2
assert all(sorted(Counter(c).values()) == [1, 2, 2] for c in G)
def lonely(c):
    (col,) = [x for x, n in Counter(c).items() if n == 1]
    return c.index(col), col
by = Counter(map(lonely, G))
spots, cols = len({p for p, _ in by}), len({c for _, c in by})
assert len(by) == spots * cols and set(by.values()) == {2}
said(w(spots) + " times " + w(cols) + " times two makes")
assert spots * cols * 2 == ans
for c in G:
    p, col = lonely(c)
    r = [c[(p + k) % 5] for k in range(1, 5)]
    assert r[0] == r[2] != r[1] == r[3] and col not in r  # the other two take turns

# Solution 2
R5 = rows(5, 3)
assert len(R5) == 3 * 2 ** 4 == choices[2]
said("three times two to the fourth is " + w(len(R5)) + " rows")
assert sorted(c[:-1] for c in R5 if c[0] == c[-1]) == sorted(rings(4, 3))
r3, r4 = len(rings(3, 3)), len(rings(4, 3))
assert r3 == 3 * 2 * 1 and len(rows(4, 3)) == 3 * 2 ** 3 and r4 == len(rows(4, 3)) - r3 and ans == len(R5) - r4
said("three times two times one, " + w(r3) + " ways")
said("three times two cubed, " + w(len(rows(4, 3))) + ". Minus " + w(r3) + ", that's " + w(r4))
said(w(len(R5)) + " minus " + w(r4) + " is")

# Traps as spoken
assert 3 ** 5 == choices[4] and 2 ** 5 == choices[1]
assert 3 * 2 ** 5 == choices[3] == len(rows(6, 3)) == 2 * len(R5)
said(w(len(rows(6, 3))) + ", is what you'd get for a row of six parts: three times two to the fifth")

# Variant: 4 colors, all used
V = [c for c in rings(5, 4) if len(set(c)) == 4]
v = len(V)
assert all(sorted(Counter(c).values()) == [1, 1, 1, 2] for c in V)
twin = lambda c: [x for x, n in Counter(c).items() if n == 2][0]
pr = Counter((tuple(i for i in range(5) if c[i] == twin(c)), twin(c)) for c in V)
pairs = {p for p, _ in pr}
ordered = sum(not touch(i, j) and i != j for i in range(5) for j in range(5))
assert len(pairs) == 5 == ordered // 2 and ordered == 5 * 2 == 10
assert len({c for _, c in pr}) == 4 and set(pr.values()) == {6} and v == 5 * 4 * 6 == 120
assert 3 * 2 * 1 == 6 and all(sorted(Counter(c).values())[:3] == [1, 1, 1] for c in V)
said("three times two times one, " + w(set(pr.values()).pop()) + " ways")
said("five times four times six is")
said(w(v) + " colorings!")
# Figure: equal parts, no lengths, nothing to scale-check.
print("all checks pass: answer", ans, "variant", v)
