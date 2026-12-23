"""Verify c1-432: pairs a <= b with gcd(a,b)*lcm(a,b) = 720 and gcd > 1. Answer 11 (choice index 2)."""
from math import gcd, prod
from itertools import product

def lcm(a, b): return a * b // gcd(a, b)

CHOICES = [4, 10, 11, 14, 15]
CORRECT_INDEX = 2

def brute(N):
    allp = [(a, b) for a in range(1, N + 1) for b in range(a, N + 1) if gcd(a, b) * lcm(a, b) == N]
    good = [(a, b) for a, b in allp if gcd(a, b) > 1]
    cop = [(a, b) for a, b in allp if gcd(a, b) == 1]
    return allp, good, cop

allp, good, cop = brute(720)
assert len(good) == CHOICES[CORRECT_INDEX] == 11
# key fact: gcf*lcm = a*b, so the condition is just a*b = 720
assert all(a * b == 720 for a, b in allp)
assert allp == [(a, 720 // a) for a in range(1, 721) if 720 % a == 0 and a <= 720 // a]

# sol1-key example: 12 and 18
assert gcd(12, 18) == 6 and lcm(12, 18) == 36 and 6 * 36 == 216 == 12 * 18
# 12 = 2^2*3, 18 = 2*3^2: GCF takes smaller powers 2*3, LCM bigger 2^2*3^2
assert 2 * 3 == 6 and 4 * 9 == 36

# sol1-list: list as spoken
assert allp[:3] == [(1, 720), (2, 360), (3, 240)]
assert allp[-1] == (24, 30) and len(allp) == 15
divs = [d for d in range(1, 721) if 720 % d == 0]
assert divs[divs.index(24) + 1] == 30          # next factor after 24 is 30 itself
assert 26 * 26 < 720 < 27 * 27                 # 720 not a square -> no a = b pair
assert cop == [(1, 720), (5, 144), (9, 80), (16, 45)]
assert gcd(5, 144) == 1 and gcd(9, 80) == 1 and gcd(16, 45) == 1
assert 45 % 2 == 1 and 16 == 2 ** 4
for a, b in good:                               # every other pair shares a 2 or a 3
    assert gcd(a, b) % 2 == 0 or gcd(a, b) % 3 == 0
assert gcd(24, 30) == 6
assert 15 - 4 == 11

# sol2: primes
assert 720 == 2 ** 4 * 3 ** 2 * 5 and 16 * 9 * 5 == 720
assert (4 + 1) * (2 + 1) * (1 + 1) == 5 * 3 * 2 == 30 == len(divs)
assert 30 // 2 == 15
ordered_cop = [(a, 720 // a) for a in divs if gcd(a, 720 // a) == 1]
assert len(ordered_cop) == 2 * 2 * 2 == 8 and 8 // 2 == 4
# packet rule: in a coprime split each prime power goes whole to one side
assert sorted(a for a, _ in ordered_cop) == sorted(prod(s) for s in product([1, 16], [1, 9], [1, 5]))

# traps, as spoken
assert len(allp) == 15                          # E: ignore the GCF rule
assert len(cop) == 4                            # A: counted the pairs to throw away
assert len(allp) - 1 == 14                      # D: crossed out only (1, 720)
assert 5 > 1 and 144 > 1 and gcd(5, 144) == 1   # pair with no 1 and still GCF 1
assert (len(allp) - 1) - len(cop) == 10         # B: skipped (1,720), then subtracted all four anyway
assert set(CHOICES) == {11, 15, 4, 14, 10}

# variant: GCF * LCM = 420, GCF > 1
vall, vgood, vcop = brute(420)
assert 420 == 4 * 3 * 5 * 7
vd = [d for d in range(1, 421) if 420 % d == 0]
assert 3 * 2 * 2 * 2 == 24 == len(vd) and len(vall) == 12
assert 2 ** 4 == 16 and 16 // 2 == 8 and 16 == len([d for d in vd if gcd(d, 420 // d) == 1]) and len(vcop) == 8
assert 12 - 8 == 4 == len(vgood)
assert vgood == [(2, 210), (6, 70), (10, 42), (14, 30)]
assert 20 * 20 < 420 < 21 * 21

print("all checks pass: answer 11 (choice C), variant 4")
print("pairs kept:", good)
