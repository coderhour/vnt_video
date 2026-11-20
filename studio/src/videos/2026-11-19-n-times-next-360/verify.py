"""Verify 2026-11-19-n-times-next-360 (amc_practice_amc8_number_theory_template:c1-150).
Smallest n with n(n+1) divisible by 360. Choices 44, 63, 72, 80, 135; correct_index 3 (80)."""
from math import gcd

CHOICES = [44, 63, 72, 80, 135]
CORRECT_INDEX = 3


def smallest(d):
    n = 1
    while (n * (n + 1)) % d:
        n += 1
    return n


def twos(k):
    c = 0
    while k % 2 == 0:
        k //= 2
        c += 1
    return c


# --- answer by brute force
ans = smallest(360)
assert ans == 80 and CHOICES[CORRECT_INDEX] == ans
assert 360 == 8 * 9 * 5 == 2 * 2 * 2 * 3 * 3 * 5

# --- consecutive numbers share no factor (any common factor divides the difference 1)
assert all(gcd(n, n + 1) == 1 for n in range(1, 2000))
# 8 can't be split: if n(n+1) is a multiple of 8, one of n, n+1 is itself a multiple of 8 (same for 9)
for n in range(1, 2000):
    p = n * (n + 1)
    if p % 8 == 0:
        assert n % 8 == 0 or (n + 1) % 8 == 0
    if p % 9 == 0:
        assert n % 9 == 0 or (n + 1) % 9 == 0
# the 'split the 8' example: 4 x 2 = 8 can't sit as 4 | n and 2 | n+1 (one of them is odd)
assert all(n % 2 != (n + 1) % 2 for n in range(1, 100))

# --- Solution 1: glue two pieces, look at the neighbours
def glue_case(glued, other, limit=400):
    """first multiple m of `glued` with a neighbour divisible by `other`; return pair (n, n+1) and list of tried multiples"""
    tried = []
    m = glued
    while m < limit:
        tried.append((m, m - 1, m + 1))
        if (m - 1) % other == 0:
            return (m - 1, m), tried
        if (m + 1) % other == 0:
            return (m, m + 1), tried
        m += glued
    raise AssertionError


c72, t72 = glue_case(72, 5)
assert c72 == (144, 145) and [t[0] for t in t72] == [72, 144]
assert t72[0][1:] == (71, 73)
c40, t40 = glue_case(40, 9)
assert c40 == (80, 81) and [t[0] for t in t40] == [40, 80]
assert t40[0][1:] == (39, 41)
c45, t45 = glue_case(45, 8)
assert c45 == (135, 136) and [t[0] for t in t45] == [45, 90, 135]
assert t45[0][1:] == (44, 46) and t45[1][1:] == (89, 91)
assert 136 == 8 * 17 and 81 == 9 * 9 and 145 == 5 * 29
# all three in one number: 360 itself, first n = 359
assert (359 * 360) % 360 == 0
case_n = {"8&9": c72[0], "8&5": c40[0], "9&5": c45[0], "all": 359}
assert min(case_n.values()) == 80
# every n with n(n+1) % 360 == 0 falls in one of the four cases (8 and 9 and 5 each whole in one number)
for n in range(1, 3000):
    if (n * (n + 1)) % 360 == 0:
        a, b = n, n + 1
        assert any(x % 8 == 0 for x in (a, b)) and any(x % 9 == 0 for x in (a, b)) and any(x % 5 == 0 for x in (a, b))
# the glued case minima are true minima for each case
def case_min(f):
    return min(n for n in range(1, 3000) if f(n, n + 1))
where = lambda d, a, b: 0 if a % d == 0 else 1  # which number holds d (unique since coprime... for prime powers)
assert case_min(lambda a, b: (a * b) % 360 == 0 and (a % 72 == 0 or b % 72 == 0) and (a % 360 and b % 360)) == 144
assert case_min(lambda a, b: (a * b) % 360 == 0 and (a % 40 == 0 or b % 40 == 0) and (a % 360 and b % 360)) == 80
assert case_min(lambda a, b: (a * b) % 360 == 0 and (a % 45 == 0 or b % 45 == 0) and (a % 360 and b % 360)) == 135
assert 80 * 81 == 6480 == 360 * 18
assert 144 == 2 * 72 and 90 == 2 * 45 and 80 == 2 * 40 and 135 == 3 * 45
assert sorted(case_n.values()) == [80, 135, 144, 359]

