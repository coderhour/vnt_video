"""verify.py for 2026-12-15-five-spot-circle-hop (amc_practice_amc10_counting_template:c3-004).

Five spots 0..4 clockwise on a circle; token starts at 0; each turn moves 1, 2 or 3 clockwise (prob 1/3 each).
P(lands on 0 again, after >= 1 turn, before ever landing on 4)?  Bank: correct_index 1 = 28/69.
Run: python3 verify.py
"""
from fractions import Fraction as F
from itertools import product

N, HOME, TRAP = 5, 0, 4
choices = [F(28, 81), F(28, 69), F(10, 23), F(11, 23), F(44, 81)]
correct_index = 1


def solve_states(steps, n=N, trap=TRAP, home=HOME, wrap_rule=None):
    """Exact win probabilities from every non-terminal spot by Gauss-Jordan elimination over Fractions.
    wrap_rule(spot, step) may override: return 'win', 'lose' or None (normal)."""
    states = [s for s in range(n) if s not in (home, trap)]
    idx = {s: i for i, s in enumerate(states)}
    k = len(states)
    A = [[F(0)] * (k + 1) for _ in range(k)]
    pr = F(1, len(steps))
    for s in states:
        i = idx[s]
        A[i][i] += 1
        for d in steps:
            o = wrap_rule(s, d) if wrap_rule else None
            t = (s + d) % n
            if o == 'win' or (o is None and t == home):
                A[i][k] += pr
            elif o == 'lose' or (o is None and t == trap):
                pass
            else:
                A[i][idx[t]] -= pr
    for c in range(k):
        p = next(r for r in range(c, k) if A[r][c] != 0)
        A[c], A[p] = A[p], A[c]
        A[c] = [x / A[c][c] for x in A[c]]
        for r in range(k):
            if r != c and A[r][c] != 0:
                f = A[r][c]
                A[r] = [a - f * b for a, b in zip(A[r], A[c])]
    return {s: A[idx[s]][k] for s in states}


def from_start(p, steps, n=N):
    tot = F(0)
    for d in steps:
        t = d % n
        tot += F(1, len(steps)) * (1 if t == HOME else 0 if t == TRAP else p[t])
    return tot


# --- brute force: walk all paths (dynamic programming over step count, exact Fractions, 200 turns) ---
def brute(steps, n=N, turns=200):
    dist = {0: F(1)}
    win = F(0)
    for _ in range(turns):
        nd = {}
        for s, pr in dist.items():
            for d in steps:
                t = (s + d) % n
                q = pr / len(steps)
                if t == HOME:
                    win += q
                elif t != TRAP:
                    nd[t] = nd.get(t, 0) + q
        dist = nd
    return win, sum(dist.values())


p = solve_states([1, 2, 3])
ans = from_start(p, [1, 2, 3])
assert p == {1: F(7, 23), 2: F(11, 23), 3: F(10, 23)}, p
assert ans == F(28, 69) == choices[correct_index]
w, rest = brute([1, 2, 3])
assert rest < F(1, 10**12) and abs(float(w) - float(ans)) < 1e-12
print("answer", ans, "p1,p2,p3 =", p[1], p[2], p[3], "brute", float(w))

# --- Solution 1 equations as spoken ---
p1, p2, p3 = p[1], p[2], p[3]
assert p2 == (p3 + 1) / 3                   # from 2: ->3, ->4 trap, ->0 home (past 4)
assert p3 == (1 + p1) / 3                   # from 3: ->4 trap, ->0 home, ->1 (jumps over 4 AND 0)
assert p1 == (p2 + p3) / 3                  # from 1: ->2, ->3, ->4 trap
assert (3 + 2) % 5 == 0 and (3 + 3) % 5 == 1 and (2 + 3) % 5 == 0
assert p2 == (4 + p1) / 9                   # "P two equals four plus P one, over nine"
assert 27 * p1 == 7 + 4 * p1                # "twenty-seven P one equals seven plus four P one"
assert p1 == ((4 + p1) / 9 + (1 + p1) / 3) / 3   # "put both into P one's equation" (on-screen row)
assert 27 * p1 == (4 + p1) + 3 * (1 + p1)   # "twenty-seven P one equals four plus P one, plus three times one plus P one"
assert (4 + p1) + 3 * (1 + p1) == 7 + 4 * p1  # "that's seven plus four P one"
assert 23 * p1 == 7                         # "twenty-three P one is seven"
assert p1 + p2 + p3 == F(28, 23) and 7 + 11 + 10 == 28
assert F(28, 23) / 3 == F(28, 69)

