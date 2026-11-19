"""Verify 2026-11-17-cube-two-of-each-color (amc_practice_amc8_mock_test_template:c2-626).

Each face of a cube is red, white or blue, exactly two faces of each color.
Cubes that a turn makes look the same count once. How many different cubes?
Faces: U top, D bottom, F front, K back, L left, R right.
"""
from itertools import permutations, combinations

CHOICES = [3, 4, 6, 8, 15]
CORRECT_INDEX = 2

N = {"U": (0, 0, 1), "D": (0, 0, -1), "F": (0, -1, 0), "K": (0, 1, 0), "L": (-1, 0, 0), "R": (1, 0, 0)}
FACE = {v: k for k, v in N.items()}
FACES = list(N)
OPP = {"U": "D", "D": "U", "F": "K", "K": "F", "L": "R", "R": "L"}


def mat_mul(a, b):
    return tuple(tuple(sum(a[i][k] * b[k][j] for k in range(3)) for j in range(3)) for i in range(3))


def apply(m, v):
    return tuple(sum(m[i][k] * v[k] for k in range(3)) for i in range(3))


RZ = ((0, -1, 0), (1, 0, 0), (0, 0, 1))   # quarter spin about the vertical axis
RX = ((1, 0, 0), (0, 0, -1), (0, 1, 0))   # quarter tip about the left-right axis
I3 = ((1, 0, 0), (0, 1, 0), (0, 0, 1))
group = {I3}
while True:
    new = {mat_mul(g, h) for g in group for h in (RZ, RX)} | group
    if new == group:
        break
    group = new
assert len(group) == 24
ROTS = [{f: FACE[apply(m, N[f])] for f in FACES} for m in group]   # face f moves to ROTS[f]


def turn(c, r):
    return tuple(sorted((r[f], col) for f, col in c))


def canon(c):
    return min(turn(c, r) for r in ROTS)


def mirror(c):
    sw = {"L": "R", "R": "L"}
    return tuple(sorted((sw.get(f, f), col) for f, col in c))


# --- all paintings and the answer
paintings = set()
for p in set(permutations("RRWWBB")):
    paintings.add(tuple(sorted(zip(FACES, p))))
assert len(paintings) == 90  # 15 spots for red x 6 for white
classes = {canon(c) for c in paintings}
ans = len(classes)
assert ans == 6 and CHOICES[CORRECT_INDEX] == ans
print("answer:", ans, "-> choice", "ABCDE"[CORRECT_INDEX])

# Burnside cross-check: (90 + 3*6 + 6*6) / 24 = 6
fixed = sum(1 for r in ROTS for c in paintings if turn(c, r) == c)
assert fixed == 144 and fixed // 24 == 6
print("Burnside: 144 / 24 = 6")


def opp_colors(c):
    d = dict(c)
    return {d[f] for f in FACES if d[f] == d[OPP[f]]}


# --- Solution 1: pin a red on the bottom
def red_set(c):
    return {f for f, col in c if col == "R"}


caseA = {c for c in paintings if red_set(c) == {"U", "D"}}
caseB = {c for c in paintings if red_set(c) == {"D", "F"}}
assert len(caseA) == 6 and len(caseB) == 6
# every painting is a turn of one in case A or case B
assert {canon(c) for c in caseA} | {canon(c) for c in caseB} == classes
A_cubes = {canon(c) for c in caseA}
B_cubes = {canon(c) for c in caseB}
assert len(A_cubes) == 2 and len(B_cubes) == 4 and not (A_cubes & B_cubes)
print("case A (reds opposite):", len(A_cubes), " case B (reds touching):", len(B_cubes), "-> touching wins 4 to 2")
# case A: whites across (all opposite) vs side by side; any side-by-side pair is the same by a spin
sides = ["F", "R", "K", "L"]
side_by_side = [c for c in caseA if not {"W"} & opp_colors(c)]
assert len({canon(c) for c in side_by_side}) == 1 and len(side_by_side) == 4
# case B: 4*3/2 = 6 ways for white among U, K, L, R
assert 4 * 3 // 2 == 6
keep = [r for r in ROTS if {r["D"], r["F"]} == {"D", "F"}]
assert len(keep) == 2  # identity + the half turn about the red-red edge: only these keep the reds' spots
half = [r for r in keep if r["D"] == "F"][0]
assert half == {"D": "F", "F": "D", "U": "K", "K": "U", "L": "R", "R": "L"}


