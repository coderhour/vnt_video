"""AMC 10 Core Strategies #6: States and first steps. Recomputes every number said in the video.
Two independent ways: solve(...) = exact linear algebra with one unknown per ORIGINAL position (no merged twins),
walk(...) = pushing the probabilities forward step by step (no equations at all).
Sources: demo + hook = own (first head wins); ex1 = amc_practice_amc10_counting_template:c1-842 (Zoe's tokens, no choices);
ex2 = own (square pyramid, far base corner before the top); ex3 = own (3x3 dots, corner to opposite corner);
challenge = own (robot on stairs that slides back to the ground)."""
from fractions import Fraction as F


def solve(moves, ends, cost):
    """v(s) = cost + sum p * v(next); v = ends[s] at the ends. Gauss-Jordan in fractions."""
    st = [s for s in moves if s not in ends]
    ix = {s: i for i, s in enumerate(st)}
    n = len(st)
    m = [[F(int(i == j)) for j in range(n)] + [F(cost)] for i in range(n)]
    for s in st:
        assert sum(p for _, p in moves[s]) == 1
        for t, p in moves[s]:
            if t in ends:
                m[ix[s]][n] += p * ends[t]
            else:
                m[ix[s]][ix[t]] -= p
    for c in range(n):
        k = next(r for r in range(c, n) if m[r][c])
        m[c], m[k] = m[k], m[c]
        m[c] = [v / m[c][c] for v in m[c]]
        for r in range(n):
            if r != c:
                m[r] = [a - m[r][c] * b for a, b in zip(m[r], m[c])]
    return {s: m[ix[s]][n] for s in st}


def walk(moves, ends, start, steps=3000):
    """(chance of finishing at each end, average steps, chance still walking) by pushing probability forward."""
    now, done, avg = {start: 1.0}, dict.fromkeys(ends, 0.0), 0.0
    for k in range(1, steps + 1):
        nxt = {}
        for s, q in now.items():
            for t, p in moves[s]:
                if t in ends:
                    done[t] += q * float(p)
                    avg += k * q * float(p)
                else:
                    nxt[t] = nxt.get(t, 0) + q * float(p)
        now = nxt
    return done, avg, sum(now.values())


def even(nbrs):
    return {s: [(t, F(1, len(ts))) for t in ts] for s, ts in nbrs.items()}


def near(a, b):
    return abs(float(a) - float(b)) < 1e-9


def steps_to_end(moves, ends):
    """longest shortest way to an end"""
    d = dict.fromkeys(ends, 0)
    while len(d) < len(set(moves) | set(ends)):
        d.update({s: 1 + min(d[t] for t, _ in moves[s] if t in d) for s in moves
                  if s not in d and any(t in d for t, _ in moves[s])})
    return max(d.values())


half, third = F(1, 2), F(1, 3)

# demo: you flip first, first head wins
coin = {"you": [("W", half), ("friend", half)], "friend": [("L", half), ("you", half)]}
p = solve(coin, {"W": 1, "L": 0}, 0)["you"]
assert p == F(2, 3) == half + F(1, 4) * p and half * half == F(1, 4) and F(3, 4) * p == half
done, _, left = walk(coin, {"W": 1, "L": 0}, "you")
assert near(done["W"], p) and left < 1e-12
assert walk(coin, {"W": 1, "L": 0}, "you", 2)[2] == 1 / 4 and walk(coin, {"W": 1, "L": 0}, "you", 4)[2] == 1 / 16  # safe

# ex1: Zoe, 1 token, up 2/3, down 1/3, stops at 0 or 3
zoe = {1: [(2, F(2, 3)), (0, third)], 2: [(3, F(2, 3)), (1, third)]}
v = solve(zoe, {0: 0, 3: 1}, 0)
x, y = v[1], v[2]
assert (x, y) == (F(4, 7), F(6, 7)) and x == F(2, 3) * y and y == F(2, 3) + third * x
assert third * F(2, 3) == F(2, 9) and y == F(2, 3) + F(2, 9) * y and F(7, 9) * y == F(2, 3) == F(6, 9)
done, _, left = walk(zoe, {0: 0, 3: 1}, 1)
assert near(done[3], x) and left < 1e-12

# ex2: square pyramid, base ABCD, top T, start A, C before T
pyr = even({"A": "BDT", "B": "ACT", "C": "BDT", "D": "ACT", "T": "ABCD"})
v = solve(pyr, {"C": 1, "T": 0}, 0)
x, y = v["A"], v["B"]
assert v["B"] == v["D"] and (x, y) == (F(2, 7), F(3, 7))
assert x == F(2, 3) * y and y == third + third * x and x == F(2, 9) + F(2, 9) * x and F(7, 9) * x == F(2, 9)
done, _, left = walk(pyr, {"C": 1, "T": 0}, "A")
assert near(done["C"], x) and near(done["T"], F(5, 7)) and left < 1e-12
assert solve(pyr, {"C": 0, "T": 1}, 0)["A"] == F(5, 7) and F(5, 7) + F(2, 7) == 1  # tip 1
one_twin = third * third / (1 - third * third)  # x = y/3, y = 1/3 + x/3
assert one_twin == F(1, 8)
one_trip = F(2, 3) * third
assert one_trip == F(2, 9)
ex2 = [one_twin, one_trip, x, y, half]
assert ex2 == [F(1, 8), F(2, 9), F(2, 7), F(3, 7), F(1, 2)] == sorted(ex2) and ex2.index(x) == 2  # C
# trap 3: the goal is B: B and D differ, A and C are twins
w = solve(pyr, {"B": 1, "T": 0}, 0)
assert w["A"] == w["C"] and w["D"] != 1