# --- Solution 2: one lap at a time (paths with exact step lists) ---
def lap_paths(start):
    """All step sequences from `start` (positions unrolled, 0..) that end by landing on 5 (home), on 4 (trap),
    or by jumping from 3 to 6 (= spot 1 next lap), before any of those. Returns dict outcome -> list of (path, prob)."""
    out = {'home': [], 'trap': [], 'jump': []}
    def go(pos, path):
        for d in (1, 2, 3):
            t = pos + d
            pr = F(1, 3) ** (len(path) + 1)
            if t == 5:
                out['home'].append((path + [d], pr))
            elif t == 4:
                out['trap'].append((path + [d], pr))
            elif t == 6:
                out['jump'].append((path + [d], pr))
            else:
                go(t, path + [d])
    go(start, [])
    return out

L0 = lap_paths(0)
W0 = sum(pr for _, pr in L0['home'])
J0 = sum(pr for _, pr in L0['jump'])
assert sorted(tuple(x) for x, _ in L0['home']) == sorted([(2, 3), (3, 2), (1, 1, 3), (1, 2, 2), (2, 1, 2), (1, 1, 1, 2)])
assert W0 == F(28, 81) and J0 == F(16, 81)
assert sum(pr for x, pr in L0['home'] if len(x) == 2) == F(2, 9) and F(1, 9) == F(1, 3) ** 2
reach3 = F(1, 3) + 2 * F(1, 9) + F(1, 27)   # 3, 1+2, 2+1, 1+1+1
assert sum(1 for x, _ in L0['home'] if len(x) == 3) == 3 and sum(1 for x, _ in L0['home'] if len(x) == 4) == 1
assert F(2, 9) + 3 * F(1, 27) + F(1, 81) == F(28, 81)   # "three-turn paths add 3/27, one four-turn path adds 1/81"
# "Spot three comes from a move of three, one then two, two then one, or one, one, one": 9/27, 3/27, 3/27, 1/27
assert [F(1, 3), F(1, 9), F(1, 9), F(1, 27)] == [F(9, 27), F(3, 27), F(3, 27), F(1, 27)]
assert F(9, 27) + F(3, 27) + F(3, 27) + F(1, 27) == F(16, 27)   # "nine, three, three and one over twenty-seven: sixteen over twenty-seven"
# those four routes (1+2+... all sum to 3, steps in {1,2,3}) are every way to land exactly on 3 from 0
def ways(total):
    return [()] if total == 0 else [(d,) + r for d in (1, 2, 3) if d <= total for r in ways(total - d)]
assert sorted(ways(3)) == sorted([(3,), (1, 2), (2, 1), (1, 1, 1)])
assert sum(F(1, 3) ** len(r) for r in ways(3)) == F(16, 27)
# the three 3-turn routes home on screen: +1 +1 +3, +1 +2 +2, +2 +1 +2
assert reach3 == F(16, 27) and reach3 / 3 == J0
assert W0 + J0 * p1 == F(28, 69)            # 28/81 + 16/81 * 7/23 = 28/69
L1 = lap_paths(1)
assert sum(pr for _, pr in L1['home']) == F(7, 27) and sum(pr for _, pr in L1['jump']) == F(4, 27)
assert p1 == F(7, 27) + F(4, 27) * p1
print("lap: W0", W0, "J0", J0)

# --- traps (bank choice_notes) ---
pA = solve_states([1, 2, 3], wrap_rule=lambda s, d: 'lose' if (s, d) == (3, 3) else None)
assert pA[3] == F(1, 3) and from_start(pA, [1, 2, 3]) == F(28, 81) == choices[0] == W0   # A = first lap only
pE = solve_states([1, 2, 3], wrap_rule=lambda s, d: 'win' if (s, d) == (3, 3) else None)
assert pE[3] == F(2, 3) and from_start(pE, [1, 2, 3]) == F(44, 81) == choices[4]
assert p3 == choices[2] and p2 == choices[3]
# complement check: all chances in (0,1), answer not any other choice
assert len(set(choices)) == 5 and all(c != ans for i, c in enumerate(choices) if i != correct_index)

# --- variant: same circle, trap at 4, steps 2 or 3 (prob 1/2 each) ---
pv = solve_states([2, 3])
v = from_start(pv, [2, 3])
assert pv == {1: F(1, 3), 2: F(1, 2), 3: F(2, 3)}, pv
assert pv[2] == F(1, 2)                      # 2->4 trap, 2->0 home
assert pv[3] == (1 + pv[1]) / 2              # 3->0 home, 3->1 (jumps 4 and 0)
assert pv[1] == pv[3] / 2                    # 1->3, 1->4 trap
assert 4 * pv[1] == 1 + pv[1]
assert v == (F(1, 2) + F(2, 3)) / 2 == F(7, 12)
wv, restv = brute([2, 3])
assert abs(float(wv) - 7 / 12) < 1e-12
print("variant", v)

# --- figure: five equally spaced spots, no lengths; nothing to scale-check ---
print("ALL CHECKS PASS")
