"""verify.py for 2026-12-14-divisor-sums-1296 (amc_practice_amc8_number_theory_template:c1-237).
Brute force: for how many divisors d of 1296 is sigma(d) odd?  Every number the narration states is checked."""

def divs(n): return [k for k in range(1, n + 1) if n % k == 0]
def sigma(n): return sum(divs(n))
def v(n, p):
    e = 0
    while n % p == 0: n //= p; e += 1
    return e
def is_square(n): return int(round(n ** 0.5)) ** 2 == n

N = 1296
choices = [6, 9, 15, 16, 25]
correct_index = 2

D = divs(N)
odd = [d for d in D if sigma(d) % 2]
ans = len(odd)
assert ans == choices[correct_index] == 15, ans

# question / asked
assert sigma(4) == 1 + 2 + 4 == 7 and sigma(4) % 2 == 1
# sol1-grid
assert N == 6 ** 4 == 2 ** 4 * 3 ** 4
assert len(D) == 25 == 5 * 5
assert sorted(D) == sorted(2 ** a * 3 ** b for a in range(5) for b in range(5))
# sol1-odd: parity of a sum = parity of the number of odd terms (checked on every divisor)
for d in D:
    assert sigma(d) % 2 == len([k for k in divs(d) if k % 2]) % 2
    assert [k for k in divs(d) if k % 2] == [3 ** j for j in range(v(d, 3) + 1)]
assert [k for k in divs(36) if k % 2] == [1, 3, 9] and 36 == 2 ** 2 * 3 ** 2 and sigma(36) == 91
assert [k for k in divs(12) if k % 2] == [1, 3] and 12 == 2 ** 2 * 3 and sigma(12) == 28
for b, cnt in [(0, 1), (2, 3), (4, 5), (1, 2), (3, 4)]:
    assert b + 1 == cnt
# sol1-odd (as spoken): first column sums, then moving along a row
assert [sigma(3 ** b) for b in range(5)] == [1, 4, 13, 40, 121]
assert sigma(3) == 1 + 3 == 4 and sigma(9) == 1 + 3 + 9 == 13
assert [sigma(3 ** b) % 2 for b in range(5)] == [1, 0, 1, 0, 1]      # odd, even, odd, even, odd
assert 54 == 27 * 2 and all(k % 2 == 0 for k in divs(54) if k not in divs(27))
assert sigma(54) == 120 and sigma(54) % 2 == sigma(27) % 2 == 0
for d in D:   # every row matches its first cell
    assert sigma(d) % 2 == sigma(3 ** v(d, 3)) % 2
# sol2 (as spoken): divisors of 108 in a 3 x 4 grid
assert 108 == 2 ** 2 * 3 ** 3 and 108 in D
assert sorted(divs(108)) == sorted(2 ** a * 3 ** b for a in range(3) for b in range(4))
assert sigma(108) == (1 + 2 + 4) * (1 + 3 + 9 + 27) == 7 * 40 == 280
# traps L8
assert is_square(81) and sigma(81) % 2 == 1
# sol1-count: rows b = 0, 2, 4 kept, 5 columns each
assert sorted(odd) == sorted(2 ** a * 3 ** b for a in range(5) for b in (0, 2, 4))
assert 3 * 5 == 15
# sol2: bracket product
assert sigma(36) == (1 + 2 + 4) * (1 + 3 + 9) == 7 * 13 == 91
for d in D:
    a, b = v(d, 2), v(d, 3)
    s2 = sum(2 ** i for i in range(a + 1)); s3 = sum(3 ** i for i in range(b + 1))
    assert sigma(d) == s2 * s3 and s2 % 2 == 1 and (s3 % 2 == 1) == (b % 2 == 0)
assert 5 * 3 == 15
# traps
squares = [d for d in D if is_square(d)]
assert len(squares) == 9 == 3 * 3                       # power of two even as well (bank note)
assert sorted(squares) == sorted(2 ** a * 3 ** b for a in (0, 2, 4) for b in (0, 2, 4))
assert sigma(2) == 3 and not is_square(2)
twice_sq = [d for d in D if d % 2 == 0 and is_square(d // 2)]
odd_pow2 = [2 ** a * 3 ** b for a in (1, 3) for b in (0, 2, 4)]
assert sorted(twice_sq) == sorted(odd_pow2) and len(odd_pow2) == 6 == 2 * 3
assert 6 + 9 == 15 and set(odd) == set(squares) | set(twice_sq)
assert len(D) == 25 and sigma(3) == 4
assert 25 - 9 == 16
assert sigma(36) % 2 == 1 and is_square(36) and sigma(3) % 2 == 0 and not is_square(3)

# variant: divisors of 2000
M = 2000
assert M == 2 ** 4 * 5 ** 3
vans = len([d for d in divs(M) if sigma(d) % 2])
assert vans == 5 * 2 == 10, vans
assert sorted(d for d in divs(M) if sigma(d) % 2) == sorted(2 ** a * 5 ** c for a in range(5) for c in (0, 2))

print("answer", ans, "= choice C; variant", vans, "; all checks pass")
