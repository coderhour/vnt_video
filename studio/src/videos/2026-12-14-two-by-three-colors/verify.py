"""Verify c1-697: 2-by-3 board, colors R/B/Y, side neighbors differ. Every spoken number checked."""
from itertools import product

C = "RBY"


def colorings(cols, colors=C):
    """All valid colorings of a 2-by-cols board as (top tuple, bottom tuple)."""
    out = []
    for top in product(colors, repeat=cols):
        for bot in product(colors, repeat=cols):
            ok = all(top[i] != bot[i] for i in range(cols))
            ok &= all(top[i] != top[i + 1] and bot[i] != bot[i + 1] for i in range(cols - 1))
            if ok:
                out.append((top, bot))
    return out


choices = [36, 48, 54, 72, 96]
correct_index = 2
ans = len(colorings(3))
assert ans == 54 == choices[correct_index], ans

# question/asked: corner-only touching may match; colorings with only two colors exist (checkerboards)
two_color = [c for c in colorings(3) if len(set(c[0] + c[1])) == 2]
assert len(two_color) == 6
assert any(c[0][0] == c[1][1] for c in colorings(3))  # diagonal squares can match

# Solution 1: first column 6; every column has exactly 3 next columns
cols = [(a, b) for a in C for b in C if a != b]
assert len(cols) == 6 == 3 * 2
for a, b in cols:
    nxt = [(c, d) for c in C for d in C if c != a and d != b and c != d]
    assert len(nxt) == 3
# the worked example: red over blue
a, b = "R", "B"
tops = [c for c in C if c != a]
bots = [d for d in C if d != b]
assert set(tops) == {"B", "Y"} and set(bots) == {"R", "Y"}
assert len(tops) * len(bots) == 4
pairs = sorted((c, d) for c in tops for d in bots if c != d)
assert pairs == [("B", "R"), ("B", "Y"), ("Y", "R")]  # blue/red, blue/yellow, yellow/red; Y/Y fails
assert 6 * 3 * 3 == 54

# Solution 2: top row first
top_rows = [t for t in product(C, repeat=3) if t[0] != t[1] and t[1] != t[2]]
assert len(top_rows) == 12 == 3 * 2 * 2
aba = [t for t in top_rows if t[0] == t[2]]
abc = [t for t in top_rows if len(set(t)) == 3]
assert len(aba) == 6 and len(abc) == 6


def bottoms(t):
    return [b for (tt, b) in colorings(3) if tt == t]


# red, blue, red
rbr = bottoms(("R", "B", "R"))
assert sorted({b[1] for b in rbr}) == ["R", "Y"]
assert len([b for b in rbr if b[1] == "R"]) == 4 == 2 * 2
assert [b for b in rbr if b[1] == "Y"] == [("B", "Y", "B")]
assert len(rbr) == 5
for t in aba:
    assert len(bottoms(t)) == 5
# red, blue, yellow
rby = bottoms(("R", "B", "Y"))
assert sorted({b[1] for b in rby}) == ["R", "Y"]
mid_r = [b for b in rby if b[1] == "R"]
assert sorted({b[0] for b in mid_r}) == ["B", "Y"] and {b[2] for b in mid_r} == {"B"} and len(mid_r) == 2
mid_y = [b for b in rby if b[1] == "Y"]
assert {b[0] for b in mid_y} == {"B"} and sorted({b[2] for b in mid_y}) == ["B", "R"] and len(mid_y) == 2
assert len(rby) == 4
for t in abc:
    assert len(bottoms(t)) == 4
assert 6 * 5 == 30 and 6 * 4 == 24 and 30 + 24 == 54

# Traps (as spoken)
# 96: every square after the first gets two choices -> 3 * 2^5; also some squares touch two colored neighbors
assert 3 * 2 ** 5 == 96
# 72: last column skips the inside check -> 6 * 3 * 4
last_free = sum(1 for a, b in cols for c in C for d in C if c != a and d != b) // 6
assert last_free == 4 and 6 * 3 * 4 == 72
# 48: every top row treated like red, blue, yellow -> 12 * 4
assert 12 * 4 == 48
# 36: choices shrink -> 6 * 3 * 2
assert 6 * 3 * 2 == 36
assert sorted([96, 72, 48, 36, 54]) == sorted(choices)

# Variant: 2-by-4, same colors and rule
v = len(colorings(4))
assert v == 162 == 6 * 3 * 3 * 3, v

# Off-scale check: no lengths shown; the board is 6 unit squares only (nothing to measure).
print("all checks pass: answer", ans, "variant", v)
