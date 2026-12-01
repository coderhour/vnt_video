"""Verify: right triangles with whole-number sides and perimeter 840 (answer 8, choice C).
Run: python3 studio/src/videos/2026-11-30-perimeter-840-triangles/verify.py"""
from math import gcd

def brute(P):
    out = []
    for a in range(1, P):
        for b in range(a, P):
            c = P - a - b
            if c <= b:
                break
            if a * a + b * b == c * c:
                out.append((a, b, c))
    return out

# --- main question: brute force
T = brute(840)
assert len(T) == 8, T
choices = [1, 7, 8, 9, 16]
assert choices.index(len(T)) == 2  # bank correct_index = 2
assert brute(841) == []            # hook: 841 gets zero (perimeters are even)
assert all(sum(t) % 2 == 0 for P in range(3, 400) for t in brute(P))

# --- Solution 1: Euclid's recipe, k*m*t = 420 with t = m+n, m<t<2m, t odd, gcd(m,t)=1
def euclid_pairs(half):
    pairs = []
    for m in range(2, half + 1):
        for t in range(m + 1, 2 * m):
            if t % 2 == 1 and gcd(m, t) == 1 and half % (m * t) == 0:
                pairs.append((m, t))
    return pairs

pairs = euclid_pairs(420)
assert pairs == [(2, 3), (3, 5), (4, 5), (4, 7), (5, 7), (6, 7), (14, 15), (20, 21)], pairs
assert all(m <= 20 and 420 % m == 0 for m, _ in pairs)
tris = set()
ks = {}
for m, t in pairs:
    n = t - m
    k = 420 // (m * t)
    ks[(m, t)] = k
    tri = tuple(sorted((k * (m * m - n * n), k * 2 * m * n, k * (m * m + n * n))))
    assert sum(tri) == 840 and tri[0] ** 2 + tri[1] ** 2 == tri[2] ** 2
    tris.add(tri)
assert tris == set(T)
assert ks == {(2, 3): 70, (3, 5): 28, (4, 5): 21, (4, 7): 15, (5, 7): 12, (6, 7): 10, (14, 15): 2, (20, 21): 1}

# narration claims in the search
assert 420 % 6 == 0 and 420 % 45 != 0           # m=5, t=9 fails
assert gcd(6, 9) != 1 and 420 % 66 != 0          # m=6: t=9, 11 fail
assert all(420 % (7 * t) != 0 for t in (9, 11, 13))  # m=7 fails
for m in (10, 12, 15):
    assert not [t for t in range(m + 1, 2 * m) if t % 2 and gcd(m, t) == 1 and 420 % (m * t) == 0]
assert [m for m in range(2, 21) if 420 % m == 0] == [2, 3, 4, 5, 6, 7, 10, 12, 14, 15, 20]
assert (3 * 3 - 1, 2 * 3 * 1, 3 * 3 + 1) == (8, 6, 10)  # m=3,n=1 repeat
assert (2*2-1, 2*2*1, 2*2+1) == (3, 4, 5)
assert tuple(x * 70 for x in (3, 4, 5)) == (210, 280, 350) and 840 // 12 == 70
assert (14*14-1, 2*14, 14*14+1) == (195, 28, 197) and (56, 390, 394) in T
# only one basic (primitive) triangle with perimeter 840 -> choice A
prim = [t for t in T if gcd(gcd(*t[:2]), t[2]) == 1]
assert prim == [(40, 399, 401)]
# choice B = 7: missing one; D = 9: one repeat; E = 16: both leg orders
assert len(T) - 1 == 7 and len(T) + 1 == 9 and 2 * len(T) == 16
# ignoring the parity rule adds repeats such as m=3,n=1 (3,4,5 x 35 = 210,280,350 again)
assert 420 % (3 * 4) == 0 and tuple(35 * x for x in (6, 8, 10)) == (210, 280, 350)

# --- Solution 2: (840-a)(840-b) = 840^2/2 = 352800, both factors in (420, 840)
N = 840 * 840 // 2
assert N == 352800
for a, b, c in T:
    assert (840 - a) * (840 - b) == N
fp = [(d, N // d) for d in range(421, 840) if N % d == 0 and d < N // d < 840]
assert fp == [(441, 800), (450, 784), (480, 735), (490, 720), (504, 700), (525, 672), (560, 630), (588, 600)], fp
assert sorted((840 - y, 840 - x) for x, y in fp) == sorted((a, b) for a, b, c in T)
assert (840 - 630, 840 - 560) == (210, 280)
# identity behind the algebra (any a, b)
for a in range(1, 50):
    for b in range(1, 50):
        c = 840 - a - b
        lhs = (a * a + b * b == c * c)
        rhs = ((840 - a) * (840 - b) == N)
        assert lhs == rhs

# --- Variant: perimeter 120 -> 3
V = brute(120)
assert V == [(20, 48, 52), (24, 45, 51), (30, 40, 50)]
assert euclid_pairs(60) == [(2, 3), (3, 5), (4, 5)]
assert all(m * m < 60 for m, _ in euclid_pairs(60)) and 8 * 8 > 60
print("all checks pass: perimeter 840 -> 8 triangles; variant 120 -> 3")
