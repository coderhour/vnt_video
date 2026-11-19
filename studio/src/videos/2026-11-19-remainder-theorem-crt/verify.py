"""Verify every number and claim in the Remainder theorem + Chinese remainder theorem formula video (run: python3 verify.py).

Sources:
  hook / says / proof / traps / pro tips = own.
  Example 1 = bank amc_practice_amc10_algebra_template:c1-669 (d1, correct_index 1 -> -4), shown WITHOUT choices.
  Example 2 = ADAPTED from bank amc_practice_amc10_mock_test_template:c4-007 (d3, correct_index 2 -> 20).
              Bank choices 8, 16, 20, 26, 32; choice 16 (no natural slip produces it) replaced by 2
              (the straight line through the values at 1 and -1). Video choices: 2, 8, 20, 26, 32 -> C = 20.
  Example 3 = bank amc_practice_amc10_number_theory_template:c1-422 (d4, correct_index 3 -> 562).
              Twin in the bank: amc_practice_amc10_mixed_template:c4-011 (same question, d3, no "= 7*11*13" hint).
Never presented as real AMC problems.
"""
from fractions import Fraction as F
from itertools import product


def divide(num, den):
    """Polynomial long division, coefficient lists highest power first. Returns (quotient, remainder)."""
    num = [F(c) for c in num]
    q = []
    while len(num) >= len(den):
        k = num[0] / den[0]
        q.append(k)
        num = [a - k * b for a, b in zip(num, den + [0] * (len(num) - len(den)))][1:]
    while num and num[0] == 0 and len(num) > 1:
        num = num[1:]
    return q, num


def ev(p, x):
    v = F(0)
    for c in p:
        v = v * x + c
    return v


def mono(n, coef=1):
    return [coef] + [0] * n


def add(*ps):
    m = max(len(p) for p in ps)
    out = [F(0)] * m
    for p in ps:
        for i, c in enumerate(p):
            out[m - len(p) + i] += c
    return out


# --- Hook: x^100 + 1 divided by x - 1 leaves 2 ---
hook = add(mono(100), [1])
q, r = divide(hook, [1, -1])
assert r == [2] and ev(hook, 1) == 1 + 1 == 2

# --- What it says: remainder theorem, any a, any polynomial (checked by real division) ---
for a in range(-5, 6):
    for coefs in product(range(-3, 4), repeat=4):
        p = list(coefs)
        if p[0] == 0:
            continue
        q, r = divide(p, [1, -a])
        assert len(r) == 1 and r[0] == ev(p, a)  # remainder is a plain number and equals P(a)
# "For x plus three, a is negative three": x + 3 = x - (-3)
assert divide([1, 0, 0], [1, 3])[1] == [ev([1, 0, 0], -3)] == [9]
# Check: x^2 + 3x + 5 divided by x - 2 -> quotient x + 5, remainder 15; P(2) = 4 + 6 + 5 = 15
q, r = divide([1, 3, 5], [1, -2])
assert q == [1, 5] and r == [15]
assert 2 ** 2 == 4 and 3 * 2 == 6 and 4 + 6 + 5 == 15
# the long-division rows on screen: (x - 2)(x + 5) = x^2 + 3x - 10; 5 - (-10) = 15
assert add([1, -2, 0], [0, 5, -10]) == [1, 3, -10] and 5 - (-10) == 15
# rows: x(x - 2) = x^2 - 2x; 3x - (-2x) = 5x; bring down 5; 5(x - 2) = 5x - 10
assert 3 - (-2) == 5

# --- What it says: CRT for 3 and 5 ---
assert all(sum(1 for N in range(15) if N % 3 == r3 and N % 5 == r5) == 1 for r3 in range(3) for r5 in range(5))
assert [N for N in range(15) if N % 3 == 2 and N % 5 == 3] == [8]
assert 8 == 2 * 3 + 2 and 8 == 1 * 5 + 3 and 3 * 5 - 1 == 14
# general claim: m, n coprime -> each pair of remainders exactly once in 0..mn-1
from math import gcd
for m in range(2, 13):
    for n in range(2, 13):
        cells = {}
        for N in range(m * n):
            cells.setdefault((N % m, N % n), []).append(N)
        if gcd(m, n) == 1:
            assert len(cells) == m * n and all(len(v) == 1 for v in cells.values())
        else:
            assert len(cells) < m * n  # some pairs never happen

# --- Proof 1: P(x) = (x - a)Q(x) + R; at x = a the bracket is 0 ---
q, r = divide([1, 3, 5], [1, -2])
for x in range(-5, 6):
    assert ev([1, 3, 5], x) == (x - 2) * ev(q, x) + r[0]
