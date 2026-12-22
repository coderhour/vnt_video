"""Checks for 2026-12-21-die-total-by-four (amc_practice_amc10_counting_template:c5-053).
Roll a fair die, keep a running total, stop when the total is a multiple of 4. Expected rolls = 4 (choice B)."""
from fractions import Fraction as F
import random

def solve(faces, n):
    """Exact expected rolls from home (remainder 0) for a fair die with `faces`, stopping at a multiple of n.
    Unknowns E[1..n-1]; Gaussian elimination in fractions."""
    k = len(faces)
    states = list(range(1, n))
    idx = {s: i for i, s in enumerate(states)}
    m = len(states)
    A = [[F(0)] * (m + 1) for _ in range(m)]
    for s in states:
        r = idx[s]
        A[r][r] += k           # k*E_s
        A[r][m] += k           # = k + sum over faces
        for f in faces:
            t = (s + f) % n
            if t != 0:
                A[r][idx[t]] -= 1
    for c in range(m):
        p = next(r for r in range(c, m) if A[r][c] != 0)
        A[c], A[p] = A[p], A[c]
        for r in range(m):
            if r != c and A[r][c] != 0:
                q = A[r][c] / A[c][c]
                A[r] = [a - q * b for a, b in zip(A[r], A[c])]
    E = {s: A[idx[s]][m] / A[idx[s]][idx[s]] for s in states}
    E[0] = F(0)
    start = 1 + sum(E[f % n] for f in faces) / k
    return start, E

D6 = [1, 2, 3, 4, 5, 6]

# --- main question: exact linear system
ans, E = solve(D6, 4)
assert ans == 4, ans
assert (E[1], E[2], E[3]) == (F(98, 25), F(84, 25), F(86, 25)), E
x, y, z = E[1], E[2], E[3]

# --- the equations as narrated (times six, x moved over)
assert 6 * x == 6 + x + 2 * y + 2 * z
assert 5 * x == 6 + 2 * y + 2 * z
assert 5 * y == 6 + x + 2 * z
assert 5 * z == 6 + 2 * x + y
# adding all three: 5x+5y+5z = 18 + 3x + 3y + 4z  ->  2x + 2y + z = 18
assert 5 * (x + y + z) == 18 + 3 * x + 3 * y + 4 * z
assert 2 * x + 2 * y + z == 18
assert 1 + (2 * x + 2 * y + z) / 6 == 4
# moves on the loop: 1 or 2 steps with chance 2/6, 3 steps or a full lap 1/6
steps = [f % 4 for f in D6]
assert [steps.count(s) for s in range(4)] == [1, 2, 2, 1]
# from home: 1,5 -> spot 1; 2,6 -> spot 2; 3 -> spot 3; 4 -> home (stop)
assert sorted(f for f in D6 if f % 4 == 1) == [1, 5] and sorted(f for f in D6 if f % 4 == 2) == [2, 6]

# --- brute force: distribution of the stopping time by dynamic programming (exact, truncated)
dist = {r: F(0) for r in range(4)}
dist[0] = F(1)
mean = F(0); alive = F(1)
for t in range(1, 400):
    new = {r: F(0) for r in range(4)}
    for r, p in dist.items():
        for f in D6:
            new[(r + f) % 4] += p / 6
    stop = new[0]
    mean += t * stop
    new[0] = F(0)
    dist = new
    if t == 60:
        dist = {r: F(float(p)) for r, p in dist.items()}  # keep fractions small
assert abs(float(mean) - 4) < 1e-12, float(mean)

# --- simulation (seeded)
rng = random.Random(53)
N = 200000; tot = 0
for _ in range(N):
    s = 0; c = 0
    while True:
        s += rng.randint(1, 6); c += 1
        if s % 4 == 0:
            break
    tot += c
assert abs(tot / N - 4) < 0.03, tot / N

# --- the hook's other game: stop at the first roll of a 4 -> 6 rolls on average (choice D trap)
assert sum(F(t) * F(5, 6) ** (t - 1) * F(1, 6) for t in range(1, 3000)) > F(599, 100)
# exact: geometric with p = 1/6 -> 1/p = 6

# --- traps
# A (3): forgetting the first roll: (2x+2y+z)/6 = 3
assert (2 * x + 2 * y + z) / 6 == 3
# C (5), E (8): even the slowest spot (spot one, 98/25 just under 4) leaves the total below 1 + 4 = 5
assert max(x, y, z) == x and x < 4 and ans < 1 + x < 5

# --- fair share: 24 arrows (4 spots x 6 faces), each spot receives exactly 6
into = [0] * 4
for r in range(4):
    for f in D6:
        into[(r + f) % 4] += 1
assert into == [6, 6, 6, 6]

# --- hook comparison is true: the multiple-of-4 game (4) is shorter than the roll-a-4 game (6)
assert ans < 6

# --- examples in "asked": 3 then 5 -> total 8, stop after 2 rolls; a 4 first stops after 1
assert 3 % 4 and (3 + 5) % 4 == 0 and 4 % 4 == 0
# a total of thirteen sits on spot one
assert 13 % 4 == 1 and 13 == 12 + 1

# --- variant: four-sided die 1-4, stop at a multiple of 3 -> 3
D4 = [1, 2, 3, 4]
vans, V = solve(D4, 3)
assert vans == 3, vans
vx, vy = V[1], V[2]
assert 4 * vx == 4 + vx + 2 * vy and 3 * vx == 4 + 2 * vy
assert 4 * vy == 4 + vx + vy and 3 * vy == 4 + vx
assert 3 * vx + 3 * vy == 8 + vx + 2 * vy and 2 * vx + vy == 8
assert 1 + (2 * vx + vy) / 4 == 3
assert (vx, vy) == (F(20, 7), F(16, 7))
vinto = [0] * 3
for r in range(3):
    for f in D4:
        vinto[(r + f) % 3] += 1
assert vinto == [4, 4, 4]
rng = random.Random(7); tot = 0
for _ in range(N):
    s = 0; c = 0
    while True:
        s += rng.randint(1, 4); c += 1
        if s % 3 == 0:
            break
    tot += c
assert abs(tot / N - 3) < 0.03

# --- bank: correct_index 1 -> choice "4"
choices = [3, 4, 5, 6, 8]
assert choices[1] == ans
print("all checks pass: answer", ans, "x,y,z =", x, y, z, "variant", vans, vx, vy)
