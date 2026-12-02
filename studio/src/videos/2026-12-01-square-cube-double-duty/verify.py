"""Verify 2026-12-01-square-cube-double-duty (amc_practice_amc8_number_theory_template:c1-281).

How many positive integers n less than 10000 make 12n a perfect square and 18n a perfect cube?
Choices: 1, 2, 3, 4, 5; correct_index 2 (3).
No figure in this video: nothing is drawn to scale, so no off-scale check applies.
"""
from math import isqrt

CHOICES = [1, 2, 3, 4, 5]
CORRECT_INDEX = 2


def is_square(m):
    return m >= 0 and isqrt(m) ** 2 == m


def icbrt(m):
    r = round(m ** (1 / 3))
    for c in (r - 1, r, r + 1):
        if c >= 0 and c ** 3 == m:
            return c
    return None


def is_cube(m):
    return icbrt(m) is not None


def factor(m):
    f, p = {}, 2
    while p * p <= m:
        while m % p == 0:
            f[p] = f.get(p, 0) + 1
            m //= p
        p += 1
    if m > 1:
        f[m] = f.get(m, 0) + 1
    return f


# --- brute force ---------------------------------------------------------------
sols = [n for n in range(1, 10000) if is_square(12 * n) and is_cube(18 * n)]
assert sols == [12, 768, 8748], sols
assert len(sols) == 3 == CHOICES[CORRECT_INDEX]
print("brute force:", sols, "->", len(sols))

# --- asked: examples -------------------------------------------------------------
assert 6 * 6 == 36 and 3 * 3 * 3 == 27

# --- Solution 1: list the cubes ------------------------------------------------
assert 18 == 2 * 9
# every n with 18n a cube is 12 k^3 (k = cube root of 18n over 6)
cube_ns = [n for n in range(1, 10000) if is_cube(18 * n)]
for n in cube_ns:
    c = icbrt(18 * n)
    assert c % 6 == 0                       # cube divisible by 2 and 3 -> root divisible by 6
    k = c // 6
    assert 6 ** 3 == 216 and (6 * k) ** 3 == 216 * k ** 3
    assert 216 // 18 == 12 and n == 12 * k ** 3
assert cube_ns == [12 * k ** 3 for k in range(1, 10)], cube_ns
assert 9 ** 3 == 729 and 12 * 729 == 8748 < 10000
assert 10 ** 3 == 1000 and 12 * 1000 == 12000 > 10000
assert len(cube_ns) == 9
print("cube test candidates (12k^3, k=1..9):", cube_ns)

# square test: 12n = 144 k^3; square iff k^3 square iff k square
assert 12 * 12 == 144
for k in range(1, 200):
    assert is_square(144 * k ** 3) == is_square(k ** 3) == is_square(k)
ks = [k for k in range(1, 10) if is_square(k)]
assert ks == [1, 4, 9]
assert [12 * k ** 3 for k in ks] == [12, 768, 8748]
assert 4 ** 3 == 64 and 12 * 64 == 768
# check line: 12*12 = 144 = 12^2, 18*12 = 216 = 6^3
assert 12 * 12 == 144 == 12 ** 2 and 18 * 12 == 216 == 6 ** 3
print("square test keeps k =", ks)

# --- Solution 2: count the twos and threes --------------------------------------
assert factor(12) == {2: 2, 3: 1} and factor(18) == {2: 1, 3: 2}
xs = [x for x in range(0, 30) if (x + 2) % 2 == 0 and (x + 1) % 3 == 0]
assert xs[:3] == [2, 8, 14]
assert [x for x in range(0, 10) if (x + 1) % 3 == 0] == [2, 5, 8]
ys = [y for y in range(0, 30) if (y + 1) % 2 == 0 and (y + 2) % 3 == 0]
assert ys[:3] == [1, 7, 13]
assert [y for y in range(0, 10) if (y + 2) % 3 == 0] == [1, 4, 7]
# other primes: exponent even and multiple of 3 -> multiple of 6
assert [e for e in range(0, 20) if e % 2 == 0 and e % 3 == 0] == [0, 6, 12, 18]
# so every solution is 12 t^6, and each 12 t^6 works
for n in sols:
    f = factor(n)
    assert f[2] % 6 == 2 and f[3] % 6 == 1 and all(e % 6 == 0 for p, e in f.items() if p > 3)
for t in range(1, 20):
    assert is_square(12 * 12 * t ** 6) and is_cube(18 * 12 * t ** 6)
assert 2 ** 6 == 64 and 3 ** 6 == 729 and 4 ** 6 == 4096
assert [12 * t ** 6 for t in (1, 2, 3)] == [12, 768, 8748]
assert 12 * 4 ** 6 == 49152 > 10000
print("12 t^6:", [12 * t ** 6 for t in range(1, 5)])

# --- traps ---------------------------------------------------------------------
# 1: smallest n only
assert min(sols) == 12 and len([12]) == 1
# 2: stop at 768, miss 8748
assert len([12, 768]) == 2 and 8748 < 10000
# 4: also count t = 4
assert len([12, 768, 8748, 49152]) == 4 and 49152 > 10000
# 5: a fifth value needs t = 5: 12 * 15625 = 187500, over a hundred eighty thousand
assert 5 ** 6 == 15625 and 12 * 15625 == 187500 > 180000
print("traps ok")

# --- variant: 3n square, 2n cube, n < 10000 -------------------------------------
vs = [n for n in range(1, 10000) if is_square(3 * n) and is_cube(2 * n)]
assert vs == [108, 6912], vs
VARIANT = len(vs)
assert VARIANT == 2
# narration route: 2n = (2j)^3 = 8 j^3 -> n = 4 j^3
for n in range(1, 10000):
    if is_cube(2 * n):
        c = icbrt(2 * n)
        assert c % 2 == 0 and n == 4 * (c // 2) ** 3
assert 4 * 2500 == 10000
assert 13 ** 3 == 2197 < 2500 < 14 ** 3 == 2744
# 3n = 12 j^3 = 4 * 3 j^3; square iff 3 j^3 square iff 3j square iff j = 3 s^2
for j in range(1, 500):
    sq = is_square(12 * j ** 3)
    assert sq == is_square(3 * j ** 3) == is_square(3 * j) == (j % 3 == 0 and is_square(j // 3))
js = [j for j in range(1, 14) if is_square(3 * j ** 3)]
assert js == [3, 12]
assert [3 * s * s for s in (1, 2, 3)] == [3, 12, 27] and 27 > 13
assert 3 ** 3 == 27 and 4 * 27 == 108 and 12 ** 3 == 1728 and 4 * 1728 == 6912
print("variant:", vs, "->", VARIANT)
print("ALL OK")
