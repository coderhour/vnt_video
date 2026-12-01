"""Checks for 2026-11-30-cubes-plus-three-gcd (amc_practice_amc10_number_theory_template:c3-015).
Q: largest gcd(n^3 + 3, (n+1)^3 + 3) over positive integers n. Answer 61 = choice B (index 1)."""
from math import gcd
import sympy as sp

n = sp.symbols('n')
A = n**3 + 3
B = (n + 1)**3 + 3
Q = sp.expand(B - A)

# Brute force
best = max(gcd(k**3 + 3, (k + 1)**3 + 3) for k in range(1, 300000))
assert best == 61
hits = [k for k in range(1, 400) if gcd(k**3 + 3, (k + 1)**3 + 3) == 61]
assert hits[:3] == [56, 117, 178]
assert all(gcd(k**3 + 3, (k + 1)**3 + 3) in (1, 61) for k in range(1, 100000))  # only 1 or 61
choices = [27, 61, 82, 122, 244]
assert choices[1] == best  # correct_index = 1

# Solution 1 (shrink the pair)
assert sp.expand((n + 1)**3) == n**3 + 3*n**2 + 3*n + 1          # Pascal row 1 3 3 1
assert Q == 3*n**2 + 3*n + 1                                      # the +3s cancel
assert sp.expand(3*A) == 3*n**3 + 9
assert sp.expand(n*Q) == 3*n**3 + 3*n**2 + n
step = sp.expand(n*Q - 3*A)
assert step == 3*n**2 + n - 9
lin = sp.expand(Q - step)
assert lin == 2*n + 10 == sp.expand(2*(n + 5))
assert sp.expand(Q - 3*n*(n + 1)) == 1                            # Q = 3n(n+1) + 1: odd, remainder 1 mod 3
assert all(Q.subs(n, k) % 2 == 1 and Q.subs(n, k) % 3 == 1 for k in range(-50, 50))
assert sp.expand((n + 5)*(n**2 - 5*n + 25)) == n**3 + 125
assert sp.expand((n + 5)*(n**2 - 5*n + 25) - 122) == A          # n^3+3 = (n+5)(...) - 122
assert (-5)**3 + 3 == -122 and 122 == 2 * 61 and sp.isprime(61)
assert 56**3 + 3 == 175619 == 61 * 2879
assert 57**3 + 3 == 185196 == 61 * 3036
assert 56 + 5 == 61
# example in 'asked': n = 1 -> 4 and 11, gcd 1
assert (1**3 + 3, 2**3 + 3, gcd(4, 11)) == (4, 11, 1)
# hook list n^3 + 3 for n = 1..6
assert [k**3 + 3 for k in range(1, 7)] == [4, 11, 30, 67, 128, 219]
# rule example: 7 | 21, 7 | 14 -> 7 | 7 and 7 | 42
assert 21 - 14 == 7 and 2 * 21 == 42

# Solution 2 (rule out choices): every common divisor divides Q, which is odd and = 1 mod 3
for c in choices:
    out = c % 2 == 0 or c % 3 == 0
    assert out == (c != 61)

# Traps
# E 244: bank route 4Q = 3(2n+1)^2 + 1 with 2n+1 = -9
assert sp.expand(4*Q) == sp.expand(3*(2*n + 1)**2 + 1)
assert 3 * (-9)**2 + 1 == 244 == 4 * 61
assert (-9) == -10 + 1  # 2n = -10 -> 2n + 1 = -9
# as congruences mod d (d | 2n + 10): 2n = -10, 2n + 1 = -9 (mod d), so 4Q = 3*81 + 1 = 244 (mod d)
assert sp.expand(4*Q - 244) == sp.expand(3*(2*n - 8)*(2*n + 10))  # 4Q - 244 is a multiple of 2n + 10
for k in range(1, 2000):
    assert (4*(3*k*k + 3*k + 1) - 244) % (2*k + 10) == 0
# C 82: dropping the factor 3 in that route
assert 81 + 1 == 82 and 82 % 2 == 0
# D 122: Solution 1 before removing the 2
assert 122 % 2 == 0
# A 27 = 3^3
assert 27 == 3**3 and 27 % 3 == 0

# Variant: largest gcd(n^3 + 5, (n+1)^3 + 5) = 169, at n = 161
vb = max(gcd(k**3 + 5, (k + 1)**3 + 5) for k in range(1, 300000))
assert vb == 169
assert gcd(161**3 + 5, 162**3 + 5) == 169
A5 = n**3 + 5
assert sp.expand((n + 1)**3 + 5 - A5) == Q                       # same Q
assert sp.expand(Q - sp.expand(n*Q - 3*A5)) == 2*n + 16 == sp.expand(2*(n + 8))
assert (-8)**3 + 5 == -507 and 507 == 3 * 13 * 13
assert 161 + 8 == 169
print("all checks pass: answer 61 (B), variant 169")