# ex3: 3x3 dots, (0,0) to (2,2), all eight dots kept apart
dots = [(i, j) for i in range(3) for j in range(3)]
grid = even({(i, j): [(a, b) for a, b in dots if abs(a - i) + abs(b - j) == 1] for i, j in dots})
goal = {(2, 2): 0}
v = solve(grid, goal, 1)
assert len(v) == 8
by = {}
for (i, j), t in v.items():
    by.setdefault(4 - i - j, []).append(t)
assert by == {4: [18], 3: [17, 17], 2: [15, 15, 15], 1: [11, 11]}  # the merges are right
w, x, y, z = 18, 17, 15, 11
assert w == 1 + x and x == 1 + third * w + F(2, 3) * y and y == 1 + half * x + half * z and z == 1 + F(2, 3) * y
assert x == y + 2 and 2 * y == 2 + x + z == 5 + F(5, 3) * y and third * y == 5
_, avg, left = walk(grid, goal, (0, 0))
assert near(avg, 18) and left < 1e-12
# the two-steps dots: centre and two corners, half the lines closer, half back
for i, j in [(1, 1), (0, 2), (2, 0)]:
    n = [4 - a - b for (a, b), _ in grid[(i, j)]]
    assert n.count(1) == n.count(3) == len(n) / 2


def line(back3, back1):  # distance chain with other (wrong) chances of going back at x and at z
    return solve({4: [(3, F(1))], 3: [(4, back3), (2, 1 - back3)], 2: [(3, half), (1, half)],
                  1: [(2, back1), (0, 1 - back1)]}, {0: 0}, 1)[4]


assert line(third, F(2, 3)) == 18
ex3 = [4, line(half, half), x, w, line(F(2, 3), F(2, 3))]  # shortest; half and half; first minute forgotten; answer; swapped at x
assert ex3 == [4, 16, 17, 18, 30] and ex3.index(18) == 3  # D

# safe: an end is never more than four steps away in the walks
assert [steps_to_end(m, e) for m, e in [(zoe, {0: 0, 3: 1}), (pyr, {"C": 1, "T": 0}), (grid, goal)]] == [1, 1, 4]

# challenge: robot, up one stair with chance 1/2, else back to the ground; average minutes to stair 3
bot = {k: [(k + 1, half), (0, half)] for k in range(3)}
v = solve(bot, {3: 0}, 1)
x, y, z = v[0], v[1], v[2]
assert (x, y, z) == (14, 12, 8) and near(walk(bot, {3: 0}, 0)[1], 14)
assert z == 1 + half * x and y == 1 + half * x + half * z == F(3, 2) + F(3, 4) * x and y == x - 2
# wrong choices: 6 = 2 minutes a stair, never sliding; 8 = one over 1/8; 12 = from stair one; 24 = 8 tries of 3 minutes
assert [3 * 2, 1 / half ** 3, y, x, 8 * 3] == [6, 8, 12, 14, 24]

# graphs.json = every map drawn in the video (arrows, chances, letters, values): checked against the models above
import json
from pathlib import Path

G = json.loads((Path(__file__).parent / "graphs.json").read_text())
ij = lambda s: (int(s[0]), int(s[1]))
model = {
    "coin": (coin, {"W": 1, "L": 0}, str), "zoe": (zoe, {0: 0, 3: 1}, int), "pyr": (pyr, {"C": 1, "T": 0}, str),
    "dots": (grid, goal, ij),
}
for name, g in G.items():
    drawn = {s: [(t, F(p)) for t, p in out] for s, out in g["steps"].items()}
    assert all(sum(p for _, p in out) == 1 for out in drawn.values()), name  # the arrows leaving a state add up to 1
    assert set(g["pos"]) == set(drawn) | set(g["ends"]) and not set(drawn) & set(g["ends"])
    val = solve(drawn, g["ends"], g["cost"])
    assert all(F(x) == val[s] for s, x in g["value"].items()) and set(g["letter"]) == set(g["value"]), name
    assert len({(l, g["value"][s]) for s, l in g["letter"].items()}) == len(set(g["letter"].values()))  # one letter = one value
    if name in model:  # same edges and chances as the model, state by state
        moves, ends, key = model[name]
        assert {key(e): v for e, v in g["ends"].items()} == ends
        assert {key(s): {(key(t), p) for t, p in out} for s, out in drawn.items()} == {s: set(moves[s]) for s in moves if s not in ends}
# chain = the dots with the twins merged: same letter, same step chances
for s, out in G["dots"]["steps"].items():
    merged = {}
    for t, p in out:
        k = G["dots"]["letter"].get(t, "G")
        merged[k] = merged.get(k, 0) + F(p)
    assert merged == {t: F(p) for t, p in G["chain"]["steps"][G["dots"]["letter"][s]]}
# drawn to scale: square map, 12 equal grid lines, each only between neighbours
P = G["dots"]["pos"]
lines = {frozenset((s, t)) for s, out in G["dots"]["steps"].items() for t, _ in out}
assert len(lines) == 12 and all(abs(P[a][0] - P[b][0]) + abs(P[a][1] - P[b][1]) == 240 for a, b in map(tuple, lines))
assert len({frozenset((s, t)) for s, out in G["pyr"]["steps"].items() for t, _ in out} | {frozenset("CT")}) == 8

print("states-first-steps: all checks pass")
