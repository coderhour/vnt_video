"""Checks for 2026-12-21-twelve-digit-block (amc_practice_amc10_number_theory_template:c2-041).
Smallest n whose 1/n has a shortest repeating block of exactly 12 digits."""
from math import lcm
from fractions import Fraction


def core(n):
    while n % 2 == 0: n //= 2
    while n % 5 == 0: n //= 5
    return n


def block_by_division(n):
    """Shortest repeating block length of 1/n by long division (remainder cycle).
    Remainders repeat from the first repeated remainder; terminating -> 0."""
    seen = {}
    r, i = 1 % n, 0
    while r and r not in seen:
        seen[r] = i
        r = r * 10 % n
        i += 1
    return 0 if r == 0 else i - seen[r]


def block(n):
    """Fewest nines the core divides (the nines rule)."""
    m = core(n)
    if m == 1: return 0
    k, x = 1, 9
    while x % m: k += 1; x = x * 10 + 9
    return k


# nines rule == long division for every n up to 20000
for n in range(2, 20001):
    assert block(n) == block_by_division(n), n

# 1. brute force: smallest n with block exactly 12
ans = next(n for n in range(2, 100000) if block_by_division(n) == 12)
assert ans == 707, ans
choices = [707, 1313, 2727, 3737, 9901]
assert choices.index(ans) == 0           # correct_index 0
# every choice really has a 12-digit block (the traps are "works, but not smallest")
for c in choices: assert block_by_division(c) == 12, c
assert sorted(choices)[0] == 707

# 2. twelve nines factored
N12 = 10**12 - 1
assert N12 == 999999 * 1000001
assert 999999 == 999 * 1001 == 27 * 37 * 7 * 11 * 13
assert 1000001 == 101 * 9901
assert N12 == 3**3 * 7 * 11 * 13 * 37 * 101 * 9901
# block lengths of the pieces
table = {3: 1, 9: 1, 27: 3, 11: 2, 7: 6, 13: 6, 37: 3, 101: 4, 9901: 12}
for p, k in table.items(): assert block_by_division(p) == k, p
# decimals shown on screen
def digits(n, k):  # first k digits after the point of 1/n
    return str(10**k // n).zfill(k)
assert digits(7, 6) == "142857"
assert digits(13, 6) == "076923"
assert digits(37, 3) == "027"
assert digits(27, 3) == "037"
assert digits(11, 2) == "09"
assert digits(101, 4) == "0099"
assert digits(9901, 12) == "000100999899"
assert digits(707, 24) == "001414427157" * 2
assert N12 // 707 == 1414427157 and 707 * 1414427157 == N12
# 707's cycle check: not 4 nines, not 6 nines
assert 9999 % 707 and 999999 % 707
assert 9999 % 101 == 0 and 999999 % 7 == 0
assert 9999 == 9 * 11 * 101

# lcm rule for coprime pieces (the "both lights blink together" step)
for a, b in [(7, 101), (13, 101), (27, 101), (37, 101), (3, 101), (11, 101), (7, 13), (11, 41)]:
    assert block_by_division(a * b) == lcm(block_by_division(a), block_by_division(b)), (a, b)
assert block_by_division(303) == 4      # 12 = 4 x 3 but 3's block is 1: trap
assert block_by_division(1111) == 4     # 11 x 101

# 3. "a four must come in": every n < 9901 with block 12 has core a multiple of 101
for n in range(2, 9901):
    if block(n) == 12: assert core(n) % 101 == 0, n
# 101 ladder: 101*k for k = 1..7
ladder = {k: block(101 * k) for k in range(1, 8)}
assert ladder == {1: 4, 2: 4, 3: 4, 4: 4, 5: 4, 6: 4, 7: 12}, ladder
assert [core(101 * k) for k in range(1, 8)] == [101, 101, 303, 101, 101, 303, 707]

# candidate products 4-piece x 3-piece
cands = {101 * q: (101, q) for q in [7, 13, 27, 37]}
assert sorted(cands) == [707, 1313, 2727, 3737]
assert all(block(c) == 12 for c in cands)

# 4. variant: smallest n with block exactly 10 digits -> 451
N10 = 10**10 - 1
assert N10 == 99999 * 100001
assert 99999 == 9 * 41 * 271 and 100001 == 11 * 9091
for p, k in {3: 1, 9: 1, 11: 2, 41: 5, 271: 5, 9091: 10}.items():
    assert block_by_division(p) == k, p
v = next(n for n in range(2, 100000) if block_by_division(n) == 10)
assert v == 451 == 11 * 41, v
assert digits(41, 5) == "02439" and digits(271, 5) == "00369"
assert digits(451, 10) == "0022172949"
assert block_by_division(9 * 41) == 5 and block_by_division(3 * 41) == 5  # need the 2 from 11
print("all checks pass: answer", ans, "variant", v)
