"""verify.py for 2026-12-01-cube-neighbor-colors (amc_practice_amc8_counting_template:c1-749).
Fixed cube, 6 faces, k colors, faces sharing an edge differ. Brute force everything the narration says."""
from itertools import product
from math import perm

FACES = ["top", "bottom", "front", "back", "left", "right"]
OPP = {"top": "bottom", "bottom": "top", "front": "back", "back": "front", "left": "right", "right": "left"}
ADJ = [(a, b) for i, a in enumerate(FACES) for b in FACES[i + 1:] if OPP[a] != b]
assert len(ADJ) == 12  # a cube has 12 edges
for f in FACES:  # every face touches four others, all but its opposite
    assert sum(f in e for e in ADJ) == 4

def colorings(k):
    out = []
    for c in product(range(k), repeat=6):
        d = dict(zip(FACES, c))
        if all(d[a] != d[b] for a, b in ADJ):
            out.append(d)
    return out

PAIRS = [("top", "bottom"), ("front", "back"), ("left", "right")]
def n_split(d):
    return sum(d[a] != d[b] for a, b in PAIRS)

# --- main question ---
C4 = colorings(4)
choices = [72, 96, 144, 192, 216]
correct_index = 1
assert len(C4) == choices[correct_index] == 96

# two different pairs never share a color (each face of one pair touches both faces of every other pair)
for d in C4:
    for i in range(3):
        for j in range(3):
            if i != j:
                assert not set(d[f] for f in PAIRS[i]) & set(d[f] for f in PAIRS[j])
# "three split would need six colors, two split need two plus two plus one, five"
assert 2 + 2 + 2 == 6 and 2 + 2 + 1 == 5
assert all(n_split(d) <= 1 for d in C4)

# Solution 1: case one (all match) 4*3*2 = 24; case two (one pair split) 3 * (4*3*2*1) = 72
case1 = sum(n_split(d) == 0 for d in C4)
case2 = sum(n_split(d) == 1 for d in C4)
assert case1 == 4 * 3 * 2 == 24
assert 4 * 3 * 2 * 1 == 24 and case2 == 3 * 24 == 72
# each choice of split pair gives 24
for a, b in PAIRS:
    assert sum(1 for d in C4 if n_split(d) == 1 and d[a] != d[b]) == 24
assert case1 + case2 == 96

# Solution 2: near corner (top, front, right) 24 ways; far faces 2 options each, at most one takes the spare -> 4 ways
near = {}
for d in C4:
    near.setdefault((d["top"], d["front"], d["right"]), []).append(d)
assert len(near) == 4 * 3 * 2 == 24
for (t, f, r), lst in near.items():
    assert len({t, f, r}) == 3
    spare = ({0, 1, 2, 3} - {t, f, r}).pop()
    assert len(lst) == 4
    # options: bottom in {t, spare}, back in {f, spare}, left in {r, spare}
    for d in lst:
        assert d["bottom"] in (t, spare) and d["back"] in (f, spare) and d["left"] in (r, spare)
        assert [d["bottom"], d["back"], d["left"]].count(spare) <= 1
    # each far face touches exactly the two near faces that aren't its opposite, and the other two far faces
    for far in ("bottom", "back", "left"):
        touch = {x for e in ADJ if far in e for x in e} - {far}
        assert touch & {"top", "front", "right"} == {"top", "front", "right"} - {OPP[far]}
        assert {"bottom", "back", "left"} - {far} <= touch
assert 24 * 4 == 96

# --- traps (as spoken) ---
assert 72 == case2                     # bank note: only the one-split case
assert 24 * 2 * 2 * 2 == 192           # "gave each far face two options and multiplied"
assert len(C4) <= 192 < 216            # 216 is more than the 192 upper bound
# 144: in case two, each split face picks either leftover color on its own
assert 3 * 4 * 3 * 2 * 2 == 144
overcount = 0
for (a, b) in PAIRS:
    for d in C4:
        if all(d[x] == d[y] for x, y in PAIRS if (x, y) != (a, b)):
            overcount += 1  # every coloring with the other two pairs matched (split or not)
assert overcount == 144 == 72 + 3 * 24  # all-match cubes counted once per pair choice: counted again
assert 24 + 72 == 96

# --- variant: five colors ---
C5 = colorings(5)
assert len(C5) == 780
v = [sum(n_split(d) == s for d in C5) for s in range(4)]
assert v == [60, 360, 360, 0]
assert 5 * 4 * 3 == 60
assert 3 * (5 * 4 * 3 * 2) == 360
assert 3 * (5 * 4 * 3 * 2 * 1) == 360
assert 60 + 360 + 360 == 780
assert 780 not in choices
print("OK: 96 (choice B); traps 72, 144, 192, 216; variant 5 colors = 780")
