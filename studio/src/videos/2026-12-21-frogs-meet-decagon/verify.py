"""verify.py for 2026-12-21-frogs-meet-decagon (amc_practice_amc10_counting_template:c2-032).
Two frogs on a regular 10-gon, two vertices apart. Each second each frog jumps to a random neighbour
(independently). Expected seconds until they share a vertex. Bank: choice index 2 = 8.
Variant: same on a regular 8-gon, two apart -> 6."""
from fractions import Fraction as F
import random

CHOICES = [F(4), F(6), F(8), F(12), F(16)]
CORRECT_INDEX = 2


def solve_linear(states, trans, absorbing):
    """Exact E[s] = 1 + sum p E[t], E[absorbing] = 0, Gauss-Jordan over Fractions."""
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


def two_frogs(n, d):
    """Brute force over all (frogA, frogB) positions with even clockwise gap (odd gaps never meet)."""
    states = [(a, b) for a in range(n) for b in range(n) if (b - a) % 2 == d % 2]
    trans = lambda s: [(((s[0] + da) % n, (s[1] + db) % n), F(1, 4)) for da in (1, -1) for db in (1, -1)]
    return solve_linear(states, trans, lambda s: s[0] == s[1])


def short_gap(n, a, b):
    g = (b - a) % n
    return min(g, n - g)


# ---- main answer: brute force over all 50 reachable (frog A, frog B) states
E = two_frogs(10, 2)
ans = E[(0, 2)]
assert ans == F(8), ans
assert CHOICES.index(ans) == CORRECT_INDEX
# the answer depends only on the short-way gap
for (a, b), v in E.items():
    assert v == {0: 0, 2: 8, 4: 12}[short_gap(10, a, b)]

# ---- Solution 1: the gap chain. Gaps (short way) possible: 0, 2, 4 only.
gaps = {short_gap(10, a, b) for (a, b) in E}
assert gaps == {0, 2, 4}
# one-step gap transitions from gap 2 and gap 4, counted over the 4 equally likely jump pairs
def gap_step(n, g):
    out = {}
    for da in (1, -1):
        for db in (1, -1):
            h = short_gap(n, da % n, (g + db) % n)
            out[h] = out.get(h, 0) + F(1, 4)
    return out
assert gap_step(10, 2) == {0: F(1, 4), 2: F(1, 2), 4: F(1, 4)}
assert gap_step(10, 4) == {2: F(1, 4), 4: F(3, 4)}          # +2 from 4 wraps: 6 one way = 4 the other way
assert (10 - 6) == 4
# equations: E2 = 1 + 1/2 E2 + 1/4 E4 ; E4 = 1 + 3/4 E4 + 1/4 E2
E2, E4 = F(8), F(12)
assert E2 == 1 + F(1, 2) * E2 + F(1, 4) * E4 + F(1, 4) * 0
assert E4 == 1 + F(3, 4) * E4 + F(1, 4) * E2
assert F(1, 4) * E4 == 1 + F(1, 4) * E2           # tidy step
assert E4 == E2 + 4                               # E4 = E2 + 4
assert E2 == 2 + F(3, 4) * E2                     # after substituting
assert F(1, 4) * E2 == 2

# ---- Solution 2: count the waits (tries and detours)
p_change_at2 = 1 - gap_step(10, 2)[2]
assert p_change_at2 == F(1, 2)
wait_per_try = 1 / p_change_at2                  # 2 seconds
p_meet_given_change = gap_step(10, 2)[0] / p_change_at2
assert p_meet_given_change == F(1, 2)            # coin flip: meet or grow to 4
tries = 1 / p_meet_given_change                  # 2 tries on average
detours = tries - 1                              # 1 detour
detour_cost = 1 / gap_step(10, 4)[2]             # back from 4 with chance 1/4 -> 4 seconds
assert (wait_per_try, tries, detours, detour_cost) == (2, 2, 1, 4)
assert tries * wait_per_try == 4
assert tries * wait_per_try + detours * detour_cost == ans  # 4 + 4 = 8

# ---- Bank's method: half-gap is a lazy walk on a 5-cycle; non-lazy takes 1*4 = 4, lazy doubles it.
assert 2 * (1 * (5 - 1)) == ans

# ---- Traps
# A = 4 (story told in the video): treat every second as a fresh 1-in-4 shot at meeting from gap 2
assert 1 / gap_step(10, 2)[0] == CHOICES[0] == 4
# A = 4 (bank's story): count only the seconds in which the frogs jump opposite ways (clockwise gap moves +-2);
# that moving walk on clockwise gaps 0..10 (0 and 10 = meet) takes 4 such seconds; each costs 2 s on average.
def moving_walk(n, d):
    states = list(range(0, n + 1, 2))
    trans = lambda g: [(g - 2, F(1, 2)), (g + 2, F(1, 2))]
    return solve_linear(states, trans, lambda g: g in (0, n))[d]
assert moving_walk(10, 2) == 4
assert moving_walk(10, 2) * 2 == ans
# B = 6: detour back from 4 taken as 2 seconds (as if gap 4 changed with chance 1/2 like gap 2)
assert tries * wait_per_try + detours * 2 == CHOICES[1] == 6
# D = 12: E4, the wait from four apart (solving for the wrong letter)
assert E[(0, 4)] == CHOICES[3] == 12
# E = 16: count each second as two jumps
assert 2 * ans == CHOICES[4] == 16

# ---- Variant: regular 8-gon, two apart -> 6
V = two_frogs(8, 2)
assert V[(0, 2)] == 6
assert gap_step(8, 2) == {0: F(1, 4), 2: F(1, 2), 4: F(1, 4)}
assert gap_step(8, 4) == {2: F(1, 2), 4: F(1, 2)}          # straight across: both jumps bring it to 2
assert 2 * 2 + 1 * 2 == V[(0, 2)]                          # two tries x 2 s + one detour x 2 s
assert V[(0, 4)] == 8
assert 2 * (1 * (4 - 1)) == 6

# ---- Hook fact: half the time the gap doesn't change (both jump the same way)
same = sum(1 for da in (1, -1) for db in (1, -1) if da == db)
assert F(same, 4) == F(1, 2)

# ---- Monte Carlo sanity (seeded)
rng = random.Random(2026)
def sim(n, d, trials=200000):
    tot = 0
    for _ in range(trials):
        a, b, t = 0, d, 0
        while a != b:
            a = (a + rng.choice((1, -1))) % n
            b = (b + rng.choice((1, -1))) % n
            t += 1
        tot += t
    return tot / trials
m10, m8 = sim(10, 2), sim(8, 2)
assert abs(m10 - 8) < 0.1, m10
assert abs(m8 - 6) < 0.1, m8
print("all checks pass: answer 8 (choice C), variant 6; MC", round(m10, 3), round(m8, 3))
