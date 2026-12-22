"""Checks for 2026-12-22-third-plus-fifth-divisor
(amc_practice_amc10_number_theory_template:c3-024).
n has exactly 6 divisors d1<...<d6 and d3 + d5 = 42. Sum of all n?"""


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def is_prime(k):
    return k > 1 and all(k % i for i in range(2, int(k ** 0.5) + 1))


def brute(target):
    # d5 < target and d2 >= 2, and n = d2 * d5 <= target * target, so this bound is safe
    out = []
    for n in range(1, target * target + 1):
        d = divisors(n)
        if len(d) == 6 and d[2] + d[4] == target:
            out.append(n)
    return out


# --- main question -------------------------------------------------------
sols = brute(42)
assert sols == [76, 99, 175], sols
assert sum(sols) == 350
choices = [175, 251, 274, 350, 857]
assert choices.index(350) == 3  # correct_index 3 = choice D

# hook: 12 and 20 are both 4 x prime, but the third divisor differs in kind
assert divisors(12) == [1, 2, 3, 4, 6, 12] and divisors(20) == [1, 2, 4, 5, 10, 20]
assert divisors(12)[2] == 3 and divisors(20)[2] == 4

# shapes: divisor count (a+1)(b+1)... = 6 -> p^5 or p^2 q
for p in [2, 3, 5]:
    assert len(divisors(p ** 5)) == 6
# p^5: p^2 + p^4 ; 2 -> 20, 3 -> 90, skips 42
assert 2 ** 2 + 2 ** 4 == 20 and 3 ** 2 + 3 ** 4 == 90


def order(p, q):
    return sorted([1, p, q, p * p, p * q, p * p * q])


# the three spots of q and the order read off the grid
assert order(5, 2) == [1, 2, 5, 10, 25, 50]       # spot 1: 1,q,p,pq,p^2,n
assert order(5, 7) == [1, 5, 7, 25, 35, 175]      # spot 2: 1,p,q,p^2,pq,n
assert order(2, 19) == [1, 2, 4, 19, 38, 76]      # spot 3: 1,p,p^2,q,pq,n
assert order(3, 11) == [1, 3, 9, 11, 33, 99]

# spot 1: p + p^2 = 42 -> p = 6 (not prime); 5 -> 30, 7 -> 56
assert 5 + 25 == 30 and 7 + 49 == 56 and 6 + 36 == 42 and not is_prime(6)
# spot 2: q(p+1) = 42 with q > p  => p(p+1) < 42 => p in {2,3,5}
assert [p for p in range(2, 42) if is_prime(p) and p * (p + 1) < 42] == [2, 3, 5]
assert 42 / 3 == 14 and not is_prime(14)          # p = 2
assert 42 % 4 != 0                                # p = 3
assert 42 // 6 == 7 and 5 < 7 < 25                # p = 5 -> n = 175
assert 25 * 7 == 175
# spot 3: p(p+q) = 42 with q > p^2  => p^2 < 42 => p in {2,3,5}
assert [p for p in range(2, 42) if is_prime(p) and p * p < 42] == [2, 3, 5]
assert 42 // 2 - 2 == 19 and 19 > 4 and 4 * 19 == 76
assert 42 // 3 - 3 == 11 and 11 > 9 and 9 * 11 == 99
assert 42 % 5 != 0

# solution 2: factor pairs of 42
pairs = [(a, 42 // a) for a in range(1, 7) if 42 % a == 0]
assert pairs == [(1, 42), (2, 21), (3, 14), (6, 7)]
# every (prime p, prime q) with q(p+1)=42, ignoring the order rule
spot2_any = [(p, q) for p in range(2, 42) for q in range(2, 42)
             if is_prime(p) and is_prime(q) and p != q and q * (p + 1) == 42]
assert spot2_any == [(5, 7), (13, 3)]
assert not (13 < 3 < 169)                         # (13,3) breaks spot 2's order
spot3_any = [(p, q) for p in range(2, 42) for q in range(2, 42)
             if is_prime(p) and is_prime(q) and p != q and p * (p + q) == 42]
assert spot3_any == [(2, 19), (3, 11)]

# traps
assert 76 + 99 == 175                 # A: spot 3 only
assert 76 + 175 == 251                # B: missed 99
assert 99 + 175 == 274                # C: missed 76
assert 13 ** 2 * 3 == 507 and 350 + 507 == 857   # E: fake n = 13^2 * 3
assert divisors(507)[2] + divisors(507)[4] != 42  # 507: 1,3,13,39,169,507 -> 13+169
assert divisors(507) == [1, 3, 13, 39, 169, 507]

# --- variant: d3 + d5 = 30 -----------------------------------------------
v = brute(30)
assert v == [50, 52, 75], v
assert sum(v) == 177
assert 4 + 16 == 20 and 9 + 81 == 90              # p^5 skips 30
assert 5 + 25 == 30                               # spot 1: p = 5, any prime q < 5
assert [q for q in (2, 3) if q < 5] == [2, 3] and 25 * 2 == 50 and 25 * 3 == 75
assert [p for p in range(2, 30) if is_prime(p) and p * (p + 1) < 30] == [2, 3]
assert 30 // 3 == 10 and not is_prime(10) and 30 % 4 != 0   # spot 2 fails
assert [p for p in range(2, 30) if is_prime(p) and p * p < 30] == [2, 3, 5]
assert 30 // 2 - 2 == 13 and 13 > 4 and 4 * 13 == 52       # spot 3, p = 2
assert 30 // 3 - 3 == 7 and not (7 > 9)                     # p = 3: q=7 is before 9, wrong spot
assert divisors(63)[2] + divisors(63)[4] != 30              # 63 = 9*7 really fails
assert 30 // 5 - 5 == 1                                     # p = 5: q = 1, not prime
assert 50 + 52 + 75 == 177

print("all checks pass: answer 350 (D); variant 177")
