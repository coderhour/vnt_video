"""verify.py for amc_practice_amc8_number_theory_template:c1-971 (no sympy needed)."""
def isprime(n):
    return n > 1 and all(n % d for d in range(2, int(n**0.5) + 1))
P = [p for p in range(2, 100) if isprime(p)]
assert len(P) == 25                                   # "the twenty-five primes below one hundred"

# --- main question: brute force over all prime pairs
ways = [(q, r, q*q + r) for q in P for r in P if q*q + r < 100 and isprime(q*q + r)]
results = sorted({w[2] for w in ways})
choices = [5, 6, 7, 8, 9]; correct_index = 3
assert results == [7, 11, 17, 23, 41, 47, 71, 83]
assert len(results) == choices[correct_index] == 8   # D, eight

# parity: both odd -> even and >= 9+3 = 12; both two -> 6
assert 3*3 + 3 == 12 and all((q*q + r) % 2 == 0 for q in P[1:] for r in P[1:])
assert 2*2 + 2 == 6 and not isprime(6)

# case q = 2: r odd prime, 4 + r < 100
odd_r = [r for r in P if r > 2 and r + 4 < 100]
hits = [r for r in odd_r if isprime(r + 4)]
assert hits == [3, 7, 13, 19, 37, 43, 67, 79]
assert [r + 4 for r in hits] == [7, 11, 17, 23, 41, 47, 71, 83]
misses = [r + 4 for r in odd_r if not isprime(r + 4)]
assert misses == [9, 15, 21, 27, 33, 35, 45, 51, 57, 63, 65, 75, 77, 87, 93]
assert all(m % 3 == 0 or m % 5 == 0 or m % 7 == 0 for m in misses)
assert 5 + 4 == 9 and 11 + 4 == 15 and 31 + 4 == 35      # examples spoken: nine, fifteen, thirty-five
assert max(odd_r) == 89 and 89 + 4 == 93

# case r = 2: q odd, q^2 + 2 < 100
c2 = [(q, q*q + 2) for q in P if q > 2 and q*q + 2 < 100]
assert c2 == [(3, 11), (5, 27), (7, 51)]
assert isprime(11) and 27 % 3 == 0 and 51 % 3 == 0 and 11*11 > 100
assert 7 + 4 == 11                                    # "seven plus four made it too"
assert {w[2] for w in ways if w[1] == 2} <= set(results[:])  # case two adds nothing new

# solution 2: subtract four / subtract two
assert [p for p in P if p > 4 and isprime(p - 4)] == results
sq = [q*q for q in P if q*q < 100]                    # 4, 9, 25, 49
assert [p for p in P if (p - 2) in sq] == [11]
assert [p for p in P if (p - 2) in [9, 25, 49]] == [11]

# traps
assert sum(1 for w in ways) == 9                      # counting ways: 11 twice -> nine (choice E)
assert [(q, r) for q, r, v in ways if v == 11] == [(2, 7), (3, 2)]
assert len(results) - 1 == 7                           # miss one pair (79 + 4) -> seven (choice C)
assert len([r for r in hits if r <= 40]) == 5         # stop trying r at forty -> five (A)
assert len([r for r in hits if r <= 50]) == 6         # stop trying r at fifty -> six (B)

# --- variant: q^3 + r < 100
vw = [(q, r, q**3 + r) for q in P for r in P if q**3 + r < 100 and isprime(q**3 + r)]
vres = sorted({w[2] for w in vw})
assert len(vres) == 10
assert 27 + 3 == 30 and 8 + 2 == 10
vh = [r for r in P if r > 2 and r + 8 < 100 and isprime(r + 8)]
assert vh == [3, 5, 11, 23, 29, 53, 59, 71, 89]
assert [r + 8 for r in vh] == [11, 13, 19, 31, 37, 61, 67, 79, 97]
assert 27 + 2 == 29 and isprime(29) and 29 not in [r + 8 for r in vh] and 125 > 100
assert len(vh) + 1 == 10
assert not isprime(2**3 + 2)                          # "two cubed plus two isn't prime"
assert len(odd_r) == 23 and 27 == 3*9 and 51 == 3*17   # brief: 23-prime queue, 3 x 9, 3 x 17
print("all checks pass: answer 8 (D), variant 10")
