"""Verify every number in 2026-12-15-turn-the-painted-cube.

Question amc_practice_amc10_counting_template:c1-659: each face of a cube gets one of 4 colors,
faces sharing an edge differ, not every color has to be used, cubes that turn into each other
count once. Choices 4, 6, 10, 15, 30; answer 10 (index 2).
"""
from itertools import product, combinations
from math import comb

# Faces: 0 Top, 1 Bottom, 2 Front, 3 Back, 4 Left, 5 Right. Opposite pairs (0,1), (2,3), (4,5).
T, Bo, F, Ba, L, R = range(6)
OPP = {T: Bo, Bo: T, F: Ba, Ba: F, L: R, R: L}
ADJ = [(a, b) for a, b in combinations(range(6), 2) if OPP[a] != b]
assert len(ADJ) == 12  # 12 edges, each shared by two faces

# Rotations as face permutations p: new_face_colors[p[i]] = colors[i].
# Quarter turn about the vertical axis: Front -> Right -> Back -> Left -> Front.
YAW = {T: T, Bo: Bo, F: R, R: Ba, Ba: L, L: F}
# Quarter turn about the left-right axis: Top -> Front -> Bottom -> Back -> Top.
PITCH = {L: L, R: R, T: F, F: Bo, Bo: Ba, Ba: T}


def compose(p, q):  # first p then q
    return tuple(q[p[i]] for i in range(6))


ident = tuple(range(6))
gens = [tuple(YAW[i] for i in range(6)), tuple(PITCH[i] for i in range(6))]
G = {ident}
frontier = [ident]
while frontier:
    nxt = []
    for g in frontier:
        for h in gens:
            c = compose(g, h)
            if c not in G:
                G.add(c)
                nxt.append(c)
    frontier = nxt
assert len(G) == 24  # the 24 ways a cube can sit


def turn(col, p):
    out = [None] * 6
    for i in range(6):
        out[p[i]] = col[i]
    return tuple(out)


def valid(col):
    return all(col[a] != col[b] for a, b in ADJ)


def canon(col):
    return min(turn(col, p) for p in G)


def classes(k):
    fixed = [c for c in product(range(k), repeat=6) if valid(c)]
    return fixed, {canon(c) for c in fixed}


# ---- The question: 4 colors -------------------------------------------------
fixed4, cubes4 = classes(4)
assert len(fixed4) == 96        # still cube (the 2026-12-01 video's answer)
assert len(cubes4) == 10        # turning allowed: the answer
choices = [4, 6, 10, 15, 30]
assert choices[2] == 10         # correct_index = 2, choice C

by_used = {}
for c in cubes4:
    by_used.setdefault(len(set(c)), []).append(c)
assert sorted(by_used) == [3, 4]
assert len(by_used[3]) == 4 and len(by_used[4]) == 6

# Fact 1: only opposite faces can match; every cube uses at least 3 colors (a corner).
for c in fixed4:
    for a, b in ADJ:
        assert c[a] != c[b]
    assert len({c[T], c[F], c[R]}) == 3
# Fact 2: each color sits on one face or on one opposite pair (never on two pairs).
for c in fixed4:
    for col in set(c):
        faces = [i for i in range(6) if c[i] == col]
        assert len(faces) in (1, 2)
        if len(faces) == 2:
            assert OPP[faces[0]] == faces[1]
# Fact 3: 3 colors <=> all three pairs matched; 4 colors <=> exactly one pair split.
for c in fixed4:
    split = sum(c[a] != c[OPP[a]] for a in (T, F, L))
    assert (len(set(c)), split) in [(3, 0), (4, 1)]

# Solution 1: one cube per color set in each case.
assert comb(4, 3) == 4          # 3-color cubes: pick the 3 colors
assert comb(4, 2) == 6          # 4-color cubes: pick the 2 colors of the split pair
assert 4 + 6 == 10
# The color set decides the cube: same set -> one class.
for k, lst in by_used.items():
    if k == 3:
        assert len({frozenset(c) for c in lst}) == 4
    else:
        splits = {frozenset((c[a], c[OPP[a]])) for c in lst for a in (T, F, L) if c[a] != c[OPP[a]]}
        assert len(splits) == 6
