"""Verify c1-744 (5 posts, 4 colors, neighbors differ, first == last), the variant (6 colors) and every spoken number."""
from itertools import product


def ok(c):
    return all(a != b for a, b in zip(c, c[1:]))


def rows(k, n):
    return [c for c in product(range(k), repeat=n) if ok(c)]


def fences(k):
    return [c for c in rows(k, 5) if c[0] == c[4]]


choices, correct_index = [36, 48, 72, 81, 84], 4
F = fences(4)
assert len(F) == 84 == choices[correct_index]

# asked: the two spoken examples; not all colors needed
R, B, G, Y = range(4)
assert (R, B, R, G, R) in F
assert ok((R, B, R, B, G)) and (R, B, R, B, G) not in F      # fails ONLY because its ends differ
assert any(len(set(c)) < 4 for c in F)


def cases(k):
    f = fences(k)
    return [c for c in f if c[2] == c[0]], [c for c in f if c[2] != c[0]]


# solution 1: post 5 is fixed by posts 1-4; case split; choices at each step taken from the data
assert len({c[:4] for c in F}) == len(F)
nxt = lambda f, pre: {c[len(pre)] for c in f if c[:len(pre)] == pre}
one, two = cases(4)
for f, want in ((one, (4, 3, 1, 3, 1)), (two, (4, 3, 2, 2, 1))):
    for i, w in enumerate(want):
        assert {len(nxt(f, c[:i])) for c in f} == {w}
assert len(one) == 4 * 3 * 1 * 3 == 36 and len(two) == 4 * 3 * 2 * 2 == 48
assert nxt(two, (R, B, G)) == {B, Y}                        # dodges red and green
assert 36 + 48 == 84

# solution 2: four-post rows, minus those whose 4th matches the 1st
four = rows(4, 4)
bad = [c for c in four if not ok(c + (c[0],))]
assert len(four) == 4 * 3 * 3 * 3 == 108
assert all(c[3] == c[0] and len(set(c[:3])) == 3 for c in bad) and len(bad) == 4 * 3 * 2 == 24
assert bad == [c for c in four if c[3] == c[0]]
assert 108 - 24 == 84

# traps
assert len(one) == choices[0] and len(two) == choices[1]     # one case only (bank notes)
assert 4 * 3 * 3 * 2 == choices[2]                           # 4th post always two choices
assert len(nxt(F, (R, B, R))) == 3                           # ... but it has three here
assert 3 * 3 * 3 * 3 == choices[3]                           # three choices for each of posts 1-4
assert len(nxt(F, ())) == 4                                  # ... but the first gets four

# variant: 6 colors
V = fences(6)
v1, v2 = cases(6)
assert len(v1) == 6 * 5 * 1 * 5 == 150 and len(v2) == 6 * 5 * 4 * 4 == 480
assert len(V) == 150 + 480 == 630
assert len(rows(6, 4)) == 6 * 5 * 5 * 5 == 750
assert len([c for c in rows(6, 4) if c[3] == c[0]]) == 6 * 5 * 4 == 120 and 750 - 120 == 630
assert 630 not in choices + [260, 240, 66, 30]               # not a sibling's or the parent's result
print("OK: 84 (choice E) = 36 + 48 = 108 - 24; variant 630 = 150 + 480 = 750 - 120")
