"""Verify 2026-12-01-token-ends-at-five (amc_practice_amc10_counting_template:c2-057).
Token starts at 1, fair +-1 steps, stops at 0 or 5. Given it stops at 5, expected number of moves? Answer 8 (choice C).
"""
from fractions import Fraction as F
import random

CHOICES = [4, 6, 8, 12, 24]
CORRECT_INDEX = 2


def exact(start, N):
    """Exact E[T | end at N] by summing over path lengths (DP on the walk distribution)."""
    dist = {start: F(1)}  # still-walking mass at each spot
    win_p, win_t, t = F(0), F(0), 0
    # mass decays geometrically; sum many steps, then also solve the linear system below for exactness
    for t in range(1, 400):
        nd = {}
        for k, p in dist.items():
            for j in (k - 1, k + 1):
                if j == N:
                    win_p += p / 2; win_t += t * p / 2
                elif j == 0:
                    pass
                else:
                    nd[j] = nd.get(j, 0) + p / 2
        dist = nd
    return float(win_t / win_p), win_p


def linear_system(start, N):
    """Exact: h(k)=P(end at N)=k/N; G(k)=E[T*1{end N}] solves G(k)=h(k)+(G(k-1)+G(k+1))/2, G(0)=G(N)=0."""
    import itertools
    n = N - 1
    A = [[F(0)] * n for _ in range(n)]; b = [F(0)] * n
    for i in range(n):
        k = i + 1
        A[i][i] = F(1)
        if k - 1 >= 1: A[i][i - 1] = F(-1, 2)
        if k + 1 <= N - 1: A[i][i + 1] = F(-1, 2)
        b[i] = F(k, N)
    # Gaussian elimination
    for c in range(n):
        piv = next(r for r in range(c, n) if A[r][c] != 0)
        A[c], A[piv] = A[piv], A[c]; b[c], b[piv] = b[piv], b[c]
        for r in range(n):
            if r != c and A[r][c] != 0:
                f = A[r][c] / A[c][c]
                A[r] = [x - f * y for x, y in zip(A[r], A[c])]; b[r] -= f * b[c]
    G = [b[i] / A[i][i] for i in range(n)]
    return G[start - 1] / F(start, N)


# 1. chance of ending at 5 from k is k/5 (solve h(k) = average of neighbours)
for k in range(1, 5):
    _, wp = exact(k, 5)
    assert abs(float(wp) - k / 5) < 1e-12, (k, wp)

# 2. main answer, two independent ways
val, _ = exact(1, 5)
assert abs(val - 8) < 1e-9, val
assert linear_system(1, 5) == 8
assert CHOICES[CORRECT_INDEX] == 8

# 3. conditioned up-chance from k: (1/2)(k+1)/5 / (k/5) = (k+1)/(2k)
up = {k: F(1, 2) * F(k + 1, 5) / F(k, 5) for k in range(1, 5)}
assert up == {1: F(1), 2: F(3, 4), 3: F(2, 3), 4: F(5, 8)}

# 4. climb times C_k (k -> k+1): C_k = 1 + down_k*(C_{k-1} + C_k)  =>  C_k = (1 + down_k*C_{k-1}) / up_k
C = {}
prev = F(0)
for k in range(1, 5):
    d = 1 - up[k]
    C[k] = (1 + d * prev) / up[k]
    prev = C[k]
assert C == {1: F(1), 2: F(5, 3), 3: F(7, 3), 4: F(3)}
assert sum(C.values()) == 8
# odd-number pattern C_k = (2k+1)/3, and the shortcut (5^2 - 1^2)/3
assert all(C[k] == F(2 * k + 1, 3) for k in C)
assert F(3 + 5 + 7 + 9, 3) == F(5**2 - 1**2, 3) == 8

# 5. Monte Carlo (seeded)
rng = random.Random(57)
tot = cnt = 0
for _ in range(400000):
    x, t = 1, 0
    while 0 < x < 5:
        x += rng.choice((-1, 1)); t += 1
    if x == 5:
        tot += t; cnt += 1
assert abs(tot / cnt - 8) < 0.05, tot / cnt
assert abs(cnt / 400000 - 0.2) < 0.005

# 6. traps
# A 4: unconditioned expected moves from 1 = 1*4 (gambler's ruin k(N-k))
def uncond_time(k, N):
    # E[T] = k(N-k); check by DP
    dist = {k: F(1)}; e = F(0)
    for t in range(1, 400):
        nd = {}
        for s, p in dist.items():
            for j in (s - 1, s + 1):
                if j in (0, N): e += t * p / 2
                else: nd[j] = nd.get(j, 0) + p / 2
        dist = nd
    return float(e)
assert abs(uncond_time(1, 5) - 4) < 1e-9 and 1 * 4 == CHOICES[0]
# given it ends at 0 instead: 3 moves on average (= (5^2-4^2)/3, mirror of the formula); 1/5*8 + 4/5*3 = 4
assert linear_system(4, 5) == 3  # by mirror symmetry, ending at 0 from 1 == ending at 5 from 4
assert F(1, 5) * 8 + F(4, 5) * 3 == 4
# B 6: would mean one step back on average; the true average number of back steps is (8-4)/2 = 2
assert F(8 - 4, 2) == 2 and 4 + 2 * 1 == 6
# D 12: every climb as slow as the slowest one: 4 * 3
assert 4 * C[4] == 12
# E 24: bounce off 0 (reflecting wall) from 1 to 5: 5^2 - 1^2; also 3+5+7+9 without dividing by 3
def reflect_time(start, N):
    # E[time to hit N] with reflection at 0: T(k) = 1 + (T(k-1)+T(k+1))/2, T(0)=1+T(1)
    # known: N^2 - k^2. check by DP
    dist = {start: F(1)}; e = F(0)
    for t in range(1, 3000):
        nd = {}
        for s, p in dist.items():
            moves = [1] if s == 0 else [s - 1, s + 1]
            for j in moves:
                q = p / len(moves)
                if j == N: e += t * q
                else: nd[j] = nd.get(j, 0) + q
        dist = nd
    return float(e)
assert abs(reflect_time(1, 5) - 24) < 1e-6
assert 5**2 - 1**2 == 24 == 3 + 5 + 7 + 9

# 7. shortest path: 4 moves straight up, chance 1/16; given end at 5 -> 5/16; so the answer must exceed 4
assert F(1, 16) / F(1, 5) == F(5, 16)

# 8. variant: start at 1, stop at 0 or 7, given stops at 7 -> 16
assert linear_system(1, 7) == 16
v, _ = exact(1, 7)
assert abs(v - 16) < 1e-6
upv = {k: F(1, 2) * F(k + 1, 7) / F(k, 7) for k in range(1, 7)}
assert all(upv[k] == F(k + 1, 2 * k) for k in upv)  # same up-chances, the 5 vs 7 cancels
Cv, prev = {}, F(0)
for k in range(1, 7):
    Cv[k] = (1 + (1 - upv[k]) * prev) / upv[k]; prev = Cv[k]
assert [Cv[k] for k in range(1, 7)] == [F(1), F(5, 3), F(7, 3), F(3), F(11, 3), F(13, 3)]
assert sum(Cv.values()) == 16 == F(7**2 - 1, 3)

print("all checks pass: answer 8 (C), variant 16")
