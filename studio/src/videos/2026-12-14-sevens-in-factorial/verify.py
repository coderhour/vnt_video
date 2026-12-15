"""verify.py for 2026-12-14-sevens-in-factorial (amc_practice_amc8_number_theory_template:c1-653).
For how many positive integers n is n! divisible by 7^3 but not by 7^4?  Choices 6, 7, 8, 21, 27; correct_index 1 (= 7).
Variant: n! divisible by 5^4 but not 5^5 -> 5."""
from math import factorial


def v(p, m):
    """exponent of prime p in m (m >= 1)"""
    k = 0
    while m % p == 0:
        m //= p
        k += 1
    return k


def vfact(p, n):  # brute force: exponent of p in n!
    return v(p, factorial(n)) if n > 0 else 0


def legendre(p, n):
    s, q = 0, p
    while q <= n:
        s += n // q
        q *= p
    return s


CHOICES = [6, 7, 8, 21, 27]
CORRECT_INDEX = 1

# --- main question, brute force over n = 1..400 (count only grows, checked below) ---
good = [n for n in range(1, 401) if factorial(n) % 7**3 == 0 and factorial(n) % 7**4 != 0]
assert good == list(range(21, 28)), good
assert len(good) == CHOICES[CORRECT_INDEX] == 7
# monotone: the count of sevens never drops
assert all(vfact(7, n + 1) >= vfact(7, n) for n in range(1, 400))
assert all(vfact(7, n) == legendre(7, n) for n in range(1, 400))

# narration numbers (sol1)
assert all(vfact(7, n) == 0 for n in range(1, 7))            # one through six: no seven
assert vfact(7, 7) == 1                                       # 7! first seven
assert all(v(7, m) == 0 for m in range(8, 14)) and vfact(7, 13) == 1   # eight to thirteen add none
assert 14 == 2 * 7 and vfact(7, 14) == 2                      # second seven
assert 21 == 3 * 7 and vfact(7, 21) == 3                      # three sevens
assert min(n for n in range(1, 100) if vfact(7, n) >= 3) == 21   # first divisible by 7^3
assert all(v(7, m) == 0 for m in range(22, 28)) and all(vfact(7, n) == 3 for n in range(22, 28))
assert 28 == 4 * 7 and vfact(7, 28) == 4                      # fourth seven
assert all(vfact(7, n) >= 4 for n in range(28, 400))
assert 7**3 == 343 and 7 * 7 * 7 == 343                       # never needed n up to 343
assert 27 - 21 == 6 and 27 - 21 + 1 == 7

# sol2: floor formula
assert 49 // 7 + 49 // 49 == 8 and vfact(7, 49) == 8           # at 49 already eight sevens
assert v(7, 49) == 2
assert [n for n in range(1, 49) if n // 7 == 3] == list(range(21, 28))
assert 100 // 7 == 14 and 100 // 49 == 2 and vfact(7, 100) == 16   # 100!: 14 + 2 = 16

# traps
assert 28 - 21 + 1 == 8 and vfact(7, 28) == 4                  # C: include 28
assert 26 - 21 + 1 == 6 and 27 - 21 == 6                       # A: stop at 26 / forget +1
assert min(good) == 21 and max(good) == 27                     # D, E

# variant: 5^4 but not 5^5
gv = [n for n in range(1, 401) if factorial(n) % 5**4 == 0 and factorial(n) % 5**5 != 0]
assert gv == list(range(20, 25)), gv
assert len(gv) == 5
assert [n for n in range(1, 21) if v(5, n)] == [5, 10, 15, 20] and vfact(5, 20) == 4
assert all(vfact(5, n) == 4 for n in range(21, 25))
assert v(5, 25) == 2 and vfact(5, 25) == 6                     # jumps straight to six
assert not any(vfact(5, n) == 5 for n in range(1, 400))        # no n! has exactly five fives
assert 24 - 20 + 1 == 5

print("main:", good, "->", len(good), "| variant:", gv, "->", len(gv))
print("all checks passed")
