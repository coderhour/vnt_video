"""Verify c1-785 (painted 4x4x4, 18 bare -> how many with exactly two painted faces) + variant + every spoken number."""
from itertools import product

FACES = ["L", "R", "Bo", "T", "Bk", "F"]  # x=0, x=n-1, y=0 (bottom), y=n-1 (top), z=0 (back), z=n-1 (front)


def paint_counts(n, painted):
    """Return dict k -> number of unit cubes with exactly k painted faces."""
    cnt = {}
    for x, y, z in product(range(n), repeat=3):
        k = 0
        k += ("L" in painted and x == 0) + ("R" in painted and x == n - 1)
        k += ("Bo" in painted and y == 0) + ("T" in painted and y == n - 1)
        k += ("Bk" in painted and z == 0) + ("F" in painted and z == n - 1)
        cnt[k] = cnt.get(k, 0) + 1
    return cnt


def configs(n, bare):
    out = []
    for mask in range(64):
        p = {FACES[i] for i in range(6) if mask >> i & 1}
        c = paint_counts(n, p)
        if c.get(0, 0) == bare:
            out.append((p, c))
    return out


# ---------- main question ----------
cfg = configs(4, 18)
assert cfg, "no config"
answers = {c.get(2, 0) for _, c in cfg}
assert answers == {14}, answers  # unique answer whatever faces are chosen
for p, c in cfg:
    assert len(p) == 4
    bare = set(FACES) - p
    opp = [{"L", "R"}, {"Bo", "T"}, {"Bk", "F"}]
    assert not any(bare == o for o in opp)  # bare faces are never opposite: they share an edge
    assert c.get(3, 0) == 2  # two triple corners
choices = [14, 16, 18, 20, 24]
correct_index = 0
assert choices[correct_index] == 14

# Bare box sides: 4,3,2 (0/1/2 painted ends); only 2*3*3 = 18
sides = [(a, b, c) for a in (2, 3, 4) for b in (2, 3, 4) for c in (2, 3, 4) if a <= b <= c and a * b * c == 18]
assert sides == [(2, 3, 3)], sides
assert 2 + 1 + 1 == 4  # painted faces
assert 4 ** 3 == 64

# Our chosen labelling: L, R, T, F painted; bottom and back bare
P = {"L", "R", "T", "F"}
c = paint_counts(4, P)
assert c[0] == 18 and c[2] == 14 and c[3] == 2
# five edges joining painted faces: T-L, T-R, T-F, F-L, F-R
adj_pairs = [("T", "L"), ("T", "R"), ("T", "F"), ("F", "L"), ("F", "R")]
assert len(adj_pairs) == 5 and 5 * 4 == 20
assert 4 - 2 == 2 and 4 - 1 == 3
assert 2 + 4 * 3 == 14
# per-edge count, brute force
def edge_two(n, painted, a, b):
    s = 0
    for x, y, z in product(range(n), repeat=3):
        on = {"L": x == 0, "R": x == n - 1, "Bo": y == 0, "T": y == n - 1, "Bk": z == 0, "F": z == n - 1}
        if on[a] and on[b] and sum(on[f] for f in painted) == 2:
            s += 1
    return s
per = {e: edge_two(4, P, *e) for e in adj_pairs}
assert per[("T", "F")] == 2 and all(per[e] == 3 for e in adj_pairs if e != ("T", "F")), per

# Solution 2: paint squares
squares = 4 * 16
assert squares == 64
painted_cubes = 64 - 18
assert painted_cubes == 46 and c[1] + c[2] + c[3] == 46
assert 2 * 3 == 6
assert 46 - 2 == 44 and 64 - 6 == 58
assert 58 - 44 == 14
assert c[1] + 2 * c[2] + 3 * c[3] == 64

# Traps
assert 5 * 4 == 20                      # corners included
assert 20 - 6 == 14                     # each triple corner counted 3 times
p6 = paint_counts(4, set(FACES))
assert p6[2] == 24 and 12 * 2 == 24     # all six faces painted
assert p6[0] == 8 and 2 * 2 * 2 == 8
ring = paint_counts(4, {"L", "R", "Bk", "F"})  # bare faces opposite (top & bottom)
assert ring[2] == 16 and 4 * 4 == 16     # four edges of four cubes
assert ring[0] == 16 and 2 * 2 * 4 == 16  # bare box 2x2x4 = 16, not 18
assert 16 != 18

# ---------- variant: 5x5x5, 36 bare ----------
vc = configs(5, 36)
assert vc and {c.get(2, 0) for _, c in vc} == {28}
assert all(len(p) == 5 for p, _ in vc)
vs = [(a, b, c) for a in (3, 4, 5) for b in (3, 4, 5) for c in (3, 4, 5) if a <= b <= c and a * b * c == 36]
assert vs == [(3, 3, 4)], vs
assert 5 ** 3 == 125
assert 5 - 2 == 3 and 4 * 3 == 12
assert 5 - 1 == 4 and 4 * 4 == 16
assert 12 + 16 == 28
assert 4 + 4 == 8

# Off-scale note: no lengths drawn; cube figures are 4x4x4 / 5x5x5 grids (counts, not rulers).
print("all checks pass: answer 14 (choice A), variant 28")
