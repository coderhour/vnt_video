"""verify.py for 2026-12-21-dice-four-divisors (amc_practice_amc8_counting_template:c1-950).
Two fair dice; P(product has exactly 4 positive divisors). Brute force + every spoken number."""
from fractions import Fraction as F

def d(n): return sum(n % k == 0 for k in range(1, n + 1))
def isprime(n): return n > 1 and d(n) == 2

D6 = range(1, 7)
rolls = [(a, b) for a in D6 for b in D6]
assert len(rolls) == 36
good = [(a, b) for a, b in rolls if d(a * b) == 4]
ans = F(len(good), 36)
choices = [F(5, 36), F(2, 9), F(1, 4), F(5, 18), F(1, 3)]
assert ans == F(5, 18) == choices[3], ans          # correct_index 3
assert len(good) == 10

# sol1: distinct products and their divisor counts, as spoken
prods = sorted({a * b for a, b in rolls})
assert prods == [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 25, 30, 36]
assert d(1) == 1 and all(d(p) == 2 for p in (2, 3, 5))
assert all(d(p) == 3 for p in (4, 9, 25))
assert [p for p in prods if d(p) == 4] == [6, 8, 10, 15]
big = [p for p in prods if p >= 12 and p not in (15, 25)]
assert big == [12, 16, 18, 20, 24, 30, 36] and all(d(p) >= 5 for p in big)
from collections import Counter
cnt = Counter(a * b for a, b in good)
assert cnt == {6: 4, 8: 2, 10: 2, 15: 2}
assert sorted((a, b) for a, b in good if a * b == 6) == [(1, 6), (2, 3), (3, 2), (6, 1)]
assert 4 + 2 + 2 + 2 == 10 and F(10, 36) == F(5, 18)

# sol2: shapes p*q (distinct primes) or p^3
def shape(n):
    ps = [p for p in range(2, n + 1) if n % p == 0 and isprime(p)]
    return (len(ps) == 2 and ps[0] * ps[1] == n) or (len(ps) == 1 and ps[0] ** 3 == n)
assert all(shape(n) == (d(n) == 4) for n in range(1, 2000))
two_primes = [(a, b) for a, b in rolls if isprime(a) and isprime(b) and a != b]
assert len(two_primes) == 6                                          # Sophie's six / "six rolls"
one_six = [(a, b) for a, b in rolls if {a, b} == {1, 6}]
assert len(one_six) == 2
eight = [(a, b) for a, b in rolls if a * b == 8]
assert sorted(eight) == [(2, 4), (4, 2)]
assert not any(a * b == 27 for a, b in rolls)
assert set(two_primes + one_six + eight) == set(good) and 6 + 2 + 2 == 10

# traps
assert F(5, 36) == choices[0]
unordered = {tuple(sorted(r)) for r in good}
assert len(unordered) == 5 and sorted(unordered) == [(1, 6), (2, 3), (2, 4), (2, 5), (3, 5)]   # A: ignore order
assert F(len(good) - cnt[15], 36) == F(8, 36) == choices[1]          # B: leave out fifteen
assert F(len(good) - cnt[8], 36) == choices[1]                       # B: forget the cube eight
both_prime = [(a, b) for a, b in rolls if isprime(a) and isprime(b)]
assert len(both_prime) == 9 == 3 * 3 and F(9, 36) == choices[2]       # C: any two prime faces
assert d(4) == 3 and d(9) == 3 and d(25) == 3                         # 2-2, 3-3, 5-5 fail
assert not any(a == b for a, b in good)
assert 36 - 6 == 30 and F(10, 30) == choices[4]                       # E: throw out the doubles
assert set(two_primes) | {(1, 6), (6, 1), (2, 4), (4, 2)} == set(good)  # Sophie missed exactly these 4

# variant: one d6 and one d8
vr = [(a, b) for a in range(1, 7) for b in range(1, 9)]
assert len(vr) == 48 == 6 * 8
vg = [(a, b) for a, b in vr if d(a * b) == 4]
vans = F(len(vg), 48)
assert len(vg) == 14 and vans == F(7, 24)
vp = [(a, b) for a, b in vr if isprime(a) and isprime(b) and a != b]
assert len(vp) == 9 == 3 * 4 - 3
assert len([(a, b) for a, b in vr if {a, b} == {1, 6}]) == 2
v8 = sorted((a, b) for a, b in vr if a * b == 8)
assert v8 == [(1, 8), (2, 4), (4, 2)]
assert set(vp) | {(1, 6), (6, 1)} | set(v8) == set(vg) and 9 + 2 + 3 == 14
assert F(14, 48) == F(7, 24) and vans not in choices
print("OK: answer", ans, "(index 3); variant", vans)
