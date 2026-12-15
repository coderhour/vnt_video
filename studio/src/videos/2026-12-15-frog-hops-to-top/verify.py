"""verify.py for 2026-12-15-frog-hops-to-top (amc_practice_amc10_mock_test_template:c3-021).

Cube: bottom ABCD (square, in order), top EFGH, E over A, F over B, G over C, H over D.
Frog starts at A, jumps to a uniformly random neighbor, stops on the first top vertex.
Every number the narration states is checked here.
"""
from fractions import Fraction as F
from itertools import product
import random

bottom = "ABCD"
up = {"A": "E", "B": "F", "C": "G", "D": "H"}
nbr = {v: [bottom[(i - 1) % 4], bottom[(i + 1) % 4], up[v]] for i, v in enumerate(bottom)}


def stop_dist(start, nbr, up, max_hops=200):
    """Exact (truncated) distribution of the stopping vertex by summing over all walks via DP."""
    dist = {start: F(1)}
    out = {}
    for _ in range(max_hops):
        nd = {}
        for v, p in dist.items():
            for w in nbr[v]:
                q = p / 3
                if w in up.values():
                    out[w] = out.get(w, 0) + q
                else:
                    nd[w] = nd.get(w, 0) + q
        dist = nd
    rest = sum(dist.values())
    return out, rest


def solve_exact(start_states, nbr, top, target):
    """Solve first-step equations p_v = avg over neighbors (top: 1 if target else 0) by Gauss-Jordan in Fractions."""
    S = list(start_states)
    idx = {v: i for i, v in enumerate(S)}
    n = len(S)
    M = [[F(0)] * (n + 1) for _ in range(n)]
    for v in S:
        i = idx[v]
        M[i][i] += 1
        for w in nbr[v]:
            if w in top:
                M[i][n] += F(1, 3) if w == target else 0
            else:
                M[i][idx[w]] -= F(1, 3)
    for c in range(n):
        r = next(r for r in range(c, n) if M[r][c] != 0)
        M[c], M[r] = M[r], M[c]
        piv = M[c][c]
        M[c] = [x / piv for x in M[c]]
        for r in range(n):
            if r != c and M[r][c] != 0:
                f = M[r][c]
                M[r] = [a - f * b for a, b in zip(M[r], M[c])]
    return {v: M[idx[v]][n] for v in S}


# ---- main question ----
choices = [F(2, 27), F(2, 15), F(1, 5), F(1, 4), F(7, 15)]
correct_index = 1
top = set(up.values())

pG = solve_exact(bottom, nbr, top, "G")
x, y, z = pG["A"], pG["B"], pG["C"]
assert pG["B"] == pG["D"]  # mirror through A, C, G, E swaps B and D
assert x == F(2, 15) and y == F(1, 5) and z == F(7, 15)
assert choices[correct_index] == x
# equations as spoken
assert x == F(2, 3) * y
assert z == F(1, 3) + F(2, 3) * y
assert y == F(1, 3) * x + F(1, 3) * z
assert y == F(2, 9) * y + F(1, 9) + F(2, 9) * y
assert F(1, 3) * x == F(2, 9) * y and F(1, 3) * z == F(1, 9) + F(2, 9) * y
assert 9 * y == 4 * y + 1 and 5 * y == 1
assert F(2, 3) * F(1, 5) == F(2, 15)

# DP over all walks (independent check) + Monte Carlo
out, rest = stop_dist("A", nbr, up)
assert rest < F(1, 10**30)
assert abs(out["G"] - F(2, 15)) < F(1, 10**30)
assert abs(out["E"] - F(7, 15)) < F(1, 10**30)
assert abs(out["F"] - F(1, 5)) < F(1, 10**30) and abs(out["H"] - F(1, 5)) < F(1, 10**30)
# E, F, H, G add to one: 7/15 + 1/5 + 1/5 + 2/15
assert F(7, 15) + F(1, 5) + F(1, 5) + F(2, 15) == 1

random.seed(1)
N = 400_000
hits = 0
for _ in range(N):
    v = "A"
    while v in bottom:
        v = random.choice(nbr[v])
    hits += v == "G"
assert abs(hits / N - 2 / 15) < 0.003, hits / N

# ---- solution 2: parity of bottom hops ----
# P(exactly k bottom hops, then up) = (2/3)^k * 1/3; position after k hops on the square from A:
def pos_after(k):
    d = {"A": F(1)}
    for _ in range(k):
        nd = {}
        for v, p in d.items():
            i = bottom.index(v)
            for w in (bottom[(i - 1) % 4], bottom[(i + 1) % 4]):
                nd[w] = nd.get(w, 0) + p / 2
        d = nd
    return d

for k in range(1, 12):
    d = pos_after(k)
    if k % 2:
        assert set(d) == {"B", "D"}  # odd: at B or D
    else:
        assert d == {"A": F(1, 2), "C": F(1, 2)}  # even >= 2: A or C, equally likely
first = F(2, 3) ** 2 * F(1, 3) * F(1, 2)
assert first == F(2, 27)  # two hops, then up
ratio = F(2, 3) ** 2
assert ratio == F(4, 9)
assert 1 - ratio == F(5, 9)
series = first / (1 - ratio)
assert series == F(2, 27) * F(9, 5) == F(2, 15)
assert abs(sum(F(2, 3) ** k * F(1, 3) * pos_after(k).get("C", 0) for k in range(0, 80)) - F(2, 15)) < F(1, 10**12)

# ---- traps ----
# 2/27: only the two shortest trips A-B-C-G and A-D-C-G
shortest = 2 * F(1, 3) ** 3
assert shortest == F(2, 27) == choices[0]
# 1/5: y (from B) = chance of stopping at F
assert y == F(1, 5) and abs(out["F"] - F(1, 5)) < F(1, 10**30)
assert choices[2] == F(1, 5)
# 7/15: z (from C) = 1/3 + 2/15, also the chance of stopping at E
assert z == F(1, 3) + F(2, 15) == F(7, 15) == choices[4]
# 1/4: all four top corners equally likely
assert F(1, 4) == choices[3]
assert len({out[t] for t in "EFH"} | {F(2, 15)}) > 1  # they are not equal

# ---- variant: triangular prism ABC / DEF, D over A, E over B, F over C; start A, stop at top; P(stop at E)? ----
tri = "ABC"
up3 = {"A": "D", "B": "E", "C": "F"}
nbr3 = {v: [w for w in tri if w != v] + [up3[v]] for v in tri}
pv = solve_exact(tri, nbr3, set(up3.values()), "E")
vx, vy = pv["A"], pv["B"]
assert pv["A"] == pv["C"]  # mirror through B and E
assert vx == F(1, 4) and vy == F(1, 2)
assert vx == F(1, 3) * vy + F(1, 3) * vx
assert F(2, 3) * vx == F(1, 3) * vy and vy == 2 * vx
assert vy == F(1, 3) + F(2, 3) * vx
assert vy == F(1, 3) + F(1, 3) * vy and F(2, 3) * vy == F(1, 3) and vy == F(1, 2) and vx == vy / 2
o3, r3 = stop_dist("A", nbr3, up3)
assert abs(o3["E"] - F(1, 4)) < F(1, 10**30)
assert F(1, 4) not in (F(2, 15),)  # variant answer differs from the main answer

print("main: x =", x, " y =", y, " z =", z, " (answer choice index", correct_index, "=", choices[correct_index], ")")
print("stop distribution from A:", {k: str(v.limit_denominator(1000)) for k, v in sorted(out.items())})
print("monte carlo:", hits / N)
print("variant (prism, stop at E):", vx)
print("ALL CHECKS PASS")
