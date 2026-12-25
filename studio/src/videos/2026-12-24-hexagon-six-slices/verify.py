"""Verify c1-741: hexagon in 6 triangles, 3 colors, border neighbors differ. Run: python3 verify.py"""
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


choices, correct_index = [48, 64, 66, 96, 192], 2
G = rings(6, 3)
ans = len(G)
assert ans == choices[correct_index]
said(", ".join(w(c) for c in choices[:4]) + ", or " + w(choices[4]))
said(w(ans) + "! That's choice C")

# the hexagon stays still: turned copies are separate colorings, though a turn can also give the same one back
turn = lambda c: c[1:] + c[:1]
assert all(turn(c) in G for c in G) and any(turn(c) != c for c in G) and any(turn(turn(c)) == c for c in G)
assert len({min(c[i:] + c[:i] for i in range(6)) for c in G}) < ans

# Solution 1: odd triangles (index 0, 2, 4) first, split by how many colors they use
pat, tot = Counter(), Counter()
for odd in product(range(3), repeat=3):
    n = len(set(odd))
    even = [sum(x not in (a, b) for x in range(3)) for a, b in zip(odd, odd[1:] + odd[:1])]  # triangles 2, 4, 6
    assert sorted(even) == {1: [2, 2, 2], 2: [1, 1, 2], 3: [1, 1, 1]}[n]
    pat[n] += 1
    tot[n] += even[0] * even[1] * even[2]
    assert even[0] * even[1] * even[2] == sum((c[0], c[2], c[4]) == odd for c in G)
assert pat[1] == 3 and tot[1] == 3 * 2 * 2 * 2 and pat[2] == 3 * 2 * 3 and tot[2] == pat[2] * 2 and pat[3] == tot[3] == 3 * 2 * 1
said("three times two times two times two makes " + w(tot[1]))
said("That's " + w(pat[2]))
said(w(pat[2]) + " times two is " + w(tot[2]))
said("three times two times one, " + w(pat[3]) + " ways")
said(w(tot[1]) + " plus " + w(tot[2]) + " plus " + w(tot[3]))
assert sum(tot.values()) == ans

# Solution 2: ring(n) = row(n) - ring(n-1)
ring = {3: len(rings(3, 3))}
assert ring[3] == 3 * 2 * 1
for n in range(4, 8):
    R = rows(n, 3)
    assert len(R) == 3 * 2 ** (n - 1)
    assert sorted(c[:-1] for c in R if c[0] == c[-1]) == sorted(rings(n - 1, 3))
    ring[n] = len(R) - ring[n - 1]
    assert ring[n] == len(rings(n, 3))
row = lambda n: len(rows(n, 3))
said("three times two to the fifth is " + w(row(6)) + " rows")
said("three times two cubed, " + w(row(4)) + ". Minus " + w(ring[3]) + ", that's " + w(ring[4]))
said("three times two to the fourth, " + w(row(5)) + ". Minus " + w(ring[4]) + ", that's " + w(ring[5]))
said(w(row(6)) + " minus " + w(ring[5]) + " is")
assert ring[6] == ans

# Traps as spoken
assert row(6) == choices[3] and 3 * 2 ** 6 == choices[4] == 2 * row(6)
assert 2 ** 6 == choices[1] and 3 * 2 ** 4 * 1 == choices[0]
for c in rows(5, 3):
    assert sum(x not in (c[0], c[4]) for x in range(3)) == (2 if c[0] == c[4] else 1)

# Variant: 7 triangles
v = ring[7]
assert v == 126 == row(7) - ans
said("three times two to the sixth, " + w(row(7)))
said(w(row(7)) + " minus " + w(ans) + " is")
said(w(v) + " colorings!")
# Figure: regular hexagon, no lengths, nothing to scale-check.
print("all checks pass: answer", ans, "variant", v)
