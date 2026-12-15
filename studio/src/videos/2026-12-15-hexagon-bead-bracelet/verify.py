"""Checks for 2026-12-15-hexagon-bead-bracelet.

Question amc_practice_amc10_counting_template:c1-665: hexagon corners red/blue/green, neighbors differ,
paintings equal under turns and flips. Answer 13 (choice B).
Corners are numbered 0..5 around the hexagon; colors 0=R, 1=B, 2=G.
"""
from collections import Counter
from fractions import Fraction
from itertools import product

R, B, G = 0, 1, 2


def proper(c):
    n = len(c)
    return all(c[i] != c[(i + 1) % n] for i in range(n))


def paintings(n, colors=3):
    return [c for c in product(range(colors), repeat=n) if proper(c)]


def turn(c, k):
    n = len(c)
    return tuple(c[(i + k) % n] for i in range(n))


def flip(c, k):  # mirror i -> k - i
    n = len(c)
    return tuple(c[(k - i) % n] for i in range(n))


def moves(n, flips=True):
    ms = [("turn", k) for k in range(n)]
    if flips:
        ms += [("flip", k) for k in range(n)]
    return ms


def apply(m, c):
    return turn(c, m[1]) if m[0] == "turn" else flip(c, m[1])


def groups(n, colors=3, flips=True):
    P = paintings(n, colors)
    seen, out = set(), []
    for c in P:
        if c in seen:
            continue
        orb = {apply(m, c) for m in moves(n, flips)}
        seen |= orb
        out.append(sorted(orb))
    return P, out


# ---- the question --------------------------------------------------------
P, GR = groups(6)
assert len(P) == 66
assert len(GR) == 13
choices = [11, 13, 14, 18, 66]
assert choices[1] == len(GR)  # correct_index 1

# ---- Solution 1: sort by color counts -----------------------------------
# no color on 4+ corners (pigeonhole: 4 of 6 corners always include neighbors)
assert all(max(Counter(c).values()) <= 3 for c in P)
# a color on 3 corners = every other corner
for c in P:
    for col, k in Counter(c).items():
        if k == 3:
            idx = [i for i in range(6) if c[i] == col]
            assert idx in ([0, 2, 4], [1, 3, 5])


def sig(c):
    return tuple(sorted(Counter(c).values(), reverse=True))


by_case = Counter(sig(g[0]) for g in GR)
assert by_case == {(3, 3): 3, (3, 2, 1): 6, (2, 2, 2): 4}, by_case
# case 1: two colors alternate, one group per pair of colors
two = [g for g in GR if sig(g[0]) == (3, 3)]
assert sorted(frozenset(g[0]) for g in two) == sorted(frozenset(s) for s in [{R, B}, {R, G}, {B, G}])
# a one-step turn swaps which color leads
assert turn((R, B) * 3, 1) == (B, R) * 3
# case 2: group decided by (triple color, single color): 3 x 2 = 6
c2 = {}
for g in GR:
    if sig(g[0]) == (3, 2, 1):
        cnt = Counter(g[0])
        key = (next(k for k, v in cnt.items() if v == 3), next(k for k, v in cnt.items() if v == 1))
        assert key not in c2
        c2[key] = g
assert len(c2) == 6
# the single corner can be moved to any of the other three corners by a turn
base = (R, B, R, B, R, G)
spots = {next(i for i in range(6) if apply(m, base)[i] == G) for m in moves(6, flips=False)
         if [apply(m, base)[i] for i in (0, 2, 4)] == [R, R, R]}
assert spots == {1, 3, 5}


# case 3 (2,2,2): classify by how many colors sit opposite themselves
def opposite_colors(c):
    return frozenset(col for col in set(c) if any(c[i] == col and c[(i + 3) % 6] == col for i in range(6)))


c3 = [c for c in P if sig(c) == (2, 2, 2)]
assert len(c3) == 24
assert Counter(len(opposite_colors(c)) for c in c3) == {3: 6, 1: 18}  # never 0, never 2
# all three opposite: R B G R B G, and a flip makes R G B R G B
assert flip((R, B, G, R, B, G), 0) == (R, G, B, R, G, B)
# exactly one opposite (say red at 0,3): blue at {1,5} or {2,4}, mirror images
ones = [c for c in c3 if opposite_colors(c) == {R} and c[0] == R]
assert sorted(ones) == sorted([(R, B, G, R, G, B), (R, G, B, R, B, G)])
# the two ways are mirror images: the mirror line runs through the midpoints of sides 1-2 and 4-5
# (perpendicular to the red-red diagonal); flip(c, 3) maps i -> 3 - i
assert flip((R, B, G, R, G, B), 3) == (R, G, B, R, B, G)
assert (R, G, B, R, B, G) in {apply(m, (R, B, G, R, G, B)) for m in moves(6)}
# group count for "only X opposite": one per X
g3 = [g for g in GR if sig(g[0]) == (2, 2, 2)]
assert Counter(len(opposite_colors(g[0])) for g in g3) == {3: 1, 1: 3}
assert sorted(min(opposite_colors(g[0])) for g in g3 if len(opposite_colors(g[0])) == 1) == [R, B, G]
# no color opposite is impossible: reds at 0,2, blue at 1, blue's partner at 3 or 5 -> greens neighbors
for bp in (3, 5):
    rest = [i for i in range(6) if i not in (0, 2, 1, bp)]
    assert abs(rest[0] - rest[1]) in (1, 5), rest  # the two greens are neighbors
