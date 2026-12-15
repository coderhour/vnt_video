"""Verify amc_practice_amc10_number_theory_template:c4-141 (right triangles with a side of 60) and the variant (side 30)."""
from math import isqrt


def triangles(n):
    """All right triangles (a <= b < c, whole numbers) with some side equal to n, by brute force."""
    out = set()
    # n as a leg: c^2 - b^2 = n^2 with c - b >= 1, so c + b <= n^2 and b < n^2 / 2
    for b in range(1, n * n // 2 + 1):
        c2 = n * n + b * b
        c = isqrt(c2)
        if c * c == c2:
            out.add(tuple(sorted((n, b))) + (c,))
    # n as the hypotenuse
    for a in range(1, n):
        b2 = n * n - a * a
        b = isqrt(b2)
        if b * b == b2 and a <= b:
            out.add((a, b, n))
    return out


def divisors(m):
    return [d for d in range(1, m + 1) if m % d == 0]


# ---- main question ----
T = triangles(60)
legs = sorted(t for t in T if t[2] != 60)
hyp = sorted(t for t in T if t[2] == 60)
assert len(legs) == 13 and hyp == [(36, 48, 60)]
assert len(T) == 14
choices = [14, 15, 26, 27, 28]
assert choices[0] == len(T)  # correct_index 0

# Solution 1: c-b = 2u, c+b = 2v, uv = 900, u < v
pairs = [(u, 900 // u) for u in divisors(900) if u < 900 // u]
assert len(pairs) == 13
assert pairs == [(1, 900), (2, 450), (3, 300), (4, 225), (5, 180), (6, 150), (9, 100), (10, 90),
                 (12, 75), (15, 60), (18, 50), (20, 45), (25, 36)]
from_pairs = sorted(tuple(sorted((60, v - u))) + (u + v,) for u, v in pairs)
assert from_pairs == legs
assert (60, 899, 901) in T and (11, 60, 61) in T  # intro hook triangle, pair (25, 36)
assert 901**2 - 899**2 == 3600 and 61**2 - 11**2 == 3600
# parity example on screen: 9 x 400 gives c = 204.5
assert 9 * 400 == 3600 and (9 + 400) / 2 == 204.5
# c - b and c + b always same parity (differ by 2b): check all leg triangles
for a, b, c in legs:
    other = b if a == 60 else a
    assert (c - other) % 2 == 0 and (c + other) % 2 == 0

# Solution 2: divisor count of 900 = 2^2 3^2 5^2
assert 900 == 2**2 * 3**2 * 5**2
assert len(divisors(900)) == 3 * 3 * 3 == 27
assert (27 - 1) // 2 == 13 and 30 * 30 == 900

# Hypotenuse case: threes rule and twos rule
assert {x * x % 3 for x in range(300)} == {0, 1}
for x in range(1, 200):
    for y in range(1, 200):
        if (x * x + y * y) % 3 == 0:
            assert x % 3 == 0 and y % 3 == 0
        if (x * x + y * y) % 4 == 0:
            assert x % 2 == 0 and y % 2 == 0
assert all((2 * k + 1) ** 2 % 4 == 1 for k in range(500))
assert 3600 % 3 == 0 and 400 % 4 == 0 and 100 % 4 == 0 and 60 // 3 // 2 // 2 == 5
assert [25 - a * a for a in (1, 2, 3)] == [24, 21, 16]
assert sorted(t for t in triangles(5) if t[2] == 5) == [(3, 4, 5)] and (3 * 12, 4 * 12, 5 * 12) == (36, 48, 60)

# Traps: 26 = both orders of 13 pairs; 27 = 26 + 1; 28 = 26 + 2; 15 = 13 + (30,30) + 1; 13 = forgot hypotenuse
assert 2 * 13 == 26 and 26 + 1 == 27 and 26 + 2 == 28 and 13 + 1 + 1 == 15
assert 30 - 30 == 0  # pair (30, 30) gives b = 0

# ---- variant: side 30 ----
V = triangles(30)
vlegs = sorted(t for t in V if t[2] != 30)
vhyp = sorted(t for t in V if t[2] == 30)
assert 900 // 4 == 225 and 225 == 3**2 * 5**2 and len(divisors(225)) == 9
vpairs = [(u, 225 // u) for u in divisors(225) if u < 225 // u]
assert vpairs == [(1, 225), (3, 75), (5, 45), (9, 25)]
assert vlegs == sorted(tuple(sorted((30, v - u))) + (u + v,) for u, v in vpairs)
assert vlegs == [(16, 30, 34), (30, 40, 50), (30, 72, 78), (30, 224, 226)]
assert vhyp == [(18, 24, 30)] and 30 // 3 // 2 == 5 and (3 * 6, 4 * 6) == (18, 24)
assert 900 % 3 == 0 and 100 % 4 == 0
assert len(V) == 5

print("legs:", legs)
print("hyp:", hyp)
print("variant:", sorted(V))
print("all checks pass: answer 14 (choice A), variant 5")
