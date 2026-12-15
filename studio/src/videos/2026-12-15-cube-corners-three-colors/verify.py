"""Verify every number in 2026-12-15-cube-corners-three-colors.

Question amc_practice_amc10_counting_template:c2-060: each of the 12 cube edges is painted red, white or blue.
At every corner the three edges must be all the same color or all different. Turns count as different.
Choices 3, 24, 81, 243, 729; answer 243 (index 3).
"""
from itertools import product, combinations

R, W, B = 'R', 'W', 'B'
COLORS = (R, W, B)
NUM = {R: 0, W: 1, B: 2}  # Solution 2: colors as numbers

# Corners (x, y, z): x left 0 / right 1, y front 0 / back 1, z bottom 0 / top 1.
V = list(product((0, 1), repeat=3))
E = [(a, b) for a, b in combinations(V, 2) if sum(p != q for p, q in zip(a, b)) == 1]
assert len(V) == 8 and len(E) == 12
assert all(sum(v in e for e in E) == 3 for v in V)


def at(v, col, edges=E):
    return [col[e] for e in edges if v in e]


def corner_ok(cs):
    return len(set(cs)) in (1, 3)


def valid(col, verts=V, edges=E):
    return all(corner_ok(at(v, col, edges)) for v in verts)


# --- brute force over all 3^12 = 531441 paintings ---
good = []
for cs in product(COLORS, repeat=12):
    col = dict(zip(E, cs))
    if valid(col):
        good.append(col)
assert len(good) == 243 == 3 ** 5
choices = [3, 24, 81, 243, 729]
assert choices[3] == len(good)  # correct_index 3

# --- the rule as sums: three colors all same or all different <=> sum is a multiple of 3 ---
for t in product(COLORS, repeat=3):
    assert corner_ok(t) == (sum(NUM[c] for c in t) % 3 == 0)
# 9 good triples out of 27 at one corner (3 all-same + 6 all-different)
assert sum(corner_ok(t) for t in product(COLORS, repeat=3)) == 9
# --- two edges decide the third: for any two colors exactly one third color works ---
for a, b in product(COLORS, repeat=2):
    ok = [c for c in COLORS if corner_ok((a, b, c))]
    assert len(ok) == 1
    assert ok[0] == (a if a == b else ({R, W, B} - {a, b}).pop())

# --- Solution 1: free and forced ---
def E_(a, b):
    e = (a, b) if (a, b) in E else (b, a)
    assert e in E
    return e

top_front = E_((0, 0, 1), (1, 0, 1))
top_right = E_((1, 0, 1), (1, 1, 1))
top_back = E_((0, 1, 1), (1, 1, 1))
top_left = E_((0, 0, 1), (0, 1, 1))
bot_front = E_((0, 0, 0), (1, 0, 0))
bot_left = E_((0, 0, 0), (0, 1, 0))
bot_back = E_((0, 1, 0), (1, 1, 0))
bot_right = E_((1, 0, 0), (1, 1, 0))
vert = {(x, y): E_((x, y, 0), (x, y, 1)) for x in (0, 1) for y in (0, 1)}
FREE = [top_front, top_right, top_back, top_left, bot_front]
FORCED_ORDER = [  # (corner that forces it, edge)
    ((0, 0, 1), vert[(0, 0)]), ((1, 0, 1), vert[(1, 0)]), ((1, 1, 1), vert[(1, 1)]), ((0, 1, 1), vert[(0, 1)]),
    ((0, 0, 0), bot_left), ((0, 1, 0), bot_back), ((1, 1, 0), bot_right),
]
LAST = (1, 0, 0)
assert len(set(FREE) | {e for _, e in FORCED_ORDER}) == 12


def third(a, b):
    return a if a == b else ({R, W, B} - {a, b}).pop()


def complete(free_cols):
    col = dict(zip(FREE, free_cols))
    for v, e in FORCED_ORDER:
        known = [col[f] for f in E if v in f and f != e]
        assert len(known) == 2, (v, e)  # the corner knows exactly two edges when it forces
        col[e] = third(*known)
    return col


built = []
for fc in product(COLORS, repeat=5):
    col = complete(fc)
    assert corner_ok(at(LAST, col))  # the last corner always works
    assert valid(col)
    built.append(tuple(col[e] for e in E))
assert len(set(built)) == 243
assert set(built) == {tuple(c[e] for e in E) for c in good}  # exactly the good paintings, each once

