"""Verify c1-446: right triangles with whole-number sides and a LEG of 24."""
from math import isqrt, gcd

def legs(n):
    """all (other leg, hypotenuse), brute force: c - b >= 1 and (c-b)(c+b) = n^2 force b < n^2/2"""
    return [(b, isqrt(n*n + b*b)) for b in range(1, n*n//2 + 1) if isqrt(n*n + b*b)**2 == n*n + b*b]
div = lambda m: [d for d in range(1, m + 1) if m % d == 0]

T = legs(24); choices = [3, 4, 5, 7, 8]
assert T == [(7, 25), (10, 26), (18, 30), (32, 40), (45, 51), (70, 74), (143, 145)]
assert len(T) == 7 == choices[3]                                   # correct_index 3
assert 24**2 + 143**2 == 145**2 and all(c > 24 for _, c in T)

# Solution 1
assert 24**2 == 576 and 576 // 4 == 144
for b, c in T:
    assert (c - b) * (c + b) == 576 and (c + b) - (c - b) == 2*b and (c - b) % 2 == 0 == (c + b) % 2
assert 9 * 64 == 576 and (9 + 64) / 2 == 36.5
pairs = [(u, 144 // u) for u in div(144) if u < 144 // u]
assert pairs == [(1, 144), (2, 72), (3, 48), (4, 36), (6, 24), (8, 18), (9, 16)]
assert sorted((v - u, u + v) for u, v in pairs) == T               # one pair <-> one triangle, all different
assert (144 - 1, 144 + 1) == (143, 145) and (18 - 8, 18 + 8) == (10, 26) and 12 * 12 == 144

# Solution 2
assert 144 == 16 * 9 == 2**4 * 3**2 and len(div(144)) == 5 * 3 == 15 and (15 - 1) // 2 == 7

# Traps, as spoken
assert len(pairs) + 1 == 8 == choices[4]                           # E: 12 x 12 kept (bank note)
assert sum(b > 24 for b, _ in T) == 4 == choices[1]                # B: 24 the shortest side
assert sum(b < 24 for b, _ in T) == 3 == choices[0] and 4 + 3 == 7 # A: 24 the longer leg
prim = [(b, c) for b, c in T if gcd(24, b) == 1]
assert prim == [(7, 25), (143, 145)] and len(T) - len(prim) == 5 == choices[2]   # C: only scaled copies
assert (24, 32, 40) == tuple(8*x for x in (3, 4, 5)) and (32, 40) in T

# Variant: leg 20
V = legs(20)
vp = [(u, 100 // u) for u in div(100) if u < 100 // u]
assert 20**2 == 400 and 400 // 4 == 100 and vp == [(1, 100), (2, 50), (4, 25), (5, 20)] and 10 * 10 == 100
assert sorted((v - u, u + v) for u, v in vp) == V == [(15, 25), (21, 29), (48, 52), (99, 101)] and len(V) == 4
# recap: "both even, or both odd" for every whole-number leg
assert all((c - b) % 2 == (c + b) % 2 for n in range(3, 40) for b, c in legs(n))
print("all checks pass: answer 7 (D), variant 4")

# Figure: the generic triangle before the pause has legs in ratio 24 : 36, which is not a solution
assert isqrt(24**2 + 36**2)**2 != 24**2 + 36**2 and 240 / 360 == 24 / 36
