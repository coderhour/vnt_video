"""Verify amc_practice_amc10_mock_test_template:c2-032 (P of degree <= 4, P(k)=3^k for k=0..4, find P(5))."""
import json
from fractions import Fraction as F
from math import comb, factorial
from pathlib import Path


def lagrange(ys, x):
    """Value at x of the lowest-degree polynomial through (0, ys[0]), (1, ys[1]), ..."""
    tot = F(0)
    for i, y in enumerate(ys):
        t = F(y)
        for j in range(len(ys)):
            if j != i:
                t *= F(x - j, i - j)
        tot += t
    return tot


def table(vals):
    rows = [list(vals)]
    while len(rows[-1]) > 1:
        rows.append([b - a for a, b in zip(rows[-1], rows[-1][1:])])
    return rows


def build_back(vals):
    """New entries from the last row up to row 0, holding the last row constant."""
    rows = table(vals)
    chain = [rows[-1][-1]]
    for r in reversed(rows[:-1]):
        chain.append(r[-1] + chain[-1])
    return chain


def choose_poly(x, j):  # x(x-1)...(x-j+1)/j!, a polynomial of degree j
    num = F(1)
    for i in range(j):
        num *= x - i
    return num / factorial(j)


# --- main answer
ys = [3 ** k for k in range(5)]
assert ys == [1, 3, 9, 27, 81]
choices = [179, 211, 227, 243, 275]
assert lagrange(ys, 5) == 211 and choices.index(211) == 1  # B

# --- Solution 1: the table as narrated
rows = table(ys)
assert rows == [[1, 3, 9, 27, 81], [2, 6, 18, 54], [4, 12, 36], [8, 24], [16]]
for a, b in zip(rows, rows[1:]):
    assert b == [2 * v for v in a[:-1]]
assert build_back(ys) == [16, 40, 76, 130, 211]
assert 24 + 16 == 40 and 36 + 40 == 76 and 54 + 76 == 130 and 81 + 130 == 211
# the real 3^k: row four's next entry is 48, and the gap of 32 is the same in every row of the new column
real = table([3 ** k for k in range(6)])
assert real[4] == [16, 48]
assert [real[r][-1] - v for r, v in zip(range(4, -1, -1), build_back(ys))] == [32] * 5
assert 3 ** 5 == 243 == 211 + 32

# --- Solution 2: 3 = 1 + 2
assert [comb(5, j) for j in range(6)] == [1, 5, 10, 10, 5, 1]
terms = [comb(5, j) * 2 ** j for j in range(6)]
assert terms == [1, 10, 40, 80, 80, 32] and sum(terms) == 243 and terms[-1] == 2 ** 5
assert all(choose_poly(k, j) == comb(k, j) for k in range(8) for j in range(7))
assert choose_poly(F(7, 3), 2) == F(7, 3) * (F(7, 3) - 1) / 2
assert all(comb(k, 5) == 0 for k in range(5))


def P(x):
    return sum(choose_poly(x, j) * 2 ** j for j in range(5))


assert all(P(k) == 3 ** k for k in range(5)) and P(5) == 243 - 32 == 211
assert all(P(x) == lagrange(ys, x) for x in [F(-3), F(1, 2), F(7), F(10), F(13, 5)])  # same polynomial
assert table([P(k) for k in range(8)])[4] == [16] * 4  # row four constant, so the degree is exactly 4

# --- wrong choices ("what you'd get if")
assert 3 ** 5 == 243            # D: trust the pattern
assert 243 + 32 == 275          # E: add instead of subtract
assert 243 - 2 ** 4 == 227      # C: subtract 2^4 = 16
assert 243 - 2 ** 6 == 179      # A: subtract 2^6 = 64

# --- variant: Q of degree <= 2, Q(k) = 5^k for k = 0..2, Q(3)?
vy = [5 ** k for k in range(3)]
assert lagrange(vy, 3) == 61 == 125 - 64 == 5 ** 3 - 4 ** 3
assert table(vy) == [[1, 5, 25], [4, 20], [16]]
assert build_back(vy) == [16, 36, 61] and 20 + 16 == 36 and 25 + 36 == 61

# --- recap rule: degree <= n-1 through base^k at k = 0..n-1 gives base^n - (base-1)^n at n
for base in range(2, 7):
    for n in range(1, 8):
        assert lagrange([base ** k for k in range(n)], n) == base ** n - (base - 1) ** n

# --- script size
scenes = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())['scenes']
assert sum(len(s['lines']) for s in scenes) <= 58
print('all checks pass: P(5) = 211 (B); variant Q(3) = 61')