# --- Solution 2: walk the multiples of nine up to 81, keep those touching a multiple of 5
nines = list(range(9, 82, 9))
assert nines == [9, 18, 27, 36, 45, 54, 63, 72, 81]
touch5 = [m for m in nines if m % 5 == 0 or (m - 1) % 5 == 0 or (m + 1) % 5 == 0]
assert touch5 == [9, 36, 45, 54, 81]
pairs = []
for m in touch5:
    for a, b in ((m - 1, m), (m, m + 1)):
        if a % 5 == 0 or b % 5 == 0:
            pairs.append((a, b))
assert pairs == [(9, 10), (35, 36), (44, 45), (45, 46), (54, 55), (80, 81)]
eights = [(a, b) for a, b in pairs if a % 8 == 0 or b % 8 == 0]
assert eights == [(80, 81)]
# twos counts for the commentary: 10 one two, 36 two twos, 44 two twos, 46 one two, 54 one two, 80 four twos
assert [twos(x) for x in (10, 36, 44, 46, 54, 80)] == [1, 2, 2, 1, 1, 4]
assert 80 == 16 * 5 and 16 == 2 ** 4
# any n < 80 whose pair holds a multiple of 9: that multiple is at most 80, so the walk saw this pair
walked = {(m - 1, m) for m in nines} | {(m, m + 1) for m in nines}
for n in range(1, 80):
    if (n * (n + 1)) % 9 == 0:
        assert (n, n + 1) in walked

# --- traps (each choice's story)
prod = {c: c * (c + 1) for c in CHOICES}
assert prod == {44: 1980, 63: 4032, 72: 5256, 80: 6480, 135: 18360}
# A 44: 44 x 45 -- 45 holds 9 and 5, but 44 = 4 x 11 has only two twos; it's 360/2 = 180 times 11
assert twos(44) == 2 and twos(45) == 0 and 1980 % 360 != 0 and 1980 == 180 * 11 and 44 == 45 - 1
# A story: glue nine and five into 45, take its first neighbour 44 -- a multiple of 4, not 8
assert 44 % 4 == 0 and 44 % 8 != 0
# B 63: 64 holds the 8, 63 holds the 9, no multiple of 5
assert 64 % 8 == 0 and 63 % 9 == 0 and 63 % 5 and 64 % 5 and 4032 % 360 != 0 and 4032 % 72 == 0
# C 72: 72 = 8 x 9, and 360 / 5 = 72; but 73 isn't a multiple of 5
assert 72 == 8 * 9 == 360 // 5 and 73 % 5 and 71 % 5 and 5256 % 360 != 0
# E 135: 135 = 27 x 5, 136 = 8 x 17 -> works, but 80 is smaller (it's the glue-9-and-5 case)
assert 135 == 27 * 5 and 136 == 8 * 17 and 18360 % 360 == 0 and 18360 == 360 * 51 and 135 > 80
assert [c for c in CHOICES if prod[c] % 360 == 0] == [80, 135]

# --- variant: smallest n with n(n+1) divisible by 280 = 8 x 5 x 7
assert 280 == 8 * 5 * 7
v = smallest(280)
assert v == 55 and 55 * 56 == 3080 == 280 * 11
v56, tv56 = glue_case(56, 5)
assert v56 == (55, 56) and tv56[0][1:] == (55, 57)
v40, _ = glue_case(40, 7)
assert v40 == (119, 120)
v35, _ = glue_case(35, 8)
assert v35 == (104, 105)
assert min(55, 119, 104, 279) == 55
# spoken minimality argument: 35's neighbours 34, 36 miss 8; 40's neighbours 39, 41 miss 7;
# next multiples 70 and 80 are past 56, and all three glued is 280 -> every other case gives n > 55
assert 34 % 8 and 36 % 8 and 39 % 7 and 41 % 7 and 70 > 56 and 80 > 56 and 35 == 5 * 7 and 40 == 8 * 5 and 56 == 8 * 7
assert 55 % 5 == 0 and 57 % 5 != 0
assert v not in CHOICES

print("all checks pass: answer", ans, "variant", v)