# worked example used on screen
EX = complete((R, W, W, B, W))  # top front, top right, top back, top left, bottom front
EXPECT = {vert[(0, 0)]: W, vert[(1, 0)]: B, vert[(1, 1)]: W, vert[(0, 1)]: R,
          bot_left: W, bot_back: B, bot_right: R}
for e, c in EXPECT.items():
    assert EX[e] == c, (e, EX[e], c)
assert valid(EX)
kinds = {v: ('same' if len(set(at(v, EX))) == 1 else 'diff') for v in V}
assert kinds == {(0, 0, 1): 'diff', (1, 0, 1): 'diff', (1, 1, 1): 'same', (0, 1, 1): 'diff',
                 (0, 0, 0): 'same', (0, 1, 0): 'diff', (1, 1, 0): 'diff', (1, 0, 0): 'diff'}
# example numbers (R0 W1 B2): 3 red, 6 white, 3 blue edges
assert sorted(EX.values()).count(R) == 3 and list(EX.values()).count(W) == 6 and list(EX.values()).count(B) == 3
assert sorted(at(LAST, EX)) == sorted([W, R, B])  # last corner: front W, right R, vertical B
print('example:', {str(e): EX[e] for e in E})

# --- Solution 2: checkerboard sums prove the last corner ---
black = [v for v in V if sum(v) % 2 == 0]
white = [v for v in V if sum(v) % 2 == 1]
assert LAST in white and len(black) == len(white) == 4
for e in E:  # every edge joins a black and a white corner
    assert (e[0] in black) != (e[1] in black)
# numbers in the example: black corner sums, white corner sums, total
n = {e: NUM[EX[e]] for e in E}
tot = sum(n.values())
bs = [sum(n[e] for e in E if v in e) for v in black]
ws = [sum(n[e] for e in E if v in e) for v in white]
assert sum(bs) == tot == sum(ws)
print('example total', tot, 'black', bs, 'white', ws)
assert tot == 12 and all(s % 3 == 0 for s in bs + ws)

# --- traps ---
same_only = [c for c in good if all(len(set(at(v, c))) == 1 for v in V)]
assert len(same_only) == 3  # A
diff_only = [c for c in good if all(len(set(at(v, c))) == 3 for v in V)]
assert len(diff_only) == 24  # B: all corners different (proper 3-edge-colorings)
# B detail: all-different forces opposite... count via the walk: top face must alternate? check structure
assert 3 ** 4 == 81  # C: 3^12 * (1/3)^8 = 81, treating 8 corners as independent
assert 3 ** 12 // 3 ** 8 == 81
assert 3 ** 6 == 729  # E: six free edges -- impossible, a 6th edge is always forced
for extra in [e for e in E if e not in FREE]:
    vals = {c[extra] for c in good if all(c[f] == g for f, g in zip(FREE, (R, R, R, R, R)))}
    assert len(vals) == 1  # once the 5 free edges are fixed, every other edge has one choice
# mixed paintings (some corners same, some different) exist
assert len(good) - 3 - 24 == 216

# --- variant: hexagonal prism (12 corners, 18 edges, 3 at every corner) ---
H = 6
HV = [(i, z) for z in (0, 1) for i in range(H)]
HE = [((i, z), ((i + 1) % H, z)) for z in (0, 1) for i in range(H)] + [((i, 0), (i, 1)) for i in range(H)]
assert len(HV) == 12 and len(HE) == 18 and all(sum(v in e for e in HE) == 3 for v in HV)


def count_backtrack(verts, edges):
    order = list(edges)
    cnt = 0
    col = {}

    def rec(k):
        nonlocal cnt
        if k == len(order):
            cnt += 1
            return
        for c in COLORS:
            col[order[k]] = c
            okk = True
            for v in order[k]:
                inc = [f for f in edges if v in f]
                if all(f in col for f in inc) and not corner_ok([col[f] for f in inc]):
                    okk = False
                    break
            if okk:
                rec(k + 1)
            del col[order[k]]

    rec(0)
    return cnt


assert count_backtrack(V, E) == 243  # sanity on the cube
hex_count = count_backtrack(HV, HE)
assert hex_count == 3 ** 7 == 2187
# free/forced on the hexagonal prism: 6 top edges + 1 bottom edge free, 6 verticals + 5 bottom edges forced
assert 18 - 6 - 5 == 7
# hexagon prism is bipartite (checkerboard works): color corners by (i + z) % 2
assert all(((a[0] + a[1]) % 2) != ((b[0] + b[1]) % 2) for a, b in HE)

print('ALL CHECKS PASS: answer 243; variant (hexagonal prism) 2187')
