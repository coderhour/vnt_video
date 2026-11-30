"""Verify amc_practice_amc8_geometry_template:c1-223 (largest perimeter of a hole-free piece in a 4x4 grid)
and every number the narration states. Run: python3 verify.py"""
from collections import deque
from itertools import product

CHOICES = [16, 20, 22, 24, 26]
CORRECT_INDEX = 3


def neighbours(r, c):
    return ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1))


def connected(S):
    s0 = next(iter(S)); seen = {s0}; dq = deque([s0])
    while dq:
        for q in neighbours(*dq.popleft()):
            if q in S and q not in seen:
                seen.add(q); dq.append(q)
    return len(seen) == len(S)


def shared(S):
    return sum(1 for (r, c) in S for q in ((r + 1, c), (r, c + 1)) if q in S)


def perimeter(S):
    return 4 * len(S) - 2 * shared(S)


def edge_count(S):
    """Perimeter counted directly: unit edges with shaded on exactly one side."""
    n = 0
    for (r, c) in S:
        for q in neighbours(r, c):
            if q not in S:
                n += 1
    return n


def has_hole(S, R, C):
    out = set(); dq = deque()
    for r in range(-1, R + 1):
        for c in range(-1, C + 1):
            if r in (-1, R) or c in (-1, C):
                out.add((r, c)); dq.append((r, c))
    while dq:
        for q in neighbours(*dq.popleft()):
            if -1 <= q[0] <= R and -1 <= q[1] <= C and q not in S and q not in out:
                out.add(q); dq.append(q)
    return any((r, c) not in S and (r, c) not in out for r in range(R) for c in range(C))


def boundary_degree(S):
    """For each lattice point (x, y) = (col, row), how many boundary edges meet there."""
    deg = {}
    for (r, c) in S:
        for q, (a, b) in (((r - 1, c), ((c, r), (c + 1, r))), ((r + 1, c), ((c, r + 1), (c + 1, r + 1))),
                          ((r, c - 1), ((c, r), (c, r + 1))), ((r, c + 1), ((c + 1, r), (c + 1, r + 1)))):
            if q not in S:
                deg[a] = deg.get(a, 0) + 1; deg[b] = deg.get(b, 0) + 1
    return deg


def all_pieces(R, C):
    cells = [(r, c) for r in range(R) for c in range(C)]
    for m in range(1, 1 << (R * C)):
        S = frozenset(cells[i] for i in range(R * C) if m >> i & 1)
        if connected(S):
            yield S, has_hole(S, R, C)


def grid(rows):
    return frozenset((r, c) for r, row in enumerate(rows) for c, ch in enumerate(row) if ch == '#')


# ---------- main question: brute force ----------
best = 0; best_any = 0; twice_ok = True
for S, hole in all_pieces(4, 4):
    p = perimeter(S)
    assert p == edge_count(S)
    best_any = max(best_any, p)
    if not hole:
        best = max(best, p)
        # one piece + no holes => the fence never visits a dot twice
        if any(d > 2 for d in boundary_degree(S).values()):
            twice_ok = False
assert best == 24 == CHOICES[CORRECT_INDEX], best
assert twice_ok
assert best_any == 26  # with holes allowed, 26 is reachable (trap)
print("answer: 24 (index 3); with holes allowed the max would be 26")

# ---------- solution 1 ----------
full = grid(["####"] * 4)
assert len(full) * 4 == 64 and 2 * shared(full) == 48 and 64 - 48 == 16 == perimeter(full)

comb = grid(["####",
             "#.#.",
             "#.#.",
             "#.##"])  # bar of 4, two teeth of 3 (cols 0 and 2), foot at bottom right
