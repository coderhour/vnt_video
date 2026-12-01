"""Verify: for how many n in 1..2024 is sigma(n) (sum of divisors) odd?  Bank answer: 75 (index 3).
Also checks every number said in the narration, both solutions, the traps and the variant (n <= 500 -> 37).
Run: python3 verify.py
"""
import json
import math
import subprocess

N = 2024


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def sigma(n):
    return sum(divisors(n))


# --- brute force -----------------------------------------------------------
odd = [n for n in range(1, N + 1) if sigma(n) % 2 == 1]
assert len(odd) == 75, len(odd)

# bank answer
try:
    out = subprocess.run(
        ["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
         "amc_practice_amc10_number_theory_template:c2-029"],
        capture_output=True, text=True, cwd="/home/brad/code/vnt_video", check=True).stdout
    q = json.loads(out)
    assert q["choices"][q["correct_index"]] == "\\(75\\)", q["choices"][q["correct_index"]]
    assert q["choices"] == ["\\(44\\)", "\\(62\\)", "\\(74\\)", "\\(75\\)", "\\(76\\)"]
except FileNotFoundError:
    pass

# --- hook: 18 vs 20 ----------------------------------------------------------
assert divisors(18) == [1, 2, 3, 6, 9, 18] and sigma(18) == 39
assert divisors(20) == [1, 2, 4, 5, 10, 20] and sigma(20) == 42
assert 2024 - 75 == 1949  # even sums win by a mile

# --- warm-up list 1..20 (Solution 1 opener) --------------------------------
assert [n for n in range(1, 21) if sigma(n) % 2] == [1, 2, 4, 8, 9, 16, 18]


def odd_part(n):
    while n % 2 == 0:
        n //= 2
    return n


def is_sq(m):
    r = math.isqrt(m)
    return r * r == m


# --- Solution 1: parity of sigma = parity of the number of ODD divisors ------
for n in range(1, N + 1):
    ds = divisors(n)
    odd_ds = [d for d in ds if d % 2]
    m = odd_part(n)
    # even divisors never change parity; the odd divisors are exactly the divisors of the odd part
    assert sigma(n) % 2 == len(odd_ds) % 2
    assert odd_ds == divisors(m)
    # divisors of m pair up d <-> m/d; a lonely middle one exists iff m is a square
    assert (len(divisors(m)) % 2 == 1) == is_sq(m)
    assert (sigma(n) % 2 == 1) == is_sq(m)

# example on screen: n = 36, odd part 9, odd divisors 1,3,9 (3 pairs with itself)
assert odd_part(36) == 9 and [d for d in divisors(36) if d % 2] == [1, 3, 9] and sigma(36) == 91
# example: n = 12, odd part 3, odd divisors 1,3 -> pair -> even
assert odd_part(12) == 3 and [d for d in divisors(12) if d % 2] == [1, 3] and sigma(12) == 28
# example: n = 72 = 8 x 9 = 2 x 36 -> twice a square
assert odd_part(72) == 9 and 72 == 2 * 6 ** 2 and sigma(72) % 2 == 1
# example: n = 50 = 2 x 25 -> twice a square
assert odd_part(50) == 25 and sigma(50) == 93

# odd part square  <=>  n is a square or twice a square
for n in range(1, N + 1):
    k = 0
    m = n
    while m % 2 == 0:
        m //= 2
        k += 1
    shape = is_sq(n) or (n % 2 == 0 and is_sq(n // 2))
    assert is_sq(m) == shape, n
# 2^even * odd square is a square; 2^odd * odd square is 2 * square
assert 16 * 9 == 12 ** 2 and 8 * 9 == 2 * 6 ** 2

# --- Solution 2: prime-power factors -----------------------------------------
# sigma(2^k) = 1 + 2 + ... + 2^k : one odd term, rest even -> always odd
for k in range(0, 12):
    assert sum(2 ** i for i in range(k + 1)) % 2 == 1
# odd p: k+1 odd terms -> odd iff k even
for p in [3, 5, 7, 11, 13]:
    for k in range(0, 8):
        s = sum(p ** i for i in range(k + 1))
        assert (s % 2 == 1) == (k % 2 == 0)
assert 1 + 3 == 4 and 1 + 3 + 9 == 13 and 1 + 3 + 9 + 27 == 40 and 1 + 5 == 6 and 1 + 5 + 25 == 31
# multiplicativity on the example 360 = 8 * 9 * 5  (sigma = 15 * 13 * 6)
assert sigma(360) == 15 * 13 * 6 == 1170
assert sigma(72) == 15 * 13 == 195


# --- counting ---------------------------------------------------------------
squares = [k * k for k in range(1, 100) if k * k <= N]
twice = [2 * k * k for k in range(1, 100) if 2 * k * k <= N]
assert len(squares) == 44 and 44 ** 2 == 1936 and 45 ** 2 == 2025
assert len(twice) == 31 and 31 ** 2 == 961 and 32 ** 2 == 1024 and 2 * 961 == 1922 and 2 * 1024 == 2048
assert 2024 // 2 == 1012
assert not set(squares) & set(twice)
assert sorted(squares + twice) == odd
assert 44 + 31 == 75

# --- traps -------------------------------------------------------------------
assert len(squares) == 44                     # A: squares only
assert 31 + 31 == 62                          # B: cutoff 31 for both lists (squares up to 961 only)
assert len([s for s in squares if s <= 1012]) == 31   # ... = squares up to 1012
assert len(odd) - 1 == 74 and sigma(1) == 1   # C: forgetting n = 1
assert 44 + 32 == 76 and 2 * 32 ** 2 == 2048 > 2024   # E: counting 2048

# --- variant: n <= 500 ----------------------------------------------------------
V = 500
v_odd = [n for n in range(1, V + 1) if sigma(n) % 2 == 1]
v_sq = [k * k for k in range(1, 50) if k * k <= V]
v_tw = [2 * k * k for k in range(1, 50) if 2 * k * k <= V]
assert len(v_sq) == 22 and 22 ** 2 == 484 and 23 ** 2 == 529
assert len(v_tw) == 15 and 15 ** 2 == 225 and 16 ** 2 == 256 and 2 * 225 == 450 and 2 * 256 == 512 and V // 2 == 250
assert len(v_odd) == 37 == 22 + 15

print("all checks pass: answer 75 (choice D); variant n <= 500 -> 37")
