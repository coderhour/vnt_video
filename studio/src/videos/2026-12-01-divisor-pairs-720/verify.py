"""Verification for 2026-12-01-divisor-pairs-720 (amc_practice_amc10_number_theory_template:c4-133)."""
from fractions import Fraction
from itertools import combinations


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def tau(n):
    return len(divisors(n))


def brute(n):
    ds = divisors(n)
    pairs = list(combinations(ds, 2))
    good = sum(1 for a, b in pairs if b % a == 0 or a % b == 0)
    return len(ds), good, len(pairs), Fraction(good, len(pairs))


# --- main question: 720 ---
N = 720
assert N == 2**4 * 3**2 * 5
nd, good, total, p = brute(N)
assert nd == 30
assert total == 435 == 30 * 29 // 2
assert good == 240
assert p == Fraction(16, 29)
choices = [Fraction(1, 2), Fraction(8, 15), Fraction(16, 29), Fraction(18, 29), Fraction(2, 3)]
assert choices.index(p) == 2  # bank correct_index

# Solution 1: the 5 x 6 table, each divisor counts its own divisors (its partners below it)
odd = divisors(45)
assert odd == [1, 3, 5, 9, 15, 45]
odd_taus = [tau(o) for o in odd]
assert odd_taus == [1, 2, 2, 3, 4, 6] and sum(odd_taus) == 18
row_factor = [1, 2, 3, 4, 5]  # tau(2^a) for a = 0..4
table = {(a, o): tau(2**a * o) for a in range(5) for o in odd}
for (a, o), t in table.items():
    assert t == (a + 1) * tau(o)  # cell = row factor x column factor
assert sum(table.values()) == 270 == 15 * 18
assert sum(tau(d) for d in divisors(N)) == 270
# each divisor m has tau(m) - 1 partners below it (smaller divisors of m, all of them divide 720)
assert sum(tau(m) - 1 for m in divisors(N)) == 240
# a few cells used on screen
assert tau(12) == 6 and tau(1) == 1 and tau(720) == 30 and tau(45) == 6 and tau(16) == 5

# Solution 2: prime by prime exponent pairs (a <= a'), including equal pairs
def up_pairs(e):
    return sum(1 for a in range(e + 1) for b in range(e + 1) if a <= b)

assert up_pairs(4) == 15 and up_pairs(2) == 6 and up_pairs(1) == 3
assert up_pairs(4) == 5 + 4 + 3 + 2 + 1
ordered_weak = sum(1 for a in divisors(N) for b in divisors(N) if b % a == 0)
assert ordered_weak == 15 * 6 * 3 == 270
assert ordered_weak - 30 == 240

# Traps
assert Fraction(270, 435) == Fraction(18, 29)      # D: forgot to remove the 30 "same number" pairs
assert Fraction(240, 30 * 30 // 2) == Fraction(8, 15)  # B: total 30x30/2 = 450 instead of 435
assert Fraction(270, 435 - 30) == Fraction(2, 3)   # E: subtracted the 30 from the bottom instead of the top
assert Fraction(1, 2) < p                          # A: coin-flip guess; true value is a bit more than 1/2
assert 0.55 < float(p) < 0.56                      # "about fifty-five percent"
# 'yes' (one divides the other) beats 'no': 240 vs 195
assert total - good == 195 and good > total - good

# --- variant: 72 ---
V = 72
assert V == 2**3 * 3**2
vnd, vgood, vtotal, vp = brute(V)
assert vnd == 12 and vtotal == 66
assert up_pairs(3) == 10 and up_pairs(2) == 6
assert 10 * 6 == 60 and 60 - 12 == vgood == 48
assert vp == Fraction(8, 11)

print("all checks pass: 720 ->", p, "; variant 72 ->", vp)