assert len(comb) == 11 and connected(comb) and not has_hole(comb, 4, 4)
assert shared(comb) == 10  # every new square touches just one
assert 4 + 10 * 2 == 4 + 20 == 24 == perimeter(comb)
# grow the comb in order, each new square touching exactly one earlier square
order = [(0, 0), (0, 1), (0, 2), (0, 3), (1, 0), (2, 0), (3, 0), (1, 2), (2, 2), (3, 2), (3, 3)]
P = 0; placed = set()
for i, s in enumerate(order):
    t = sum(q in placed for q in neighbours(*s))
    assert t == (0 if i == 0 else 1)
    placed.add(s); P = perimeter(frozenset(placed))
assert P == 24
# plus two / no gain rules
assert perimeter(grid(["##"])) - perimeter(grid(["#"])) == 2
assert perimeter(grid(["##", "#."]) | {(1, 1)}) - perimeter(grid(["##", "#."])) == 0  # touching two: +4 -4
# a twelfth square: every empty spot touches at least two shaded squares
empties = [(r, c) for r in range(4) for c in range(4) if (r, c) not in comb]
for e in empties:
    t = sum(q in comb for q in neighbours(*e))
    assert t >= 2, e
    assert perimeter(comb | {e}) <= 24
print("comb: 11 squares, 10 shared sides, perimeter 24; every empty spot touches >= 2")

# ---------- solution 2 ----------
dots = [(x, y) for x in range(5) for y in range(5)]
assert len(dots) == 25
green = [d for d in dots if (d[0] + d[1]) % 2 == 0]; purple = [d for d in dots if (d[0] + d[1]) % 2]
assert len(green) == 13 and len(purple) == 12 and 12 + 12 == 24
deg = boundary_degree(comb)
assert all(v == 2 for v in deg.values()) and len(deg) == 24  # fence uses every dot but one
missing = [d for d in dots if d not in deg]
assert missing == [(4, 2)], missing  # (x=4, y=2): right edge, middle dot (green)
assert sum(1 for d in deg if d in green) == 12 and sum(1 for d in deg if d in purple) == 12
print("dots: 25 = 13 green + 12 purple; comb fence uses 24 dots, misses", missing)

# ---------- traps ----------
assert perimeter(full) == 16
comb_minus = comb - {(3, 3)}  # take off the foot (end of the comb)
assert len(comb_minus) == 10 and connected(comb_minus) and 4 + 9 * 2 == 22 == perimeter(comb_minus)
chain9 = grid(["####",
               "#...",
               "####",
               "...."])  # two full rows joined by one square
assert len(chain9) == 9 and connected(chain9) and not has_hole(chain9, 4, 4) and shared(chain9) == 8
assert perimeter(chain9) == 20
holey = grid(["####",
              "#..#",
              "#.#.",
              "####"])  # wraps around a hole
assert connected(holey) and has_hole(holey, 4, 4) and perimeter(holey) == 26
assert any(d > 2 for d in boundary_degree(holey).values())  # its fence visits a dot twice (corner touch)
print("traps: 16 solid, 22 comb minus foot, 20 chain of 9, 26 needs a hole")

# ---------- variant: 4 tall x 5 wide ----------
vbest = 0
for S, hole in all_pieces(4, 5):
    if not hole:
        vbest = max(vbest, perimeter(S))
        assert all(d <= 2 for d in boundary_degree(S).values())  # no dot visited twice here either
assert vbest == 30
vdots = [(x, y) for x in range(6) for y in range(5)]
vg = sum((x + y) % 2 == 0 for x, y in vdots)
assert len(vdots) == 30 and vg == 15 and len(vdots) - vg == 15 and 2 * 15 == 30
vcomb = grid(["#####",
              "#.#.#",
              "#.#.#",
              "#.#.#"])
assert len(vcomb) == 14 and connected(vcomb) and not has_hole(vcomb, 4, 5) and shared(vcomb) == 13
assert 4 + 13 * 2 == 4 + 26 == 30 == perimeter(vcomb)
vdeg = boundary_degree(vcomb)
assert len(vdeg) == 30 and all(v == 2 for v in vdeg.values())  # the 14-comb's fence uses all 30 dots
print("variant (4x5): 30; comb of 14 = 4 + 13*2; 30 dots")
print("ALL CHECKS PASSED")
