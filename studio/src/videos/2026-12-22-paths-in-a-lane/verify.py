"""Checks for 2026-12-22-paths-in-a-lane (amc_practice_amc10_counting_template:c2-023).
Paths (0,0)->(6,6), steps R/U, every point has |x-y| <= 2. Answer 486 (choice B)."""
from itertools import combinations
from math import comb

CHOICES = [64, 486, 540, 792, 924]
CORRECT_INDEX = 1


def brute(n, band, end=None):
    """Enumerate every R/U word and keep those whose points all satisfy |x-y| <= band."""
    ex, ey = end or (n, n)
    total = 0
    for ups in combinations(range(ex + ey), ey):
        x = y = 0
        ok = True
        s = set(ups)
        for i in range(ex + ey):
            if i in s:
                y += 1
            else:
                x += 1
            if abs(x - y) > band:
                ok = False
                break
        if ok:
            total += 1
    return total


def grid(n, band):
    """Solution 1: add the count from the left and from below, inside the lane."""
    f = {}
    for x in range(n + 1):
        for y in range(n + 1):
            if abs(x - y) > band:
                continue
            f[(x, y)] = 1 if (x, y) == (0, 0) else f.get((x - 1, y), 0) + f.get((x, y - 1), 0)
    return f


# --- main question
ans = brute(6, 2)
assert ans == 486 == CHOICES[CORRECT_INDEX]
G = grid(6, 2)
assert G[(6, 6)] == 486
assert len(G) == 29  # dots in the lane (7 + 6 + 6 + 5 + 5)

# the full lane table (solution 1 fills these in), printed for the builder
for y in range(6, -1, -1):
    print(" ".join(f"{G[(x, y)]:4d}" if (x, y) in G else "   ." for x in range(7)))

# diagonal values triple: 1, 2, 6, 18, 54, 162, 486
diag = [G[(k, k)] for k in range(7)]
assert diag == [1, 2, 6, 18, 54, 162, 486]
# edge-lane values (x - y = 2): (2,0)=1, (3,1)=3, (4,2)=9, (5,3)=27, (6,4)=81
assert [G[(k + 2, k)] for k in range(5)] == [1, 3, 9, 27, 81]
# one-off lane (x - y = 1): (1,0)=1,(2,1)=3,(3,2)=9,(4,3)=27,(5,4)=81,(6,5)=243
assert [G[(k + 1, k)] for k in range(6)] == [1, 3, 9, 27, 81, 243]
# symmetric
assert all(G[(x, y)] == G[(y, x)] for (x, y) in G)
# key rows: (6,6) = (5,6) + (6,5) = 243 + 243
assert G[(6, 6)] == G[(5, 6)] + G[(6, 5)] == 243 + 243
# (k,k) = (k-1,k) + (k,k-1); off-by-one point = diagonal before + edge  e.g. (3,2) = (2,2)+(3,1) = 6 + 3
assert G[(3, 2)] == G[(2, 2)] + G[(3, 1)] == 9
# edge point gets only from its left: (x, x-2) has no (x, x-1)... check (4,2) = (3,2) + (4,1)=0
assert (4, 1) not in G and G[(4, 2)] == G[(3, 2)]


# --- solution 2: pairs of steps, from a point one off the diagonal (d = x - y = +-1)
def pair_moves(d):
    out = []
    for a in (1, -1):
        for b in (1, -1):
            if abs(d + a) <= 2 and abs(d + a + b) <= 2:
                out.append(d + a + b)
    return out


assert sorted(pair_moves(1)) == [-1, 1, 1]   # RU, UR stay; UU crosses; RR banned
assert sorted(pair_moves(-1)) == [-1, -1, 1]
# exactly 3 of the 4 pairs are allowed from either odd spot
# step 1: 2 ways (R or U); steps 2-11: five pairs x 3; step 12: forced (back to the diagonal)
assert 2 * 3 ** 5 * 1 == 486
# after step 11 we stand at (6,5) or (5,6): only one step reaches (6,6)
# also check with a d-walk enumeration
def dwalk(steps, band):
    from itertools import product
    c = 0
    for w in product((1, -1), repeat=steps):
        d = 0
        ok = True
        for s in w:
            d += s
            if abs(d) > band:
                ok = False
                break
        if ok and d == 0:
            c += 1
    return c
assert dwalk(12, 2) == 486

# the bank's round view: a (middle) and b (each edge) every two steps: a' = 2a + 2b, b' = a + b
a, b = 1, 0
for _ in range(6):
    a, b = 2 * a + 2 * b, a + b
assert a == 486

# --- traps
assert comb(12, 6) == 924 == CHOICES[4]          # no lane at all
assert brute(6, 1) == 64 == 2 ** 6 == CHOICES[0]   # differ by at most 1: 2 choices each pair
assert brute(6, 3) == 792 == CHOICES[3]           # differ by at most 3
assert 540 % 2 == 0 and 540 // 2 == 270 and 270 not in [3 ** k for k in range(10)]  # 540 not 2 x power of 3
assert 540 % 243 != 0
assert 486 * 2 > 924  # "over half of all 924 paths stay in the lane" (hook)
assert 3 ** 6 == 729  # "3 choices for all six pairs" would be 729, not a choice

# --- variant: (0,0) -> (5,5), differ by at most 2 -> 2 x 3^4 x 1 = 162
v = brute(5, 2)
assert v == 162 == 2 * 3 ** 4 == grid(5, 2)[(5, 5)]
assert v not in CHOICES
print("answer", ans, "variant", v, "all checks pass")
