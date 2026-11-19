"""Verify every number in the Sum-of-divisors formula video (run: python3 verify.py)."""
from itertools import combinations


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def sigma(n):
    return sum(divisors(n))


def factor(n):
    f, p = {}, 2
    while n > 1:
        while n % p == 0:
            f[p] = f.get(p, 0) + 1
            n //= p
        p += 1
    return f


def is_prime(n):
    return n > 1 and all(n % k for k in range(2, int(n ** 0.5) + 1))


def bracket(p, a):
    return sum(p ** i for i in range(a + 1))


def formula(n):
    out = 1
    for p, a in factor(n).items():
        out *= bracket(p, a)
    return out


# --- The formula holds for every n up to 5000 ---
for n in range(1, 5001):
    assert sigma(n) == formula(n), n

# --- Hook (own): 28's divisors add up to 56 = 2 x 28 ---
assert divisors(28) == [1, 2, 4, 7, 14, 28] and sigma(28) == 56 == 2 * 28

# --- Check: 28 = 4 x 7 = 2^2 x 7 -> (1 + 2 + 4)(1 + 7) = 7 x 8 = 56 ---
assert 28 == 4 * 7 == 2 ** 2 * 7
assert 1 + 2 + 4 == 7 and 1 + 7 == 8 and 7 * 8 == 56

# --- Proof (own): the 3x3 grid of 36; rows = 2^0..2^2 (down), columns = 3^0..3^2 (across) ---
assert 36 == 2 ** 2 * 3 ** 2
grid = [[2 ** i * 3 ** j for j in range(3)] for i in range(3)]
assert grid == [[1, 3, 9], [2, 6, 18], [4, 12, 36]]
cells = [c for row in grid for c in row]
assert sorted(cells) == divisors(36) and len(set(cells)) == 9       # every divisor exactly once
assert [sum(r) for r in grid] == [13, 26, 52] == [1 * 13, 2 * 13, 4 * 13]
assert 1 + 3 + 9 == 13 and 1 + 2 + 4 == 7 and 7 * 13 == 91 == sigma(36) == sum(cells)
# expanding (1+2+4)(1+3+9) gives exactly the 9 cells
assert sorted(r * c for r in (1, 2, 4) for c in (1, 3, 9)) == divisors(36)

# --- Example 1 (bank amc_practice_amc10_number_theory_template:c1-097, d1, answer 78; shown without choices) ---
assert 45 == 9 * 5 == 3 ** 2 * 5
assert 1 + 3 + 9 == 13 and 1 + 5 == 6 and 13 * 6 == 78 == sigma(45)
assert divisors(45) == [1, 3, 5, 9, 15, 45] and sum([1, 3, 5, 9, 15, 45]) == 78

# --- Example 2 (bank amc_practice_amc10_number_theory_template:c1-119, d3, answer C = 16) ---
# choices 8, 15, 16, 31, 32 (index 2). sigma(n) = 31 * (sum of odd divisors) <=> exactly 2^4 divides n.
def odd_sum(n):
    return sum(d for d in divisors(n) if d % 2)

hits = [n for n in range(1, 3001) if sigma(n) == 31 * odd_sum(n)]
assert hits and all(n % 16 == 0 and n % 32 != 0 for n in hits)
assert all(sigma(n) == 31 * odd_sum(n) for n in range(16, 3001, 32))   # every 16 x odd works
assert 1 + 2 == 3 and 3 + 4 == 7 and 7 + 8 == 15 and 15 + 16 == 31 and 2 ** 4 == 16
# grid: top row (no 2s) = the odd divisors; each row = top row x a power of 2
for n in (48, 80, 16 * 45):
    k, m = factor(n).get(2, 0), n
    while m % 2 == 0:
        m //= 2
    assert odd_sum(n) == sigma(m) and sigma(n) == bracket(2, k) * sigma(m)
