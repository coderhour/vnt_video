"""Checks for 2026-12-15-exactly-four-threes (amc_practice_amc10_number_theory_template:c3-001).
For how many n, 1 <= n <= 500, is 81 the largest power of 3 dividing 5^n + 4^n?  Answer B, 19."""
from math import comb


def v3(x):
    c = 0
    while x % 3 == 0:
        x //= 3
        c += 1
    return c


def f(n):
    return 5**n + 4**n


# ---- brute force -------------------------------------------------------------
hits = [n for n in range(1, 501) if v3(f(n)) == 4]
choices = [18, 19, 28, 37, 55]
correct_index = 1
assert len(hits) == 19 and choices[correct_index] == 19
assert hits == [9 * m for m in range(1, 56) if m % 2 == 1 and m % 3 != 0]
assert hits[0] == 9 and hits[-1] == 495 and 495 == 9 * 55 and 9 * 56 > 500

# ---- asked: 81 = 3^4, 243 = 3^5 ----------------------------------------------
assert 81 == 3**4 and 243 == 3**5
assert all((f(n) % 81 == 0 and f(n) % 243 != 0) == (n in hits) for n in range(1, 501))

# ---- sol1-even: remainders by 3 ----------------------------------------------
assert 4 % 3 == 1 and 5 % 3 == 2 and 25 % 3 == 1
assert all(f(n) % 3 == 2 for n in range(2, 501, 2))           # even n: no threes
assert all(v3(f(n)) == 0 for n in range(2, 501, 2))

# ---- sol1-nine: odd n -> 9 divides (5 = 9 - 4, acts like -4 by nine) -----------
assert 5 == 9 - 4 and (5 + 4) == 9
assert all(f(n) % 9 == 0 for n in range(1, 501, 2))
assert f(3) == 125 + 64 == 189 == 9 * 21 == 27 * 7

# ---- sol1-table --------------------------------------------------------------
table = {1: (9, 2), 3: (189, 3), 5: (4149, 2), 7: (94509, 2), 9: (2215269, 4), 15: (None, 3), 27: (None, 5)}
for n, (val, k) in table.items():
    if val is not None:
        assert f(n) == val
    assert v3(f(n)) == k
assert 4149 == 9 * 461 and 461 % 3 != 0
assert 94509 == 9 * 10501 and 10501 % 3 != 0
assert 2215269 == 81 * 27349 and 27349 % 3 != 0
assert f(5) == 3125 + 1024 and f(7) == 78125 + 16384 and f(9) == 1953125 + 262144
# the pattern: odd n -> two threes plus the threes in n
assert all(v3(f(n)) == 2 + v3(n) for n in range(1, 501, 2))

# ---- sol1-why: tripling adds exactly one three --------------------------------
for m in range(1, 200, 2):
    x, y = 5**m, 4**m
    assert x**3 + y**3 == (x + y) * (x * x - x * y + y * y)
    assert x * x - x * y + y * y == (x + y) ** 2 - 3 * x * y
    assert (x + y) % 3 == 0 and v3((x + y) ** 2) >= 2 and v3(3 * x * y) == 1
    assert v3(x * x - x * y + y * y) == 1
    assert v3(f(3 * m)) == v3(f(m)) + 1
# ---- sol1-other: an odd k with no three adds none -------------------------------
for m in range(1, 60, 2):
    x, y = 5**m, 4**m
    for k in (5, 7, 11, 13):
        terms = [(-1) ** j * x ** (k - 1 - j) * y**j for j in range(k)]
        assert x**k + y**k == (x + y) * sum(terms)
        assert all(t % 3 == 1 for t in terms)                  # each term leaves one
        assert sum(terms) % 3 == k % 3 != 0
        assert v3(f(k * m)) == v3(f(m))

# ---- sol1-count ----------------------------------------------------------------
odd_m = [m for m in range(1, 56) if m % 2]
odd3 = [m for m in odd_m if m % 3 == 0]
assert len(odd_m) == 28 and odd3 == [3, 9, 15, 21, 27, 33, 39, 45, 51] and len(odd3) == 9
assert 28 - 9 == 19
assert 500 // 9 == 55

# ---- sol2: (9 - 4)^n, mod 243 --------------------------------------------------
for n in range(1, 501, 2):
    full = sum(comb(n, k) * 9**k * (-4) ** (n - k) for k in range(n + 1))
    assert full == 5**n
    assert comb(n, 0) * (-4) ** n == -(4**n)                   # cancels + 4^n
    t1 = n * 9 * 4 ** (n - 1)
    t2 = -comb(n, 2) * 81 * 4 ** (n - 2) if n >= 2 else 0
    rest = sum(comb(n, k) * 9**k * (-4) ** (n - k) for k in range(3, n + 1))
    assert f(n) == t1 + t2 + rest
    assert rest % 729 == 0
    assert (f(n) - t1 - t2) % 243 == 0
    # 81 | f  <=>  9 | n
    assert (f(n) % 81 == 0) == (n % 9 == 0)
    if n % 9 == 0:
        assert comb(n, 2) % 9 == 0 and t2 % 729 == 0
        assert (f(n) - t1) % 243 == 0
        assert (f(n) % 243 == 0) == (n % 27 == 0)
assert 729 == 9**3 == 3 * 243

# ---- traps ---------------------------------------------------------------------
c_trap = [n for n in range(1, 501) if n % 9 == 0 and n % 2 == 1]
assert len(c_trap) == 28 and 27 in c_trap and v3(f(27)) == 5 and v3(f(81)) == 6
assert all(v3(f(n)) >= 5 for n in c_trap if n % 27 == 0)
d_trap = [n for n in range(1, 501) if n % 9 == 0 and n % 27 != 0]
assert len(d_trap) == 37 and v3(f(18)) == 0
e_trap = [n for n in range(1, 501) if n % 9 == 0]
assert len(e_trap) == 55
a_trap = [n for n in hits if n < 495]                         # missing the last one, 495
assert len(a_trap) == 18 and v3(f(495)) == 4

# ---- variant: 27 the largest power of 3 dividing 7^n + 2^n, 1 <= n <= 100 --------
g = lambda n: 7**n + 2**n
vhits = [n for n in range(1, 101) if v3(g(n)) == 3]
assert len(vhits) == 11
assert 7 + 2 == 9 and 7 % 3 == 1 and 2 * 2 % 3 == 1
assert all(g(n) % 3 == 2 for n in range(2, 101, 2))
assert all(v3(g(n)) == 2 + v3(n) for n in range(1, 101, 2))
vm = [m for m in range(1, 34) if m % 2]
vm3 = [m for m in vm if m % 3 == 0]
assert len(vm) == 17 and vm3 == [3, 9, 15, 21, 27, 33] and 17 - 6 == 11
assert vhits == [3 * m for m in vm if m % 3]
assert 3 * 33 == 99 <= 100 < 3 * 35

print("all checks pass: answer 19 (B); variant 11")