assert (2 - 2) * ev(q, 2) == 0
# hook again: 1^100 + 1 = 2
assert 1 ** 100 + 1 == 2

# --- Proof 2: the 3 x 5 grid walk (rows = N mod 3 top to bottom, columns = N mod 5 left to right) ---
grid = {}
for N in range(15):
    grid.setdefault((N % 3, N % 5), []).append(N)
assert len(grid) == 15 and all(len(v) == 1 for v in grid.values())
assert grid[(0, 0)] == [0] and grid[(1, 1)] == [1] and grid[(2, 2)] == [2]
assert grid[(0, 3)] == [3]      # 3: row 0 (wraps to the top), column 3
assert grid[(1, 4)] == [4] and grid[(2, 0)] == [5]  # 5 wraps to the left column
assert grid[(2, 3)] == [8]      # row two, column three holds eight
# each step is one down and one right (wrapping)
for N in range(14):
    assert ((N + 1) % 3, (N + 1) % 5) == (((N % 3) + 1) % 3, ((N % 5) + 1) % 5)
# no repeats: same cell -> difference is a multiple of 3 and of 5 -> of 15; 0..14 differ by at most 14
for A, B in product(range(15), repeat=2):
    if A != B and A % 3 == B % 3 and A % 5 == B % 5:
        raise AssertionError
    if (A - B) % 3 == 0 and (A - B) % 5 == 0:
        assert (A - B) % 15 == 0
assert 14 - 0 == 14 < 15
assert (15 % 3, 15 % 5) == (0, 0)  # 15 lands back on zero's cell
# list and filter: 3 mod 5 -> 3, 8, 13; mod 3 -> 0, 2, 1
assert [N for N in range(15) if N % 5 == 3] == [3, 8, 13]
assert [N % 3 for N in (3, 8, 13)] == [0, 2, 1]

# --- Example 1: x^21 + 2x^10 - 5 divided by x + 1 -> -4 ---
P1 = add(mono(21), mono(10, 2), [-5])
q, r = divide(P1, [1, 1])
assert r == [-4] and ev(P1, -1) == -1 + 2 - 5 == -4
assert (-1) ** 21 == -1 and (-1) ** 10 == 1 and 2 * 1 == 2
# bank answer
assert ["-8", "-4", "-2", "2", "4"][1] == "-4"
# Trap 1: plugging in +1 gives 1 + 2 - 5 = -2 (bank choice note 2)
assert ev(P1, 1) == 1 + 2 - 5 == -2

# --- Example 2: P(0)=2, P(1)=5, P(-1)=11; remainder mod x^3 - x is R(x) = Ax^2 + Bx + C; R(2)? ---
assert [ev([1, 0, -1, 0], x) for x in (0, 1, -1)] == [0, 0, 0]  # x^3 - x = x(x-1)(x+1) is zero there
for x in range(-4, 5):
    assert x ** 3 - x == x * (x - 1) * (x + 1)
C = 2
assert 5 - 2 == 3 and 11 - 2 == 9           # A + B = 3, A - B = 9
A, B = F(3 + 9, 2), F(3 - 9, 2)
assert 2 * A == 12 and A == 6 and B == -3
R = [A, B, C]
assert [ev(R, x) for x in (0, 1, -1)] == [2, 5, 11]
assert ev(R, 2) == 6 * 4 - 3 * 2 + 2 == 24 - 6 + 2 == 20
# a real P with those remainders: P(x) = (x^3 - x) * S(x) + R(x); dividing gives back R
for S in ([1], [2, -1], [1, 0, 3, -7]):
    prod_ = [F(0)] * (len(S) + 3)
    for i, s in enumerate(S):
        for j, d in enumerate([1, 0, -1, 0]):
            prod_[i + j] += s * d
    Pfull = add(prod_, R)
    q, r = divide(Pfull, [1, 0, -1, 0])
    assert r == R and ev(Pfull, 0) == 2 and ev(Pfull, 1) == 5 and ev(Pfull, -1) == 11
choices2 = [2, 8, 20, 26, 32]
assert choices2[2] == 20


def line_through(p1, p2, x):
    (x1, y1), (x2, y2) = p1, p2
    return F(y1) + F(y2 - y1, x2 - x1) * (x - x1)


# wrong choices: 8 = straight line through (0,2),(1,5); 2 = straight line through (1,5),(-1,11)
assert line_through((0, 2), (1, 5), 2) == 8
assert line_through((1, 5), (-1, 11), 2) == 2
# 32 = values at 1 and -1 swapped: A + B = 9, A - B = 3 -> A = 6, B = 3 -> 24 + 6 + 2
A2, B2 = F(9 + 3, 2), F(9 - 3, 2)
assert (A2, B2) == (6, 3) and ev([A2, B2, 2], 2) == 32
# 26 = drop the B x term: 6*4 + 2
assert 6 * 4 + 2 == 26
# none of the wrong choices is right
assert all(c != ev(R, 2) for c in (2, 8, 26, 32))

