"""Verify 2026-12-15-random-bug-far-corner (amc_practice_amc10_mock_test_template:c2-043).
Exact expected hitting times by solving the full 8-vertex linear system (Fractions), a Monte Carlo
check, the distance-layer equations, the layer-crossing route, every trap story as spoken, and the
octahedron variant."""
from fractions import Fraction as F
import itertools, random

def hitting_times(verts, adj, goal):
    """Exact E[v] = expected steps to first hit goal, via Gaussian elimination over Fractions."""
    others = [v for v in verts if v != goal]
    idx = {v: i for i, v in enumerate(others)}
    n = len(others)
    M = [[F(0)] * (n + 1) for _ in range(n)]
    for v in others:
        i = idx[v]
        M[i][i] += 1
        M[i][n] = F(1)
        for w in adj[v]:
            if w != goal:
                M[i][idx[w]] -= F(1, len(adj[v]))
    for c in range(n):
        p = next(r for r in range(c, n) if M[r][c] != 0)
        M[c], M[p] = M[p], M[c]
        M[c] = [x / M[c][c] for x in M[c]]
        for r in range(n):
            if r != c and M[r][c] != 0:
                M[r] = [a - M[r][c] * b for a, b in zip(M[r], M[c])]
    E = {v: M[idx[v]][n] for v in others}
    E[goal] = F(0)
    return E

# --- the cube ---
cube = list(itertools.product((0, 1), repeat=3))
cadj = {v: [w for w in cube if sum(a != b for a, b in zip(v, w)) == 1] for v in cube}
start, goal = (0, 0, 0), (1, 1, 1)
E = hitting_times(cube, cadj, goal)
dist = lambda v: sum(a != b for a, b in zip(v, goal))
# same distance -> same wait (symmetry claim)
for d in (1, 2, 3):
    assert len({E[v] for v in cube if dist(v) == d}) == 1
assert sum(1 for v in cube if dist(v) == 1) == 3 and sum(1 for v in cube if dist(v) == 2) == 3
E1, E2, E3 = (E[next(v for v in cube if dist(v) == d)] for d in (1, 2, 3))
assert (E1, E2, E3) == (7, 9, 10)
# edge counts per layer, as spoken: from start all 3 to distance 2; from 2: two closer, one back; from 1: one to G, two back
for v in cube:
    moves = sorted(dist(w) - dist(v) for w in cadj[v])
    if dist(v) == 3: assert moves == [-1, -1, -1]
    if dist(v) == 2: assert moves == [-1, -1, 1]
    if dist(v) == 1: assert moves == [-1, 1, 1]
    assert all(abs(m) == 1 for m in moves)  # no sideways moves

choices = [7, 9, 10, 12, 14]
correct_index = 2
assert choices[correct_index] == E3 == 10

# the three equations as spoken
assert E3 == 1 + E2
assert E2 == 1 + F(2, 3) * E1 + F(1, 3) * E3
assert E1 == 1 + F(2, 3) * E2
# solve steps as spoken: middle eq shrinks to E2 = E1 + 2; then 3E1 = 3 + 2E1 + 4 -> E1 = 7; E2 = 7 + 2 = 9; E3 = 9 + 1
assert E2 == E1 + 2
assert 3 * E1 == 3 + 2 * E1 + 4
assert E1 == 7 and E2 == 7 + 2 == 9 and E3 == 9 + 1 == 10

# Solution 2: layer crossings. first crossing 1; T = 1 + 1/3 (1 + T) -> 2; S = 1 + 2/3 (T + S) -> 7; 1 + 2 + 7 = 10
T = F(2); S = F(7)
assert T == 1 + F(1, 3) * (1 + T)
assert S == 1 + F(2, 3) * (2 + S)
assert 3 * S == 3 + 2 * (2 + S)   # "multiply by three"
assert 1 + T + S == 10
assert S == E1 and 1 + T == E3 - E1  # crossing times consistent with E's

# Monte Carlo sanity
random.seed(1)
N = 200_000; tot = 0
for _ in range(N):
    v, t = start, 0
    while v != goal:
        v = random.choice(cadj[v]); t += 1
    tot += t
assert abs(tot / N - 10) < 0.1, tot / N

# --- traps, as spoken ---
# 7 = wait from one edge away (bank note); also = last crossing S
assert E1 == 7 == choices[0]
# 9 = wait from two edges away (bank note); skips the first minute: 10 - 1
assert E2 == 9 == choices[1] == E3 - 1
# 12: "if you thought every slip back sent the bug all the way to the start":
#   e1 = 1 + 2/3 e3, e2 = 1 + 2/3 e1 + 1/3 e3, e3 = 1 + e2  ->  e3 = 12
e3 = F(12); e2 = e3 - 1; e1 = 1 + F(2, 3) * e3
assert e1 == 9 and e2 == 11 and e2 == 1 + F(2, 3) * e1 + F(1, 3) * e3 and e3 == choices[3]
# also check that model by brute force: modified walk where a step back from distance 1 teleports to start
def wrong_model():
    adj2 = {v: list(cadj[v]) for v in cube}
    for v in cube:
        if dist(v) == 1:
            adj2[v] = [goal if w == goal else start for w in cadj[v]]
    return hitting_times(cube, adj2, goal)[start]
assert wrong_model() == 12
# 14: just too many (no story); both methods give 10
assert 14 > 10

# --- variant: octahedron, opposite corner ---
octa = ['N', 'S', 'a', 'b', 'c', 'd']
oadj = {'N': list('abcd'), 'S': list('abcd'),
        'a': ['N', 'S', 'b', 'd'], 'b': ['N', 'S', 'a', 'c'],
        'c': ['N', 'S', 'b', 'd'], 'd': ['N', 'S', 'a', 'c']}
assert all(len(v) == 4 for v in oadj.values())
EO = hitting_times(octa, oadj, 'S')
assert EO['N'] == 6
W = EO['a']
assert W == 5
assert W == 1 + F(1, 2) * W + F(1, 4) * (1 + W)
assert 4 * W == 4 + 2 * W + 1 + W        # "multiply by four"
assert 4 * W == 5 + 3 * W
assert 1 + W == 6
# from a middle corner: one edge to far corner, two sideways, one back
assert sorted(oadj['a'], key=str) and sum(w == 'S' for w in oadj['a']) == 1 and sum(w == 'N' for w in oadj['a']) == 1
assert 6 not in [] and 6 != E3   # variant answer differs from main answer

print("cube: E1, E2, E3 =", E1, E2, E3, "| MC", tot / N)
print("layers: 1 +", T, "+", S, "=", 1 + T + S)
print("trap 12 model:", wrong_model())
print("octahedron variant:", EO['N'])
print("ALL OK")
