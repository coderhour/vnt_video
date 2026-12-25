"""Verify c1-997: marbles 10/8/6/4, at least 3 of each of two colors. Run: python3 verify.py"""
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


def hands(bag):
    return product(*(range(n + 1) for n in bag))


def longest_miss(bag, need):
    """Biggest hand with fewer than two colors at `need` or more, checked over every hand."""
    return max(sum(h) for h in hands(bag) if sum(x >= need for x in h) < 2)


bag, need = (10, 8, 6, 4), 3
choices, correct_index = [9, 13, 16, 17, 20], 3
said("%s red, %s blue, %s green and %s yellow marbles" % tuple(map(w, bag)))
said(", ".join(w(c) for c in choices[:4]) + ", or " + w(choices[4]))
top = longest_miss(bag, need)
ans = top + 1
assert ans == choices[correct_index] == 17
said(w(ans) + " marbles! That's choice D")
before("Seventeen marbles!", w(ans))
goal = lambda h: sum(x >= need for x in h) >= 2
assert goal((3, 3, 0, 0)) and goal((0, 0, 4, 3)) and not goal((10, 0, 0, 0))

# Solution 1: each color as the big one
big = [n + sum(min(m, need - 1) for j, m in enumerate(bag) if j != i) for i, n in enumerate(bag)]
assert big == [16, 14, 12, 10] and max(big) == top
said("ten plus two plus two plus two is " + w(big[0]))
said("eight plus two plus two plus two is only " + w(big[1]))
said("green would give " + w(big[2]) + ", and yellow " + w(big[3]))

# Solution 2: left in the bag
left = [n - (need - 1) for n in bag]
said("at least %s if it's red, %s if it's blue, %s if green, %s if yellow" % tuple(map(w, left)))
small = sorted(left)[:3]
said("the three smallest are %s, %s and %s. so at least %s marbles" % (*map(w, small[::-1]), w(sum(small))))
said("it starts with " + w(sum(bag)) + " marbles")
said(w(sum(bag)) + " minus " + w(sum(small)) + " is " + w(top))
assert sum(bag) - sum(small) == top

# Traps
assert choices[2] == top and choices[0] == 3 * need <= bag[0]
assert choices[1] == bag[0] + need == 10 + 1 + 1 + 1 and not goal((10, 1, 1, 1))
assert choices[4] == bag[0] + 3 * need + 1 > ans

# Variant
vb, vn = (12, 7, 5, 2), 4
said("%s red, %s blue, %s green and %s yellow marbles" % tuple(map(w, vb)))
vt = longest_miss(vb, vn)
assert vt == 12 + 3 + 3 + 2 == 20
said("twelve plus three plus three plus two is " + w(vt))
v = vt + 1
said(w(v) + " marbles!")
before("Twenty-one marbles!", w(v))
vbig = [n + sum(min(m, vn - 1) for j, m in enumerate(vb) if j != i) for i, n in enumerate(vb)]
assert vbig[0] == vt and all(x < vt for x in vbig[1:])  # red is the best big color
print("all checks pass: answer", ans, "variant", v)
