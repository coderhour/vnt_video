"""verify.py for 2026-12-15-tesseract-bug-chase (amc_practice_amc10_counting_template:c2-041).
Two bugs on the 4-cube (vertices = 4-bit strings), start 0000 and 1100, each moves to a uniform random
neighbour each minute, independently. Expected minutes until same vertex. Bank: choice index 1 = 28/3."""
from fractions import Fraction as F
from itertools import product
import random

CHOICES = [F(14, 3), F(28, 3), F(56, 3), F(64, 3), F(70, 3)]
CORRECT_INDEX = 1


def solve_linear(states, trans, absorbing):
    """Exact expected hitting time E[s] = 1 + sum p E[t], E[absorbing]=0, Gauss-Jordan over Fractions."""
    idx = {s: i for i, s in enumerate(states)}
    n = len(states)
    A = [[F(0)] * (n + 1) for _ in range(n)]
    for s in states:
        i = idx[s]
        A[i][i] += 1
        if absorbing(s):
            continue
        A[i][n] = F(1)
        for t, p in trans(s):
            A[i][idx[t]] -= p
    for c in range(n):
        r = next(r for r in range(c, n) if A[r][c] != 0)
        A[c], A[r] = A[r], A[c]
        piv = A[c][c]
        A[c] = [x / piv for x in A[c]]
        for r2 in range(n):
            if r2 != c and A[r2][c] != 0:
                f = A[r2][c]
                A[r2] = [a - f * b for a, b in zip(A[r2], A[c])]
    return {s: A[idx[s]][n] for s in states}


def two_bug_brute(dim, a0, b0):
    verts = list(range(2 ** dim))
    # only pairs reachable from the start (odd-distance pairs can never meet)
    states = [(a, b) for a in verts for b in verts
              if bin(a ^ b).count("1") % 2 == bin(a0 ^ b0).count("1") % 2]
    q = F(1, dim * dim)
    trans = lambda s: [((s[0] ^ (1 << i), s[1] ^ (1 << j)), q) for i in range(dim) for j in range(dim)]
    E = solve_linear(states, trans, lambda s: s[0] == s[1])
    return E[(a0, b0)]


def one_bug_brute(dim, a0, b0):
    """Only bug A moves; bug B stays put."""
    states = list(range(2 ** dim))
    trans = lambda s: [(s ^ (1 << i), F(1, dim)) for i in range(dim)]
    E = solve_linear(states, trans, lambda s: s == b0)
    return E[a0]


# ---- main answer: brute force over all 256 (bug1, bug2) states
ans = two_bug_brute(4, 0b0000, 0b1100)
assert ans == F(28, 3), ans
assert CHOICES.index(ans) == CORRECT_INDEX

# ---- solution 1 numbers (difference string, "marks")
assert bin(0b0000 ^ 0b1100).count("1") == 2          # two marks
pairs = list(product(range(4), repeat=2))
assert len(pairs) == 16                              # 4 x 4 = 16 pairs of picks


def w_after(d, i, j):
    return bin(d ^ (1 << i) ^ (1 << j)).count("1")


d2 = 0b1100
meet = sum(1 for i, j in pairs if w_after(d2, i, j) == 0)
up = sum(1 for i, j in pairs if w_after(d2, i, j) == 4)
stay = sum(1 for i, j in pairs if w_after(d2, i, j) == 2)
assert (meet, up, stay) == (2, 2, 12)
assert F(meet, 16) == F(1, 8) and F(up, 16) == F(1, 8) and F(stay, 16) == F(3, 4)
same = sum(1 for i, j in pairs if i == j)
assert same == 4                                      # same place -> no change
# count is always even (parity)
for d in range(16):
    for i, j in pairs:
        assert bin(d).count("1") % 2 == bin(d ^ (1 << i) ^ (1 << j)).count("1") % 2
d4 = 0b1111
down = sum(1 for i, j in pairs if w_after(d4, i, j) == 2)
assert down == 12 and F(down, 16) == F(3, 4)
assert sum(1 for i, j in pairs if w_after(d4, i, j) == 4) == 4   # stays at four: 1/4

# equations: E2 = 1 + 3/4 E2 + 1/8 E4 ; E4 = 1 + 1/4 E4 + 3/4 E2
E2, E4 = ans, ans + F(4, 3)                           # E4 = E2 + 4/3
assert E2 == 1 + F(3, 4) * E2 + F(1, 8) * E4
assert E4 == 1 + F(1, 4) * E4 + F(3, 4) * E2
assert E4 == two_bug_brute(4, 0b0000, 0b1111)         # brute force agrees on E4
# substitute: 1/4 E2 = 1 + 1/8 (E2 + 4/3) -> 1/8 E2 = 7/6
assert F(1, 8) * E2 == F(7, 6)
assert 1 + F(1, 8) * F(4, 3) == F(7, 6)