# --- Example 3: 2^100 mod 1001 = 562 ---
assert 7 * 11 * 13 == 1001 and pow(2, 100, 1001) == 562 and 2 ** 100 % 1001 == 562
# mod 7: 2^3 = 8 leaves 1; 100 = 3*33 + 1 -> 2
assert 2 ** 3 == 8 and 8 % 7 == 1 and 100 == 3 * 33 + 1 and pow(2, 100, 7) == 2
# mod 11: 2^10 = 1024 = 93*11 + 1; 100 = 10*10 -> 1
assert 2 ** 10 == 1024 and 93 * 11 == 1023 and 1024 % 11 == 1 and pow(2, 100, 11) == 1
# mod 13: 2^12 = 4096 = 315*13 + 1; 100 = 12*8 + 4; 2^4 = 16 leaves 3
assert 2 ** 12 == 4096 and 315 * 13 == 4095 and 4096 % 13 == 1
assert 100 == 12 * 8 + 4 and 2 ** 4 == 16 and 16 % 13 == 3 and pow(2, 100, 13) == 3
# list by 13 from 3, filter mod 11: remainders climb by 2 (13 = 11 + 2)
lst = [3 + 13 * k for k in range(11)]
assert lst == [3, 16, 29, 42, 55, 68, 81, 94, 107, 120, 133]
assert [x % 11 for x in lst] == [3, 5, 7, 9, 0, 2, 4, 6, 8, 10, 1]
assert 13 == 11 + 2 and 133 % 11 == 1 and 133 % 13 == 3
assert 11 * 13 == 143
assert [x for x in range(143) if x % 11 == 1 and x % 13 == 3] == [133]
# list by 143 from 133, filter mod 7: remainders climb by 3 (143 = 140 + 3)
lst2 = [133 + 143 * k for k in range(4)]
assert lst2 == [133, 276, 419, 562] and [x % 7 for x in lst2] == [0, 3, 6, 2]
assert 143 == 140 + 3 and 133 == 7 * 19
assert [x for x in range(1001) if x % 7 == 2 and x % 11 == 1 and x % 13 == 3] == [562]
# choices and their checks (mod 7, mod 11, mod 13)
choices3 = [2, 53, 443, 562, 947]
assert choices3[3] == 562
checks = {c: (c % 7, c % 11, c % 13) for c in choices3}
assert checks == {2: (2, 2, 2), 53: (4, 9, 1), 443: (2, 3, 1), 562: (2, 1, 3), 947: (2, 1, 11)}
# 2: right mod 7 only (it IS the mod-7 remainder) -> fails mod 11; 53 fails mod 7;
# 443 swaps the 11 and 13 remainders (3 mod 11, 1 mod 13); 947 passes 7 and 11, fails 13 (leaves 11)

# --- Traps ---
# Trap 2: mod 4 and mod 6 share the factor 2. Remainder 1 mod 4 and 2 mod 6: odd vs even, impossible.
assert [N for N in range(24) if N % 4 == 1 and N % 6 == 2] == []
assert all(N % 2 == 1 for N in range(100) if N % 4 == 1) and all(N % 2 == 0 for N in range(100) if N % 6 == 2)
# 4 x 6 grid walk: back on zero's cell at 12, so only 12 of the 24 cells are ever used
assert (12 % 4, 12 % 6) == (0, 0) and len({(N % 4, N % 6) for N in range(1000)}) == 12
# Trap 3: one remainder mod 15, not one number: 8, 23, 38 all work
assert all(N % 3 == 2 and N % 5 == 3 for N in (8, 23, 38)) and 23 == 8 + 15 and 38 == 23 + 15

# --- Pro tips ---
# remainder mod x - 1 = P(1) = sum of coefficients
for coefs in product(range(-3, 4), repeat=4):
    if coefs[0]:
        assert divide(list(coefs), [1, -1])[1] == [sum(coefs)]
# Sunzi: by threes 2 left, by fives 3 left, by sevens 2 left -> from 8 step by 15: 8, 23; 23 leaves 2 mod 7
assert 8 % 7 == 1 and 23 % 7 == 2 and 23 == 3 * 7 + 2
assert [N for N in range(105) if N % 3 == 2 and N % 5 == 3 and N % 7 == 2] == [23]

# --- Summary lines restate the above ---
print("all checks passed")