# check example: n = 48 = 16 x 3 -> sigma 124, odd divisors 1 + 3 = 4, 124 = 31 x 4
assert 48 == 16 * 3 and sigma(48) == 124 and odd_sum(48) == 1 + 3 == 4 and 124 == 31 * 4
# wrong choices: 31 = the bracket (not a power of 2); 32 = 2^5 -> bracket 63; 8 = 2^3 -> bracket 15; 15 = that bracket
assert bracket(2, 5) == 63 and bracket(2, 3) == 1 + 2 + 4 + 8 == 15
assert 31 & 30 != 0 and 15 & 14 != 0                                 # 31 and 15 are not powers of 2

# --- Example 3 (bank amc_practice_amc10_number_theory_template:c1-136, d5, answer C = 5) ---
# choices 3, 4, 5, 6, 7 (index 2). Which n have sigma(n) = 72?  (sigma(n) > n for n > 1, so n < 72)
sols = [n for n in range(1, 200) if sigma(n) == 72]
assert sols == [30, 46, 51, 55, 71]
# brackets with exponent >= 2 that are <= 72: 7, 15, 31, 63 (p = 2), 13, 40 (p = 3), 31 (p = 5), 57 (p = 7); none divides 72
big = sorted({bracket(p, a) for p in (2, 3, 5, 7) for a in range(2, 7) if bracket(p, a) <= 72})
assert big == [7, 13, 15, 31, 40, 57, 63] and all(72 % b for b in big)
assert bracket(11, 2) > 72
# brackets 1 + p dividing 72: 3, 4, 6, 8, 12, 18, 24, 72 (p = 2, 3, 5, 7, 11, 17, 23, 71); 2, 9, 36 fail (1, 8, 35 not prime)
good = [d for d in divisors(72) if is_prime(d - 1)]
assert good == [3, 4, 6, 8, 12, 18, 24, 72]
assert [d for d in divisors(72) if d > 1 and not is_prime(d - 1)] == [2, 9, 36]
# all ways to write 72 as a product of distinct-prime brackets (1 + p), order ignored
ways = []
for r in range(1, 4):
    for combo in combinations(good, r):
        prod = 1
        for b in combo:
            prod *= b
        if prod == 72:
            ways.append(combo)
assert ways == [(72,), (3, 24), (4, 18), (6, 12), (3, 4, 6)]
assert 3 * 4 * 6 * 8 > 72                                            # no room for four brackets
assert [71, 2 * 23, 3 * 17, 5 * 11, 2 * 3 * 5] == [71, 46, 51, 55, 30]
# wrong choices: 4 = forgetting 71; 3 = only the two-bracket splits; 6, 7 = also counting 3 x 3 x 8
# (prime 2 used twice -> 2 x 2 x 7 = 28) and/or 8 x 9 (9 = 8 + 1, 8 not prime -> 7 x 8 = 56), which fail:
assert 3 * 3 * 8 == 72 and 8 * 9 == 72 and sigma(28) == 56 != 72 and sigma(56) == 120 != 72
assert len(sols) - 1 == 4 and len([w for w in ways if len(w) == 2]) == 3 and len(sols) + 1 == 6 and len(sols) + 2 == 7

# --- Traps ---
assert 7 + 13 == 20 != 91                                            # adding the brackets
assert (2 + 4) * (3 + 9) == 6 * 12 == 72 == 6 + 18 + 12 + 36         # no 1s: only the bottom-right 2x2 block
assert 1 + 6 + 36 == 43 != sigma(36)                                 # non-prime base 6
assert 36 == 6 ** 2 and 7 * 13 == 91
assert 91 - 36 == 55 == sum(d for d in divisors(36) if d < 36)       # divisors less than n

# --- Pro tips ---
assert 1 + 2 + 4 + 8 + 16 == 31 == 32 - 1
assert 1 + 3 + 9 == (27 - 1) // 2 == 13
for p in (2, 3, 5, 7):
    for a in range(6):
        assert bracket(p, a) * (p - 1) == p ** (a + 1) - 1
assert 496 == 16 * 31 and is_prime(31) and 1 + 31 == 32
assert sigma(496) == 31 * 32 == 992 == 2 * 496

print("all checks pass")
