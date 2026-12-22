"""Verify 2026-12-21-cube-every-color-used (amc_practice_amc10_counting_template:c1-656).

Faces: U(top) D(bottom) F(front) B(back) L(left) R(right) = 0..5. Colors 0=red 1=white 2=blue.
Brute force: all 3^6 paintings, grouped into cubes (orbits under the 24 rotations).
"""
from itertools import product
from collections import Counter

U, D, F, B, L, R = range(6)
OPP = {U: D, D: U, F: B, B: F, L: R, R: L}

# rotation = permutation p: the face at position i moves to position p[i]
spin = [U, D, R, L, F, B]          # about the vertical axis: F->R->B->L->F
roll = [R, L, F, B, U, D]          # about the front-back axis: U->R->D->L->U

def compose(p, q):                 # first p, then q
    return tuple(q[p[i]] for i in range(6))

ROT = {tuple(range(6))}
frontier = list(ROT)
while frontier:
    g = frontier.pop()
    for h in (spin, roll):
        n = compose(g, h)
        if n not in ROT:
            ROT.add(n); frontier.append(n)
assert len(ROT) == 24

def turn(col, p):                  # painting after the cube is turned by p
    out = [None] * 6
    for i in range(6):
        out[p[i]] = col[i]
    return tuple(out)

def canon(col):
    return min(turn(col, p) for p in ROT)

def cubes(colors=3, pred=lambda c: True):
    return {canon(c) for c in product(range(colors), repeat=6) if pred(c)}

# ---- question ----
allc = cubes()
every = {c for c in allc if len(set(c)) == 3}
assert len(allc) == 57
assert len(every) == 30
choices = [24, 27, 30, 33, 57]
assert choices.index(len(every)) == 2  # correct_index 2 -> C

# ---- Solution 1: families by color counts ----
def pattern(c):
    return tuple(sorted(Counter(c).values(), reverse=True))
fam = Counter(pattern(c) for c in every)
assert fam == {(4, 1, 1): 6, (3, 2, 1): 18, (2, 2, 2): 6}
assert 6 + 18 + 6 == 30

# 4-1-1: for one fixed color assignment (red x4, white x1, blue x1): 2 cubes, opposite or touching
c411 = {c for c in every if Counter(c) == {0: 4, 1: 1, 2: 1}}
assert len(c411) == 2
kinds = sorted(OPP[c.index(1)] == c.index(2) for c in c411)
assert kinds == [False, True]          # one touching, one opposite
# swapping the two lone colors is just a turn (both shapes)
for c in c411:
    sw = tuple({1: 2, 2: 1}.get(x, x) for x in c)
    assert canon(sw) == c
assert 3 * 2 == 6                       # 3 choices for the 4-face color

# 3-2-1: fixed assignment red x3, white x2, blue x1: 3 cubes
c321 = {c for c in every if Counter(c) == {0: 3, 1: 2, 2: 1}}
assert len(c321) == 3
# with blue on top, the two white faces: bottom+side / two touching sides / two opposite sides
def white_spot(c):
    # turn so blue is on top, classify the white pair
    for p in ROT:
        t = turn(c, p)
        if t[U] == 2:
            w = [i for i in range(6) if t[i] == 1]
            if D in w: return 'bottom+side'
            a, b = w
            return 'opposite sides' if OPP[a] == b else 'touching sides'
assert sorted(white_spot(c) for c in c321) == ['bottom+side', 'opposite sides', 'touching sides']
# every placement of 2 whites among the 5 non-top faces (10) falls in exactly these 3 cubes
lone_top = Counter()
for w in [(a, b) for a in [D, F, B, L, R] for b in [D, F, B, L, R] if a < b]:
    c = [0] * 6; c[U] = 2; c[w[0]] = 1; c[w[1]] = 1
    lone_top[white_spot(tuple(c))] += 1
assert lone_top == {'bottom+side': 4, 'touching sides': 4, 'opposite sides': 2}
assert 3 * 2 == 6 and 6 * 3 == 18       # 3 x 2 color choices, 3 shapes each

# 2-2-2: 6 cubes, sorted by how many opposite pairs match in color
c222 = {c for c in every if pattern(c) == (2, 2, 2)}
def solid_pairs(c):
    return sum(c[a] == c[OPP[a]] for a in (U, F, L))
sp = Counter(solid_pairs(c) for c in c222)
assert sp == {3: 1, 1: 3, 0: 2}        # no cube has exactly 2 matching pairs
# the two with no matching pair are mirror images (left <-> right swap), and no turn joins them
zero = sorted(c for c in c222 if solid_pairs(c) == 0)
mirror = lambda c: tuple(c[[U, D, F, B, R, L][i]] for i in range(6))
assert canon(mirror(zero[0])) == zero[1] and zero[0] != zero[1]
# in those, each color's two faces touch along an edge
for c in zero:
    for col in range(3):
        a, b = [i for i in range(6) if c[i] == col]
        assert OPP[a] != b
# one matching pair: 3 cubes = which color is the matching pair (the other 4 faces go W W B B round the band)
one = [c for c in c222 if solid_pairs(c) == 1]
assert sorted({next(c[a] for a in (U, F, L) if c[a] == c[OPP[a]]) for c in one}) == [0, 1, 2]

# ---- "cubes that skip a color" (the hook): 27, so all-three (30) wins ----
two = cubes(2)
assert len(two) == 10
byred = Counter(sum(1 for x in c if x == 0) for c in two)
assert [byred[k] for k in range(7)] == [1, 1, 2, 2, 2, 1, 1]
# 2 reds: opposite / touching; 3 reds: around a corner / in a row (U shape)
three_red = [c for c in two if c.count(0) == 3]
def corner(c):
    r = [i for i in range(6) if c[i] == 0]
    return all(OPP[a] != b for a in r for b in r)
assert sorted(corner(c) for c in three_red) == [False, True]
skip = {c for c in allc if len(set(c)) < 3}
assert len(skip) == 3 * 10 - 3 == 27
assert 30 > 27 and 30 + 27 == 57

# ---- traps ----
assert 30 - 6 == 24          # A: forgot the 4-1-1 family
assert 57 - 3 * 10 == 27     # B: subtract the three tens, forget to add back the 3 one-color cubes
assert 30 + 3 == 33          # D: also count the three one-color cubes
assert len(allc) == 57       # E: no "every color" rule

# ---- variant: every color used AND exactly one white face ----
var = {c for c in every if c.count(1) == 1}
assert len(var) == 10
vb = Counter((c.count(0), c.count(2)) for c in var)
assert vb == {(4, 1): 2, (3, 2): 3, (2, 3): 3, (1, 4): 2}
assert 2 + 3 + 3 + 2 == 10

print("all checks pass: answer 30 (C); 57 free, 27 skip a color; variant 10")
