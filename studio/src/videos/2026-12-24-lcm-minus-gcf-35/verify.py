"""verify.py for 2026-12-24-lcm-minus-gcf-35 (amc_practice_amc8_number_theory_template:c1-429).
lcm(a,b) - gcd(a,b) = 35, a < b. Answer 6 (index 2). Variant: difference 15 -> 5."""
from math import gcd
def lcm(a, b): return a*b//gcd(a, b)
def pairs(d):
    # b divides lcm = d + gcd, and gcd | d, so b <= 2d: this search is complete
    return [(a, b) for b in range(1, 4*d) for a in range(1, b) if lcm(a, b) - gcd(a, b) == d]
P = pairs(35)
assert sorted(P) == [(1, 36), (4, 9), (5, 40), (7, 42), (14, 21), (35, 70)]
choices = [4, 5, 6, 7, 8]; assert choices[2] == len(P) == 6
# asked + sol1-split example
assert gcd(10, 15) == 5 and lcm(10, 15) == 30 and 30 - 5 == 25 and (10, 15) == (5*2, 5*3) and 5*2*3 == 30
for a in range(1, 60):
    for b in range(a+1, 60):
        g = gcd(a, b); x, y = a//g, b//g
        assert gcd(x, y) == 1 and lcm(a, b) == g*x*y and lcm(a, b) - g == g*(x*y - 1)
# cases
divs = [g for g in range(1, 36) if 35 % g == 0]; assert divs == [1, 5, 7, 35]
allsp = lambda k: [(x, k//x) for x in range(1, k) if k % x == 0 and x < k//x]
good = lambda k: [s for s in allsp(k) if gcd(*s) == 1]
K = {g: 35//g + 1 for g in divs}
assert K == {1: 36, 5: 8, 7: 6, 35: 2}
assert good(36) == [(1, 36), (4, 9)] and good(8) == [(1, 8)] and good(6) == [(1, 6), (2, 3)] and good(2) == [(1, 2)]
assert allsp(8) == [(1, 8), (2, 4)]
assert sorted((g*x, g*y) for g in divs for x, y in good(K[g])) == sorted(P)
assert [len(good(K[g])) for g in divs] == [2, 1, 2, 1] and 2+1+2+1 == 6
# sol2: blocks = distinct primes; ordered placements 2^blocks, unordered half
def blocks(k): return sum(1 for p in range(2, k+1) if k % p == 0 and all(p % q for q in range(2, p)))
assert [blocks(K[g]) for g in divs] == [2, 1, 2, 1]
for k in range(2, 200): assert len(good(k)) == 2**blocks(k)//2
assert 36 == 4*9 and 2*2 == 4 and 4//2 == 2
# traps
assert len(divs) == 4                                              # A: one pair per G
assert 6 - 1 == 5 and (4, 9) in P                                  # B: missed 4 and 9
assert 6 + 1 == 7 and gcd(10, 20) == 10 and lcm(10, 20) == 20      # D: 8 = 2 x 4
assert [s for s in allsp(36) if s not in good(36)] == [(2, 18), (3, 12)] and 6 + 2 == 8   # E
assert lcm(2, 18) - gcd(2, 18) == 18 - 2 == 16
# variant
V = pairs(15); d15 = [g for g in range(1, 16) if 15 % g == 0]
assert d15 == [1, 3, 5, 15] and [15//g + 1 for g in d15] == [16, 6, 4, 2]
assert sorted(V) == sorted([(1, 16), (3, 18), (6, 9), (5, 20), (15, 30)]) and len(V) == 5 == 1+2+1+1
assert blocks(16) == blocks(4) == blocks(2) == 1
print("OK: answer 6 (C)", P, "variant 5", V)
