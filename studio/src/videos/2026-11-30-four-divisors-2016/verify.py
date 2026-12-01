"""Verify: how many n have exactly 4 positive divisors adding up to 2016?  Bank answer: 5 (index 2).
Also checks every number said in the narration, both solutions, the traps and the variant (target 1464 -> 2).
Run: python3 verify.py
"""
import json
import math
import subprocess

T = 2016


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def is_prime(n):
    return n > 1 and all(n % d for d in range(2, math.isqrt(n) + 1))


def four_div_with_sum(target):
    # n < sigma(n) for n > 1, so n < target covers everything
    return [n for n in range(2, target) if len(divisors(n)) == 4 and sum(divisors(n)) == target]


# --- brute force -----------------------------------------------------------
sols = four_div_with_sum(T)
assert sols == [1509, 1757, 1837, 1909, 1927], sols
assert len(sols) == 5

# bank answer
out = subprocess.run(
    ["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
     "amc_practice_amc10_mixed_template:c4-097"],
    capture_output=True, text=True, cwd="/home/brad/code/vnt_video", check=True).stdout
q = json.loads(out[out.index("{"):])
assert q["choices"] == ["\\(3\\)", "\\(4\\)", "\\(5\\)", "\\(6\\)", "\\(10\\)"]
assert q["correct_index"] == 2

# --- shapes of 4-divisor numbers -------------------------------------------
for n in range(2, 5000):
    c = len(divisors(n))
    ps = [p for p in range(2, n + 1) if n % p == 0 and is_prime(p)]
    is_pq = len(ps) == 2 and ps[0] * ps[1] == n
    is_cube = len(ps) == 1 and ps[0] ** 3 == n
    assert (c == 4) == (is_pq or is_cube), n
assert divisors(15) == [1, 3, 5, 15] and (1 + 3) * (1 + 5) == 24 == sum(divisors(15))
assert divisors(8) == [1, 2, 4, 8]
assert len(divisors(12)) == 6 and len(divisors(9)) == 3
# divisor sum of pq is (1+p)(1+q): rectangle pieces 1, p, q, pq
for p in range(2, 60):
    for qq in range(p + 1, 60):
        if is_prime(p) and is_prime(qq):
            assert sum(divisors(p * qq)) == (1 + p) * (1 + qq) == 1 + p + qq + p * qq

# --- cube case: 11^3 -> 1464, 13^3 -> 2380, 2016 in the gap ------------------
cube_sum = lambda p: 1 + p + p * p + p ** 3
assert cube_sum(11) == 1464 and cube_sum(13) == 2380 and 11 ** 3 == 1331 and 13 ** 3 == 2197
assert all(cube_sum(p) != T for p in range(2, 20) if is_prime(p))
assert cube_sum(7) < cube_sum(11) < T < cube_sum(13)

# --- Solution 1: factor pairs ------------------------------------------------
assert 2 ** 5 * 3 ** 2 * 7 == T
assert 44 ** 2 == 1936 < T < 45 ** 2 == 2025
# p = 2
assert T % 3 == 0 and T // 3 == 672 and 672 - 1 == 671 == 11 * 61
# odd-factor pairs need 1+p odd -> p even -> p = 2 -> factor 3; only 3 x 672 has factor 3 among odd ones
odd_divs = [d for d in divisors(T) if d % 2]
assert odd_divs == [1, 3, 7, 9, 21, 63]
# even x even pairs, smaller factor first (a <= 44)
even_pairs = [(a, T // a) for a in divisors(T) if a * a < T and a % 2 == 0 and (T // a) % 2 == 0]
assert even_pairs == [(2, 1008), (4, 504), (6, 336), (8, 252), (12, 168), (14, 144), (16, 126),
                      (18, 112), (24, 84), (28, 72), (36, 56), (42, 48)], even_pairs
assert len(even_pairs) == 12
crossed_small = [a for a, b in even_pairs if not is_prime(a - 1)]
assert crossed_small == [2, 16, 28, 36]          # 1, 15, 27, 35 not prime
left = [(a, b) for a, b in even_pairs if is_prime(a - 1)]
assert len(left) == 8
bad_big = [b - 1 for a, b in left if not is_prime(b - 1)]
assert bad_big == [335, 143, 111]
assert 143 == 11 * 13 and 111 == 3 * 37 and 335 % 5 == 0
good = [(a - 1, b - 1) for a, b in left if is_prime(b - 1)]
assert good == [(3, 503), (7, 251), (11, 167), (23, 83), (41, 47)]
assert sorted(p * qq for p, qq in good) == sols
# 503 prime: no prime up to 22 divides it; 23^2 > 503
assert 22 ** 2 == 484 < 503 < 529 == 23 ** 2
assert all(503 % p for p in [2, 3, 5, 7, 11, 13, 17, 19])
assert all(is_prime(x) for x in [503, 251, 167, 83, 47, 41])

# --- Solution 2: prime ladder (smaller prime p <= 43) -------------------------
small_primes = [p for p in range(3, 44) if is_prime(p)]
assert small_primes == [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43]
fails = [p for p in small_primes if T % (p + 1)]
assert fails == [19, 29, 37, 43]                 # 20, 30, 38, 44 don't divide 2016
passes = [p for p in small_primes if T % (p + 1) == 0]
assert passes == [3, 5, 7, 11, 13, 17, 23, 31, 41] and len(passes) == 9
partners = [T // (p + 1) - 1 for p in passes]
assert partners == [503, 335, 251, 167, 143, 111, 83, 62, 47]
assert [x for x in partners if not is_prime(x)] == [335, 143, 111, 62]
assert 62 % 2 == 0 and (1 + 1 + 1) % 3 == 0     # 111's digits add to 3
assert sum(is_prime(x) for x in partners) == 5
# 2 is the only even prime; p = 2 handled (671 not prime)

# --- traps ---------------------------------------------------------------------
ordered = [(p, qq) for p in range(2, T) for qq in range(2, T)
           if p != qq and is_prime(p) and is_prime(qq) and (1 + p) * (1 + qq) == T]
assert len(ordered) == 10                        # choice E: double count
assert 5 + 1 == 6                                # choice D: 143 slips through
assert 42 * 48 == T and is_prime(41) and is_prime(47) and 42 < 44.9 < 48   # choice B: stop too early
assert 5 - 2 == 3                                # choice A: drop 503 and 251

# --- variant: four divisors adding to 1464 -> 2 ----------------------------------
V = 1464
vs = four_div_with_sum(V)
assert vs == [974, 1331], vs
assert 974 == 2 * 487 and is_prime(487) and V // 3 == 488
assert 22 ** 2 < 487 < 23 ** 2 and all(487 % p for p in [2, 3, 5, 7, 11, 13, 17, 19])
assert V == 2 ** 3 * 3 * 61
v_even = [(a, V // a) for a in divisors(V) if a * a < V and a % 2 == 0 and (V // a) % 2 == 0]
assert v_even == [(2, 732), (4, 366), (6, 244), (12, 122)]
assert [b - 1 for a, b in v_even] == [731, 365, 243, 121]
assert 365 == 5 * 73 and 243 == 3 ** 5 and 121 == 11 ** 2   # and 2-1 = 1 isn't prime
assert len(vs) == 2

print("all checks pass: answer 5 (choice C); variant 1464 -> 2 (974 and 1331)")
