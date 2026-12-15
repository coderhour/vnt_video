"""Verify 2026-12-15-four-swaps-reds-home (amc_practice_amc10_mixed_template:c3-004).

Box A: 3 red, Box B: 3 blue. Each step pick one ball uniformly from each box, swap.
P(after 4 steps Box A holds all 3 reds again) = 41/729 (choice index 3).
Variant: 2 red / 2 blue, 4 steps -> 3/16.
"""
from fractions import Fraction as F
from itertools import product

CHOICES = [F(25, 729), F(29, 729), F(32, 729), F(41, 729), F(50, 729)]
CORRECT_INDEX = 3


def brute(n, steps):
    """Enumerate every equally likely list of (ball in A, ball in B) picks."""
    good = total = 0
    start = (tuple('R' * n), tuple('B' * n))
    for picks in product(product(range(n), range(n)), repeat=steps):
        a, b = list(start[0]), list(start[1])
        for i, j in picks:
            a[i], b[j] = b[j], a[i]
        total += 1
        good += all(c == 'R' for c in a)
    return F(good, total), good, total


def moves(n, k):
    """k reds in Box A (n balls each). Returns (down, stay, up) probabilities."""
    down = F(k, n) * F(k, n)            # A gives red, B gives blue (B holds k blues)
    up = F(n - k, n) * F(n - k, n)      # A gives blue, B gives red (B holds n-k reds)
    return down, 1 - down - up, up


# ---- main question, brute force ----
p, good, total = brute(3, 4)
assert p == F(41, 729), p
assert p == CHOICES[CORRECT_INDEX]
assert total == 9 ** 4 == 6561
assert good == 369 == 9 * 41 * 1
assert F(369, 6561) == F(41, 729) and 369 // 9 == 41 and 6561 // 9 == 729

# ---- Solution 1 numbers (as spoken) ----
d2, s2, u2 = moves(3, 2)
assert d2 == F(2, 3) * F(2, 3) == F(4, 9)          # drop to one red
assert u2 == F(1, 3) * F(1, 3) == F(1, 9)          # climb to three
assert s2 == F(4, 9) == 1 - F(4, 9) - F(1, 9)        # stay at two
assert F(2, 3) * F(1, 3) + F(1, 3) * F(2, 3) == s2  # red for red + blue for blue
assert F(2, 3) * F(1, 3) == F(2, 9)                 # red-for-red only
d3, s3, u3 = moves(3, 3)
assert d3 == 1 and s3 == 0 and u3 == 0              # step 1 forced, 3 -> 2 for sure
d1, s1, u1 = moves(3, 1)
assert u1 == F(2, 3) * F(2, 3) == F(4, 9)          # one red -> back up to two
route_up = u2 * d3
route_stay = s2 * s2
route_down = d2 * u1
assert route_up == F(9, 81) and route_stay == F(16, 81) and route_down == F(16, 81)
middle = route_up + route_stay + route_down
assert middle == F(41, 81) and 9 + 16 + 16 == 41
assert middle * u2 == F(41, 729) and 81 * 9 == 729

# ---- Solution 2 counts (swap pairs, 9 per step) ----
assert 3 * 3 == 9
# step 1: all 9 swaps go red-for-blue; step 4 from 2 reds: exactly 1 swap climbs
assert 9 * d3 == 9 and 9 * u2 == 1 and 9 ** 4 == 6561
assert 9 * 9 == 81
assert (9 * u2) * (9 * d3) == 1 * 9 == 9           # up then down
assert (9 * s2) == 4 and 4 * 4 == 16                # stay twice
assert (9 * d2) * (9 * u1) == 4 * 4 == 16           # down then up
assert 9 * 41 * 1 == 369

# middle pairs by brute force from state (R,R,B | R,B,B)
def count_middle():
    cnt = 0
    for (i1, j1), (i2, j2) in product(product(range(3), range(3)), repeat=2):
        a, b = list('RRB'), list('RBB')
        a[i1], b[j1] = b[j1], a[i1]
        a[i2], b[j2] = b[j2], a[i2]
        cnt += a.count('R') == 2
    return cnt
assert count_middle() == 41

# ---- traps as spoken ----
assert F(9 + 16, 729) == CHOICES[0] and 9 + 16 == 25                    # one 16 route left out
assert F(2, 9) ** 2 == F(4, 81) and 9 + 4 + 16 == 29                     # red-for-red only stay
assert F(9 + 4 + 16, 729) == CHOICES[1]
assert F(16 + 16, 729) == CHOICES[2] and 16 + 16 == 32                   # forgot 2->3->2
wrong_stay = 1 - F(4, 9)                                                 # forgot the climb
assert wrong_stay == F(5, 9) and wrong_stay ** 2 == F(25, 81)
assert 9 + 25 + 16 == 50 and F(50, 729) == CHOICES[4]

# ---- variant: 2 red / 2 blue, 4 steps ----
pv, gv, tv = brute(2, 4)
assert pv == F(3, 16), pv
vd1, vs1, vu1 = moves(2, 1)
assert vu1 == F(1, 2) * F(1, 2) == F(1, 4)
assert vd1 == F(1, 4) and vs1 == F(1, 2)
vd2 = moves(2, 2)[0]
assert vd2 == 1 and moves(2, 0)[2] == 1
vmid = vu1 * 1 + vs1 * vs1 + vd1 * 1
assert vu1 * 1 == F(1, 4) and vs1 * vs1 == F(1, 4) and vd1 * 1 == F(1, 4)
assert vmid == F(3, 4)
assert vmid * vu1 == F(3, 16)
assert F(3, 16) not in CHOICES

print("all checks pass: answer 41/729 (index 3), variant 3/16, brute", good, "/", total)