def B(w):
    rest = [f for f in "UKLR" if f not in w]
    return tuple(sorted([("D", "R"), ("F", "R")] + [(f, "W") for f in w] + [(f, "B") for f in rest]))


assert canon(B("UL")) == canon(B("KR")) and canon(B("UR")) == canon(B("KL"))
assert turn(B("UK"), half) == B("UK") and turn(B("LR"), half) == B("LR")
assert len({canon(B(w)) for w in ["UK", "LR", "UL", "UR"]}) == 4
print("case B: 6 ways -> 4 cubes (UL=KR, UR=KL; UK, LR stay)")

# --- Solution 2: sort by which colors sit on opposite faces
by = {}
for k in classes:
    by.setdefault(len(opp_colors(k)), set()).add(k)
assert {n: len(s) for n, s in by.items()} == {3: 1, 1: 3, 0: 2}
assert 2 not in by  # exactly two opposite is impossible
for col in "RWB":  # each color alone opposite: exactly one cube
    assert len({k for k in by[1] if opp_colors(k) == {col}}) == 1
none = list(by[0])
assert canon(mirror(none[0])) == none[1] and canon(none[0]) != canon(none[1])
assert {canon(B("UL")), canon(B("UR"))} == set(none)  # the two merged pairs of case B
assert canon(mirror(B("UL"))) == canon(B("UR"))
# the all-opposite cube is its own mirror image (so mirror twins are NOT always different)
assert canon(mirror(list(by[3])[0])) == list(by[3])[0]
print("sort by opposite: 1 + 3 + 2 = 6; none-opposite pair are mirror twins")

# --- traps
assert 1 + 1 + 1 == 3          # A: each kind (all / one / none opposite) counted once
assert 1 + 1 + 2 == 4          # B: forgot which color is the opposite one
assert 2 + 6 == 8              # D: skipped the half turn in case two
assert 6 * 5 // 2 == 15        # E: spots for the two reds
assert len({frozenset(red_set(c)) for c in paintings}) == 15
assert {"opp" if len(s) == 2 and OPP[min(s)] == max(s) else "touch" for s in map(lambda c: frozenset(red_set(c)), paintings)} == {"opp", "touch"}
print("traps: 3, 4, 8, 15 ok")

# --- variant: three red faces, one white, one blue, one green
vp = {tuple(sorted(zip(FACES, p))) for p in set(permutations("RRRWBG"))}
assert len(vp) == 120
vcl = {canon(c) for c in vp}
assert len(vcl) == 5
corner = {k for k in vcl if not any(dict(k)[f] == dict(k)[OPP[f]] == "R" for f in FACES)}
band = vcl - corner
assert len(corner) == 2 and len(band) == 3
assert canon(mirror(list(corner)[0])) == list(corner)[1]
# corner case: the 3 turns about the red corner (U, F, R) cycle the far faces D, K, L: 6 orders / 3 = 2
kc = [r for r in ROTS if {r["U"], r["F"], r["R"]} == {"U", "F", "R"}]
assert len(kc) == 3
# band case: reds U, F, D; the back face K takes W, B or G; the half turn about the front-back axis swaps L and R
kb = [r for r in ROTS if {r["U"], r["F"], r["D"]} == {"U", "F", "D"}]
assert len(kb) == 2 and any(r["L"] == "R" and r["K"] == "K" for r in kb)
band_cubes = {canon(c) for c in vp if red_set(c) == {"U", "F", "D"}}
assert len(band_cubes) == 3
backs = {dict(c)["K"] for c in vp if red_set(c) == {"U", "F", "D"}}
assert backs == {"W", "B", "G"}
print("variant: corner 2 + band 3 = 5")
print("all checks pass")