assert 3 + 6 + 4 == 13
# group sizes: two-color groups 2 looks, all others 6 looks; 3*2 + 10*6 = 66 (the 18 trap check)
sizes = Counter(len(g) for g in GR)
assert sizes == {2: 3, 6: 10} and 3 * 2 + 10 * 6 == 66

# ---- Solution 2: score = moves that keep a painting ---------------------
# count 66 by coloring the odd corners (1,3,5) first
tot = Counter()
for odd in product(range(3), repeat=3):
    ways = 1
    for a, b in zip(odd, odd[1:] + odd[:1]):
        ways *= 2 if a == b else 1  # even corner between a and b: colors other than a,b
    tot[len(set(odd))] += ways
assert tot == {1: 24, 2: 36, 3: 6} and sum(tot.values()) == 66
assert 3 * 8 == 24 and 18 * 2 == 36 and 6 * 1 == 6
assert 66 / 12 == 5.5
# every group's score (sum over its looks of moves keeping that look) is 12
for g in GR:
    score = sum(sum(apply(m, c) == c for m in moves(6)) for c in g)
    assert score == 12
# alternating: 2 looks, each kept by 6 moves; six-look group: each kept by 2 moves
assert sum(apply(m, (R, B) * 3) == (R, B) * 3 for m in moves(6)) == 6
assert sum(apply(m, base) == base for m in moves(6)) == 2


def kept(m):
    return sum(apply(m, c) == c for c in P)


fix = {m: kept(m) for m in moves(6)}
assert fix[("turn", 0)] == 66
assert fix[("turn", 1)] == fix[("turn", 5)] == 0
assert fix[("turn", 2)] == fix[("turn", 4)] == 6
assert fix[("turn", 3)] == 6
# flip(c,k): i -> k-i ; even k = axis through corners k/2 and k/2+3, odd k = through side midpoints
for k in (0, 2, 4):
    assert fix[("flip", k)] == 24 == 3 * 2 * 2 * 2
for k in (1, 3, 5):
    assert fix[("flip", k)] == 0
assert sum(fix.values()) == 156 == 66 + 12 + 6 + 72
assert 156 // 12 == 13 and 156 % 12 == 0

# ---- traps ---------------------------------------------------------------
assert 66 / 6 == 11                                   # A: divide by six turns
assert Fraction(66 + 6 + 6 + 6, 6) == 14              # C: turns only (Burnside without flips)
_, GRrot = groups(6, flips=False)
assert len(GRrot) == 14                               # = groups when mirror images count twice
# the one group split by ignoring flips is R B G R B G vs R G B R G B
split = [g for g in GR if len({apply(m, g[0]) for m in moves(6, False)}) < len(g)]
assert len(split) == 1 and sig(split[0][0]) == (2, 2, 2) and len(opposite_colors(split[0][0])) == 3
assert 18 > 13                                        # D: too many, groups already hold all 66
assert len(P) == 66                                   # E: counts paintings, not groups

# ---- variant: pentagon, same rules -> 3 -----------------------------------
P5, G5 = groups(5)
assert len(P5) == 30 == 3 * 5 * 2
assert len(G5) == 3
assert all(sig(c) == (2, 2, 1) for c in P5)           # no color 3 times, two colors can't alternate on 5
singles = sorted(next(k for k, v in Counter(g[0]).items() if v == 1) for g in G5)
assert singles == [R, B, G]                            # the once-used color decides the group
assert all(sum(apply(m, c) == c for m in moves(5)) == 1 for c in P5)   # only do-nothing keeps any
assert 30 // 10 == 3

print("all checks passed: hexagon 66 paintings -> 13 groups; pentagon variant 30 -> 3")

# variant: with the single color at corner 0, the other four alternate in 2 ways, swapped by the flip through corner 0
p5 = [c for c in P5 if c[0] == R and Counter(c)[R] == 1]
assert sorted(p5) == sorted([(R, B, G, B, G), (R, G, B, G, B)])
assert flip((R, B, G, B, G), 0) == (R, G, B, G, B)
