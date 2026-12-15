"""verify.py for 2026-12-14-lcm-six-times-gcf (amc_practice_amc8_number_theory_template:c1-420).
lcm(n, 30) = 6 * gcd(n, 30). Answer 4 (index 2). Variant: lcm(n, 42) = 42 * gcd(n, 42) -> 8."""
from math import gcd
from fractions import Fraction as F

def lcm(a, b): return a * b // gcd(a, b)

# n must divide lcm = 6*gcd <= 180, so a search to 10_000 is complete
sols = [n for n in range(1, 10001) if lcm(n, 30) == 6 * gcd(n, 30)]
assert sols == [5, 20, 45, 180], sols
choices = [2, 3, 4, 6, 8]; correct_index = 2
assert choices[correct_index] == len(sols) == 4

# asked L3: ten fails (GCF 10, LCM 30, three times)
assert gcd(10, 30) == 10 and lcm(10, 30) == 30 and 30 == 3 * 10
# sol1-rule: factors of 30 (eight), product rule check with 10: 10*30 = 300 = 10*30
facs = [d for d in range(1, 31) if 30 % d == 0]
assert facs == [1, 2, 3, 5, 6, 10, 15, 30] and len(facs) == 8
assert gcd(10, 30) * lcm(10, 30) == 300 == 10 * 30
for n in range(1, 500): assert gcd(n, 30) * lcm(n, 30) == n * 30
# sol1-solve: G*6G = 30n -> n = G*G/5 ; G*G multiple of 5 <=> G multiple of 5
assert F(6, 30) == F(1, 5)
cands = [g for g in facs if (g * g) % 5 == 0]
assert cands == [5, 10, 15, 30] and all(g % 5 == 0 for g in cands)
# sol1-check: each candidate really is the GCF
spoken = {5: (25, 5, 30), 10: (100, 20, 60), 15: (225, 45, 90), 30: (900, 180, 180)}
for g, (sq, n, L) in spoken.items():
    assert g * g == sq and sq // 5 == n and gcd(n, 30) == g and lcm(n, 30) == L == 6 * g
# sol2 prime by prime: exponent of p in lcm/gcd = |a_p - e_p|
def vp(n, p):
    k = 0
    while n % p == 0: n //= p; k += 1
    return k
for n in sols:
    assert vp(n, 2) in (0, 2) and vp(n, 3) in (0, 2) and vp(n, 5) == 1
    m = n // (2 ** vp(n, 2) * 3 ** vp(n, 3) * 5 ** vp(n, 5)); assert m == 1
assert sorted(5 * a * b for a in (1, 4) for b in (1, 9)) == sols and 2 * 2 * 1 == 4

# traps (all worded "That's what you'd get if you...")
assert [n for n in sols if n <= 30] == [5, 20] and len([n for n in sols if n <= 30]) == 2      # A: searched only up to 30
assert len([n for n in sols if gcd(n, 30) < 30]) == 3 and gcd(180, 30) == 30 and 180 % 30 == 0  # B: GCF can't be 30
mult5 = [5, 10, 15, 20, 25, 30]; assert len(mult5) == 6                                          # D: any multiple of 5 up to 30
assert 20 * 20 // 5 == 80 and gcd(80, 30) == 10
assert 25 * 25 // 5 == 125 and gcd(125, 30) == 5
assert len(facs) == 8 and F(2 * 2, 5) == F(4, 5)                                                # E: every factor of 30

# variant: lcm(n,42) = 42*gcd(n,42) -> n = G*G, G | 42 -> 8
v = [n for n in range(1, 100001) if lcm(n, 42) == 42 * gcd(n, 42)]
assert v == sorted(g * g for g in range(1, 43) if 42 % g == 0), v
assert len(v) == 8 == 2 * 2 * 2 and 42 == 2 * 3 * 7
for n in v: assert all(vp(n, p) in (0, 2) for p in (2, 3, 7))
# recap / sign-off: no numbers
print("OK", sols, "variant", v)
