"""AMC 10 Core Strategies #10: Symmetry, level 2. Recomputes every number said, and every coordinate of brief.md.
Sources: demo = own (four straws); ex1 = own numbers in the shape of amc_practice_amc10_mixed_template:c1-852 (path touching two walls);
ex2 and hook = own question on the classic game Kayles (cross out one, or two neighbors); ex3 = own (second red card; idea of
splitting a shuffled row into equal gaps); traps and tips = own;
challenge = amc_practice_amc10_geometry_template:c1-913 (own choices). No example is a real contest problem."""
from fractions import Fraction as F
from functools import cache
from itertools import combinations, permutations
from math import cos, dist, isclose, pi, sin, sqrt

# demo: short straw = 0, all 24 orders
orders = list(permutations(range(4)))
assert [F(sum(o[k] == 0 for o in orders), 24) for k in range(4)] == [F(1, 4)] * 4
swap = lambda o: (o[3], o[1], o[2], o[0])
assert {swap(o) for o in orders} == set(orders) and all(swap(swap(o)) == o != swap(o) for o in orders)
assert F(3, 4) * F(2, 3) * F(1, 2) == F(1, 4)

# ex1: left wall x = 0, bottom wall y = 0
R, G = (4, 6), (12, 6)
run = lambda u, v: dist(R, (0, u)) + dist((0, u), (v, 0)) + dist((v, 0), G)
best = min((run(u / 20, v / 20), u / 20, v / 20) for u in range(0, 201) for v in range(0, 301))
assert isclose(best[0], 20) and best[1:] == (3, 4)
MR, MG = (-4, 6), (12, -6)
assert MG[0] - MR[0] == 4 + 12 == 16 and MR[1] - MG[1] == 6 + 6 == 12 and 16 ** 2 + 12 ** 2 == 400 == 20 ** 2
for t in range(-5, 15):  # a wall spot is equally far from a point and its image
    assert isclose(dist((0, t), R), dist((0, t), MR)) and isclose(dist((t, 0), G), dist((t, 0), MG))
line = lambda x: 6 - F(3, 4) * (x + 4)
assert line(0) == 3 and line(4) == 0 and line(12) == -6  # left wall first, then the bottom wall
assert [dist(R, (0, 3)), dist((0, 3), (4, 0)), dist((4, 0), G)] == [5, 5, 10]
assert round(run(0, 0), 1) == 20.6
# tip 1: same angle with the wall on both sides of each touch (slopes 3/4, -3/4, 3/4)
assert F(6 - 3, 4) == F(3, 4) == -F(0 - 3, 4) == F(6 - 0, 12 - 4)

# ex2: brute force over sets of free squares (bitmask); True = the player to move wins
def moves(s, n):
    for i in range(n):
        for m in (1 << i, 3 << i):
            if m < 1 << n and s & m == m:
                yield s & ~m
@cache
def runs_win(state):  # state = sorted free-run lengths; same game, fast enough for 20
    for i, r in enumerate(state):
        for k in (1, 2):
            for a in range(r - k + 1):
                nxt = tuple(sorted(x for x in state[:i] + state[i + 1:] + (a, r - k - a) if x))
                if not runs_win(nxt):
                    return True
    return False
@cache
def grid_win(s, n):
    return any(not grid_win(t, n) for t in moves(s, n))
assert all(grid_win((1 << n) - 1, n) == runs_win((n,)) for n in range(1, 13))
answer2 = sum(runs_win((n,)) for n in range(1, 21))
assert answer2 == 20

def mirror_never_fails(n):
    """Take the middle, then copy: against EVERY friend's play the copy is legal, and you move last."""
    flip = lambda m: sum(1 << (n - 1 - i) for i in range(n) if m >> i & 1)
    mid = 1 << n // 2 if n % 2 else 3 << n // 2 - 1
    seen, todo = set(), [((1 << n) - 1) & ~mid]
    while todo:
        s = todo.pop()
        if s in seen:
            continue
        seen.add(s)
        assert flip(s) == s
        for t in moves(s, n):
            c = flip(s & ~t)
            assert t & c == c and c in [t & ~x for x in moves(t, n)]
            todo.append(t & ~c)
    return True