# in-between rows shown on screen
assert F(3, 4) * E4 == 1 + F(3, 4) * E2
assert F(1, 4) * E2 == 1 + F(1, 8) * (E2 + F(4, 3))
assert F(7, 6) * 8 == F(28, 3)
# as spoken: "both take the two unmarked places, ONE EACH" = 2 pairs; both picking among unmarked = 4 pairs (2 same place)
unmarked = [k for k in range(4) if not (d2 >> k) & 1]
both_un = [(i, j) for i, j in pairs if i in unmarked and j in unmarked]
assert len(both_un) == 4 and sum(1 for i, j in both_un if i == j) == 2
assert all(w_after(d2, i, j) == 4 for i, j in both_un if i != j)

# ---- solution 2: waits
p_change = F(1, 8) + F(1, 8)
assert p_change == F(1, 4) and 1 / p_change == 4        # 4 minutes per try on average
tries = 1 / F(1, 2)
assert tries == 2                                        # coin flip: 2 tries on average, 1 detour
detours = tries - 1
assert detours == 1
detour_cost = 1 / F(3, 4)
assert detour_cost == F(4, 3)
assert tries * 4 == 8
assert 8 + detours * detour_cost == F(28, 3) == ans

# ---- traps
one_bug = one_bug_brute(4, 0b0000, 0b1100)
assert one_bug == F(56, 3) == CHOICES[2]                # choice C: only one bug moves
assert one_bug == 2 * ans                               # exactly twice as long
# "marks change like one bug taking two steps": distributions of the difference agree
for d in range(16):
    dist_two = {}
    for i, j in pairs:
        t = d ^ (1 << i) ^ (1 << j)
        dist_two[t] = dist_two.get(t, 0) + F(1, 16)
    dist_steps = {}
    for i in range(4):
        for j in range(4):
            t = d ^ (1 << i) ^ (1 << j)
            dist_steps[t] = dist_steps.get(t, 0) + F(1, 4) * F(1, 4)
    assert dist_two == dist_steps
# choice A: "meet with chance 1/4" (2/4 x 2/4), rest of the model kept
assert F(2, 4) * F(2, 4) == F(1, 4)
# E2 = 1 + (1 - 1/4 - 1/8) E2 + 1/8 E4, E4 = E2 + 4/3
# -> (3/8) E2 = 1 + 1/8 E2 + 1/6 -> 1/4 E2 = 7/6
eA = F(7, 6) * 4
assert eA == F(14, 3) == CHOICES[0]
assert eA == 1 + (1 - F(1, 4) - F(1, 8)) * eA + F(1, 8) * (eA + F(4, 3))
# 2/4 x 2/4 includes both picking the SAME marked place (2 of the 4 pairs), which changes nothing
marked = [k for k in range(4) if (d2 >> k) & 1]
both_marked = [(i, j) for i, j in pairs if i in marked and j in marked]
assert len(both_marked) == 4 and sum(1 for i, j in both_marked if i == j) == 2
# choices D, E: longer even than the one-bug wait
assert CHOICES[3] > one_bug and CHOICES[4] > one_bug

# ---- variant: ordinary cube, 000 and 110
var = two_bug_brute(3, 0b000, 0b110)
assert var == F(9, 2), var
p3 = list(product(range(3), repeat=2))
assert len(p3) == 9
m3 = sum(1 for i, j in p3 if bin(0b110 ^ (1 << i) ^ (1 << j)).count("1") == 0)
assert m3 == 2 and F(m3, 9) == F(2, 9)
assert all(bin(0b110 ^ (1 << i) ^ (1 << j)).count("1") in (0, 2) for i, j in p3)  # marks never climb
assert 1 / F(2, 9) == F(9, 2)

# ---- seeded Monte Carlo sanity
rng = random.Random(41)
N, tot = 200000, 0
for _ in range(N):
    a, b, t = 0, 0b1100, 0
    while a != b:
        a ^= 1 << rng.randrange(4)
        b ^= 1 << rng.randrange(4)
        t += 1
    tot += t
mc = tot / N
assert abs(mc - 28 / 3) < 0.1, mc
print("answer", ans, "(choice B), E4", E4, "one bug", one_bug, "trap A", eA, "variant", var, "MC", round(mc, 3))
print("all checks pass")