# Concrete cubes used on screen (paint colors blue, yellow, pink, orange; red/green are kept for trap/correct).
BLUE, YELLOW, PINK, ORANGE = 0, 1, 2, 3
# 3-color cube: blue top/bottom, yellow front/back, pink left/right. Every other placement of those
# three colors on the three pairs is a turn of it.
base3 = (BLUE, BLUE, YELLOW, YELLOW, PINK, PINK)
placements = set()
for x, y, z in [(BLUE, YELLOW, PINK), (BLUE, PINK, YELLOW), (YELLOW, BLUE, PINK),
                (YELLOW, PINK, BLUE), (PINK, BLUE, YELLOW), (PINK, YELLOW, BLUE)]:
    c = (x, x, y, y, z, z)
    placements.add(c)
    assert canon(c) == canon(base3)
assert len(placements) == 6     # 6 still-cube looks, 1 cube
# 4-color cube: pink top, orange bottom (split pair), blue front/back, yellow left/right.
base4 = (PINK, ORANGE, BLUE, BLUE, YELLOW, YELLOW)
swapped = (ORANGE, PINK, BLUE, BLUE, YELLOW, YELLOW)   # pink and orange traded
HALF_FB = (Bo, T, F, Ba, R, L)                          # half turn about the front-back axis (flip over)
assert HALF_FB in G
assert turn(base4, HALF_FB) == swapped
# quarter turn about the top-bottom axis trades the blue and yellow pairs
assert turn(base4, gens[0]) == (PINK, ORANGE, YELLOW, YELLOW, BLUE, BLUE)

# Solution 2: count the still cube, then divide by looks per cube.
fixed_by_used = {3: 0, 4: 0}
for c in fixed4:
    fixed_by_used[len(set(c))] += 1
assert fixed_by_used[3] == 4 * 3 * 2 == 24          # top pair 4, front pair 3, side pair 2
assert fixed_by_used[4] == 3 * (4 * 3 * 2 * 1) == 72  # pick the split pair, then 4*3*2*1
for k, looks in [(3, 6), (4, 12)]:
    for c in by_used[k]:
        orbit = {turn(c, p) for p in G}
        assert len(orbit) == looks
assert 3 * 2 == 6        # 3-color looks: color on top (3 pairs), color in front (2 pairs)
assert 6 * 2 == 12       # 4-color looks: face for green (6), axis for red (2)
assert 24 // 6 == 4 and 72 // 12 == 6 and 4 + 6 == 10
assert 96 == 24 + 72

# ---- Traps ------------------------------------------------------------------
assert comb(4, 3) == 4                                   # 4: only the 3-color cubes
assert comb(4, 2) == 6                                   # 6: only the 4-color cubes
assert comb(4, 1) + comb(4, 2) + comb(4, 3) + comb(4, 4) == 15   # 15: one cube per nonempty color set
assert all(len(set(c)) >= 3 for c in fixed4)          # 1 or 2 colors cannot fill a corner
assert 4 * 6 + 6 == 30                                   # 30: 3-color cubes never turned (24) + 6
assert 96 > 30                                            # not even turning at all gives 96, no choice

# ---- Variant: 5 colors ------------------------------------------------------
fixed5, cubes5 = classes(5)
assert len(cubes5) == 55
cnt = {}
for c in cubes5:
    cnt[len(set(c))] = cnt.get(len(set(c)), 0) + 1
assert cnt == {3: 10, 4: 30, 5: 15}
assert comb(5, 3) == 10
assert 5 * comb(4, 2) == 30        # leave one color out (5), split pair from the other 4 (6)
assert 5 * 3 == 15                 # matched color (5), partner of one leftover color (3)
assert 10 + 30 + 15 == 55
# 5-color cubes: each (matched color, pairing) is exactly one cube.
keys = set()
for c in cubes5:
    if len(set(c)) == 5:
        m = [col for col in set(c) if c.count(col) == 2][0]
        pairs = frozenset(frozenset((c[a], c[OPP[a]])) for a in (T, F, L) if c[a] != c[OPP[a]])
        keys.add((m, pairs))
assert len(keys) == 15
# 5 colors can't split all three pairs (needs 6).
assert 2 + 2 + 2 == 6 > 5
print("all checks pass: 4 colors -> 10 cubes (4 + 6); variant 5 colors -> 55 (10 + 30 + 15)")