assert all(mirror_never_fails(n) for n in range(1, 21))
assert (10 - 2) // 2 == 4 and (11 - 1) // 2 == 5
# choices: A 0; B odd lengths; C not a multiple of 3; D lengths from 3 up
c2 = [0, sum(n % 2 for n in range(1, 21)), sum(n % 3 > 0 for n in range(1, 21)), len(range(3, 21)), 20]
assert c2 == [0, 10, 14, 18, 20] and "ABCDE"[c2.index(answer2)] == "E"
# one pile of stones, take one or two, last stone wins: multiples of three lose
pile = [False]
for n in range(1, 60):
    pile.append(any(not pile[n - k] for k in (1, 2) if k <= n))
assert all(pile[n] == (n % 3 > 0) for n in range(60))
# the game shown in brief.md (squares 1-10): you, friend, you, ...
free = set(range(1, 11))
play = [{5, 6}, {2, 3}, {8, 9}, {10}, {1}, {4}, {7}]
for m in play:
    assert m <= free and (len(m) == 1 or max(m) - min(m) == 1)
    free -= m
assert not free and len(play) % 2 == 1  # you make the last move
assert all({11 - i for i in play[k]} == play[k + 1] for k in (1, 3, 5))
assert {11 - i for i in (5, 6)} == {5, 6}  # trap 1

# ex3: all C(14, 4) rows, reds at positions r
rows = list(combinations(range(1, 15), 4))
gaps = lambda r: tuple(b - a - 1 for a, b in zip((0,) + r, r + (15,)))
G3 = [gaps(r) for r in rows]
assert len(rows) == 1001 == len(set(G3)) and all(sum(g) == 10 and len(g) == 5 for g in G3)
for i, j in combinations(range(5), 2):  # trading any two gaps permutes the rows
    def tr(g):
        g = list(g); g[i], g[j] = g[j], g[i]; return tuple(g)
    assert {tr(g) for g in G3} == set(G3)
assert [F(sum(g[k] for g in G3), 1001) for k in range(5)] == [2] * 5 and any(0 in g for g in G3)
av = [F(sum(r[k] for r in rows), 1001) for k in range(4)]
assert av[1] == 2 * 2 + 2 == 6 and av[0] == 2 + 1 == 3
c3 = [av[0], F(2 * 2), F(6), 2 * F(14, 4), F(1 + 14, 2)]
assert c3 == [3, 4, 6, 7, F(15, 2)] and F(14, 4) == F(7, 2) and "ABCDE"[c3.index(av[1])] == "C"
show = "BBBRRBBBBRBRBB"  # trap 3 and brief: gaps 3, 0, 4, 1, 2
assert gaps(tuple(i + 1 for i, c in enumerate(show) if c == "R")) == (3, 0, 4, 1, 2) and show.count("B") == 10
swp = "BBRRBBBBRBRBBB"  # first and last gap traded
assert gaps(tuple(i + 1 for i, c in enumerate(swp) if c == "R")) == (2, 0, 4, 1, 3)

# trap 2: opposite sides (heights h, k, d apart along the river): flipping gives a too-short answer
for h, k, d in [(3, 5, 9), (1, 7, 2), (4, 4, 6)]:
    assert dist((0, h), (d, k)) < dist((0, h), (d, -k))
# tip 2: equal coins (radius r) on a round table (radius 1): if a coin fits and misses the centre coin, its opposite misses it too
for r in (.1, .2, .3):
    for k in range(60):
        for rho in (2 * r, (1 + r) / 2, 1 - r):
            if 2 * r <= rho <= 1 - r:
                p = (rho * cos(k * pi / 30), rho * sin(k * pi / 30))
                assert dist(p, (-p[0], -p[1])) >= 4 * r - 1e-9

# screen coordinates of brief.md
gym = lambda p: (460 + 44 * p[0], 510 - 44 * p[1])
assert [gym(p) for p in [(0, 0), R, G, MR, MG, (0, 3), (4, 0)]] == [
    (460, 510), (636, 246), (988, 246), (284, 246), (988, 774), (460, 378), (636, 510)]
