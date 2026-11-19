"""Verify 2026-11-16-three-remainders (amc_practice_amc8_number_theory_template:c1-584).

Largest three-digit n with n % 4 == 3, n % 7 == 2, n % 9 == 5.  Choices: 275, 527, 755, 779, 1031; correct_index 3.
"""
CHOICES = [275, 527, 755, 779, 1031]
CORRECT_INDEX = 3


def fits(n):
    return n % 4 == 3 and n % 7 == 2 and n % 9 == 5


def digit_sum(n):
    return sum(map(int, str(n)))


# --- brute force ---
sols = [n for n in range(1, 2000) if fits(n)]
three = [n for n in sols if 100 <= n <= 999]
answer = max(three)
assert answer == 779 and CHOICES.index(answer) == CORRECT_INDEX, answer
print("answer:", answer, "choice", "ABCDE"[CORRECT_INDEX])

# --- question / asked ---
assert 11 == 8 + 3 and 11 % 4 == 3                      # "like eleven: eight plus three"

# --- Solution 1: list by nine, test seven and four, then step 252 ---
by9 = [5, 14, 23, 32]
assert all(n % 9 == 5 for n in by9) and by9[1] - by9[0] == 9
assert 5 % 7 == 5 and 14 == 2 * 7 and 14 % 7 == 0
assert 23 == 21 + 2 and 23 % 7 == 2
assert 23 == 20 + 3 and 23 % 4 == 3
assert sols[0] == 23                                     # smallest that fits every rule
assert 4 * 7 == 28 and 28 * 9 == 252
from math import gcd, lcm
assert gcd(4, 7) == gcd(4, 9) == gcd(7, 9) == 1 and lcm(4, 7, 9) == 252
assert all(b - a == 252 for a, b in zip(sols, sols[1:]))  # gap is always 252, none skipped
chain = [23 + 252 * k for k in range(5)]
assert chain == [23, 275, 527, 779, 1031] == sols[:5]
assert 777 == 7 * 111 and 779 == 777 + 2                # the seven check
assert 779 == 4 * 194 + 3 and 779 == 9 * 86 + 5
print("solution 1 chain:", chain)

# --- Solution 2: n + 5 is a multiple of 28, step down from the top, remainders by nine via digit sums ---
assert (3 + 5) % 4 == 0 and (2 + 5) % 7 == 0
assert all((n + 5) % 28 == 0 for n in sols)
assert all(((n + 5) % 28 == 0) == (n % 4 == 3 and n % 7 == 2) for n in range(1, 2000))
assert 999 + 5 == 1004 and 28 * 36 == 1008 > 1004 and 28 * 35 == 980
top = 980 - 5
assert top == 975 and digit_sum(975) == 21 and 21 % 9 == 3 == 975 % 9
assert all(n % 9 == digit_sum(n) % 9 for n in range(1, 2000))  # digit-sum fact
assert 28 == 27 + 1 and 27 % 9 == 0
assert all(p % 9 == 1 for p in (10, 100, 1000))            # why the digit-sum fact works
down = [975 - 28 * k for k in range(8)]
rems = [n % 9 for n in down]
assert rems == [3, 2, 1, 0, 8, 7, 6, 5], rems
assert down[-1] == 779 and 7 * 28 == 196 and 975 - 196 == 779
assert not any(fits(n) for n in down[:-1])
print("solution 2 down-chain:", list(zip(down, rems)))

# --- traps ---
assert fits(275) and sols.index(275) == 1               # A: 2nd solution
assert fits(527) and sols.index(527) == 2               # B: 3rd solution
assert fits(1031) and 1031 > 999                        # E: one step too many, four digits
assert 3 * 252 == 756 and 755 == 756 - 1                # C: "one short of a multiple" story
assert 755 % 4 == 3                                     #    passes the four test
assert 749 == 7 * 107 and 755 % 7 == 6                  #    leaves six, not two, by seven
assert not fits(755)
print("traps ok: A, B fit but too small; C fails the seven test; E has four digits")

# --- variant: n % 4 == 1, n % 5 == 2, n % 9 == 3 ---
def vfits(n):
    return n % 4 == 1 and n % 5 == 2 and n % 9 == 3

vs = [n for n in range(1, 2000) if vfits(n)]
vans = max(n for n in vs if 100 <= n <= 999)
assert [3, 12, 21] == [n for n in range(1, 30) if n % 9 == 3][:3]
assert 3 % 5 == 3 and 12 == 10 + 2 and 12 % 5 == 2 and 12 % 4 == 0
assert 5 * 9 == 45 and 12 + 45 == 57 and 57 == 56 + 1 and vs[0] == 57
assert 4 * 5 * 9 == 180 and all(b - a == 180 for a, b in zip(vs, vs[1:]))
assert 6 * 180 == 1080 and 57 + 1080 == 1137 > 999 and 5 * 180 == 900 and 57 + 900 == 957
assert vans == 957
print("variant answer:", vans)
print("all checks pass")
