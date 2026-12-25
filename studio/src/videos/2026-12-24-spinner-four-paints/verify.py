"""Verify c1-708: spinner, 5 sections, 4 colors, touching sections differ. Run: python3 verify.py"""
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


choices, correct_index = [180, 240, 243, 324, 972], 1
G = rings(5, 4)
ans = len(G)
assert ans == choices[correct_index]
said(", ".join(w(c) for c in choices[:4]) + ", or " + w(choices[4]))
said(w(ans) + " ways! That's choice B")

# numbered sections: a turned coloring is a different coloring, and always counts too; a color may be skipped
assert all(c[1:] + c[:1] in G and c[1:] + c[:1] != c for c in G)
assert any(len(set(c)) == 3 for c in G)

# Solution 1: sections 1 and 3 first
same = [c for c in G if c[0] == c[2]]
diff = [c for c in G if c[0] != c[2]]
opts = lambda pool, fix, i: sorted({c[i] for c in pool if all(c[j] == v for j, v in fix.items())})
assert len({c[0] for c in same}) == 4
for a in range(4):
    assert len(opts(same, {0: a}, 1)) == 3 and len(opts(same, {0: a}, 3)) == 3
    for d in opts(same, {0: a}, 3):
        assert len(opts(same, {0: a, 3: d}, 4)) == 2
assert len(same) == 4 * 3 * 3 * 2
said("four times three times three times two makes " + w(len(same)))
pairs = {(c[0], c[2]) for c in diff}
assert len(pairs) == 4 * 3
for a, b in pairs:
    assert len(opts(diff, {0: a, 2: b}, 1)) == 2
    f4 = opts(diff, {0: a, 2: b}, 3)
    assert b not in f4 and a in f4 and len(f4) == 3
    assert opts(diff, {0: a, 2: b, 3: a}, 4) == [x for x in range(4) if x != a]  # three choices
    for d in f4:
        if d != a:
            assert len(opts(diff, {0: a, 2: b, 3: d}, 4)) == 2
    tail = len({(c[3], c[4]) for c in diff if (c[0], c[2]) == (a, b)})
    assert tail == 3 + 2 * 2
said("three plus four, " + w(tail) + " ways")
assert len(diff) == 12 * 2 * tail
said("Twelve times two times " + w(tail) + " is " + w(len(diff)))
said(w(len(same)) + " plus " + w(len(diff)))
assert len(same) + len(diff) == ans

# Solution 2: row minus matching ends = ring one shorter
R5 = rows(5, 4)
assert len(R5) == 4 * 3 ** 4
said("four times three to the fourth is " + w(len(R5)) + " rows")
bad = [c for c in R5 if c[0] == c[-1]]
assert sorted(c[:-1] for c in bad) == sorted(rings(4, 4))
r3, r4 = len(rings(3, 4)), len(rings(4, 4))
assert r3 == 4 * 3 * 2 and len(rows(4, 4)) == 4 * 3 ** 3 and r4 == len(rows(4, 4)) - r3 and ans == len(R5) - r4
said("four times three times two, " + w(r3) + " ways")
said("four times three cubed is " + w(len(rows(4, 4))) + " rows. Minus " + w(r3) + ", that's " + w(r4))
said(w(len(R5)) + " minus " + w(r4) + " is")

# Traps as spoken
assert len(R5) == choices[3]
assert 3 ** 5 == choices[2]
assert 4 * 3 ** 5 == choices[4] == 3 * len(R5)
assert min(len({x for x in range(4) if x not in (c[0], c[3])}) for c in rows(4, 4)) == 2
low = len(rows(4, 4)) * 2
said("at least " + w(low))
assert choices[0] < low <= ans

# Variant: 4 sections, 5 colors
v = len(rings(4, 5))
rv, bv = len(rows(4, 5)), len(rings(3, 5))
assert rv == 5 * 4 ** 3 and bv == 5 * 4 * 3 == sum(c[0] == c[-1] for c in rows(4, 5)) and v == rv - bv == 260
said("five times four cubed, " + w(rv))
said("five times four times three, " + w(bv))
said(w(rv) + " minus " + w(bv) + " is")
said(w(v) + " ways!")
# Figure: equal sectors, no lengths, nothing to scale-check.
print("all checks pass: answer", ans, "variant", v)