river = lambda p: (300 + 60 * p[0], 500 - 60 * p[1])
assert [river(p) for p in [(0, 3), (9, -5), (9, 5)]] == [(300, 320), (840, 800), (840, 200)]
assert 0 + 3 * F(9, 8) == F(27, 8) and river((F(27, 8), 0)) == (502.5, 500)
ten = [276 + 152 * k for k in range(10)]; eleven = [300 + 132 * k for k in range(11)]; cards = [180 + 120 * k for k in range(14)]
assert ten[4:6] == [884, 1036] and ten[-1] == 1644 and eleven[5] == 960 and eleven[-1] == 1620 and cards[-1] == 1740 and sum(cards) == 960 * 14

# what the build draws: figures.json is read by kit.tsx, which computes every mirror image itself
import json, os
FIG = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "figures.json")))
fg = FIG["gym"]
assert (fg["o"], fg["k"], tuple(fg["R"]), tuple(fg["F"])) == ([460, 510], 44, R, G) and (fg["U"], fg["V"]) == ([0, 3], [4, 0])
assert isclose(run(3, 4), dist(MR, MG))  # the folded path is exactly as long as the straight one …
assert line(fg["U"][0]) == fg["U"][1] and line(fg["V"][0]) == fg["V"][1]  # … and meets each wall where that line does
(_, tu), (tv, _) = fg["trial"]  # the swinging run is always a longer one, on the walls that are drawn
for i in range(200):
    for j in range(200):
        u, v = tu + fg["swing"][0] * sin(i / 100 * pi), tv + fg["swing"][1] * sin(j / 100 * pi)
        assert 0 < u < 7.5 and 0 < v < 14 and run(u, v) > 20.05
fr = FIG["river"]
assert (fr["o"], fr["k"], fr["S"], fr["E"]) == ([300, 500], 60, [0, 3], [9, -5])
for name, g in FIG["games"].items():  # every move is legal; the solve game is the one above
    free = set(range(1, g["n"] + 1))
    for m in map(set, g["moves"]):
        assert m <= free and (len(m) == 1 or len(m) == 2 and max(m) - min(m) == 1), name
        free -= m
assert [set(m) for m in FIG["games"]["solve"]["moves"]] == play
e = FIG["games"]["eleven"]["moves"]
assert e[0] == [6] and sorted(12 - i for i in e[1]) == e[2]
assert not any({5, 6} & set(m) for k in ("hook", "rules") for m in FIG["games"][k]["moves"])  # the opening never shows the winning move
free = set(range(1, 11)) - {5, 6, 2, 3, 8, 9}  # when a two-square move is tried at 4-5 and at 6-7, it is blocked
assert free == {1, 4, 7, 10} and not {4, 5} <= free and not {6, 7} <= free
fc = FIG["cards"]
assert fc["show"] == show and fc["swap"] == swp
for r in [show, swp, *fc["shuffles"]]:
    assert len(r) == 14 and r.count("R") == 4 and r.count("B") == 10
stops = [[i for i, c in enumerate(r, 1) if c == "R"][1] for r in fc["shuffles"]]
assert F(sum(stops), len(stops)) not in c3 and F(5 + sum(stops), 6) not in c3  # the sample shuffles do not give a choice away
ft = FIG["table"]  # coins of tip 2: on the table, no overlap
cs = [(0, 0)] + [(k * r * cos(d * pi / 180), k * r * sin(d * pi / 180)) for r, d in ft["coins"] for k in (1, -1)]
assert all(dist(c, (0, 0)) + ft["r"] <= 1 for c in cs) and all(dist(a, b) >= 2 * ft["r"] for a, b in combinations(cs, 2))

# challenge
from challenge_verify import v_symmetry_level_2
assert v_symmetry_level_2() == (10, 6)
assert 7 - 1 == 6 and 7 + 1 == 8 and 36 + 64 == 100
A = (7, 1)
assert isclose(dist(A, (0, 0)), 5 * sqrt(2)) and isclose(2 * dist(A, (0, 0)), 10 * sqrt(2))  # to the corner; there and back
assert isclose(2 * dist(A, (4, 4)), 6 * sqrt(2)) and 2 * 1 == 2  # round trip to y = x; to the x-axis
print("symmetry level 2: all checks pass")
