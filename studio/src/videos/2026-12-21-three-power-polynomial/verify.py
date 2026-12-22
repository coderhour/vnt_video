"""Verify amc_practice_amc10_mock_test_template:c4-056 (P of degree <= 5, P(k)=3^k for k=0..5, find P(6))."""
from fractions import Fraction as F
from math import comb, factorial


def lagrange(xs, ys, x):
    tot = F(0)
    for i, xi in enumerate(xs):
        t = F(ys[i])
        for j, xj in enumerate(xs):
            if j != i:
                t *= F(x - xj, xi - xj)
        tot += t
    return tot


def table(vals):
    rows = [list(vals)]
    while len(rows[-1]) > 1:
        r = rows[-1]
        rows.append([r[i + 1] - r[i] for i in range(len(r) - 1)])
    return rows


def extend(vals):
    """Extend by one, holding the last row constant."""
    rows = table(vals)
    new = rows[-1][-1]
    for r in reversed(rows[:-1]):
        new = r[-1] + new
    return new


# --- main answer (Lagrange = brute force through the 6 points)
xs = list(range(6))
ys = [3 ** k for k in xs]
P6 = lagrange(xs, ys, 6)
assert P6 == 665
choices = [664, 665, 697, 728, 729]
assert choices.index(P6) == 1  # correct_index 1 -> B

# --- Solution 1: difference table, rows exactly as narrated
rows = table(ys)
assert rows == [[1, 3, 9, 27, 81, 243],
                [2, 6, 18, 54, 162],
                [4, 12, 36, 108],
                [8, 24, 72],
                [16, 48],
                [32]]
# each row is the row above times two (differences of 3^k are 2*3^k)
for a, b in zip(rows, rows[1:]):
    assert all(b[i] == 2 * a[i] for i in range(len(b)))
# build back with 32 held: 80, 152, 260, 422, 665
chain = [32]
for r in reversed(rows[:-1]):
    chain.append(r[-1] + chain[-1])
assert chain == [32, 80, 152, 260, 422, 665]
assert 48 + 32 == 80 and 72 + 80 == 152 and 108 + 152 == 260 and 162 + 260 == 422 and 243 + 422 == 665
# the true 3^k table: row five's next entry would be 96, gap 64 = 729 - 665
true_rows = table([3 ** k for k in range(7)])
assert true_rows[5] == [32, 96]
assert 96 - 32 == 64 == 3 ** 6 - 665

# --- Solution 2: 3 = 1 + 2, binomial terms
assert [comb(6, j) for j in range(7)] == [1, 6, 15, 20, 15, 6, 1]
terms6 = [comb(6, j) * 2 ** j for j in range(7)]
assert terms6 == [1, 12, 60, 160, 240, 192, 64] and sum(terms6) == 729


def choose_poly(x, j):  # x(x-1)...(x-j+1)/j!, a polynomial of degree j
    num = F(1)
    for i in range(j):
        num *= (x - i)
    return num / factorial(j)


for k in range(10):
    for j in range(8):
        assert choose_poly(k, j) == comb(k, j)  # zero when j > k
assert choose_poly(F(7, 3), 2) == F(7, 3) * (F(7, 3) - 1) / 2


def Pbin(x):
    return sum(choose_poly(x, j) * 2 ** j for j in range(6))


assert all(Pbin(k) == 3 ** k for k in range(6))
assert Pbin(6) == 729 - 64 == 665
# Pbin really is the same polynomial as Lagrange's (check many points)
for x in [F(-3), F(1, 2), F(7), F(10), F(13, 5)]:
    assert Pbin(x) == lagrange(xs, ys, x)
# 6th difference of a degree-5 polynomial is 0 (uniqueness / alternating-sum check)
assert sum((-1) ** j * comb(6, j) * ([*ys, 665][6 - j]) for j in range(7)) == 0

# --- wrong choices ("what you'd get if")
assert 729 - 32 == 697          # C: subtract 2^5
assert 729 - 1 == 728           # D: missing term taken as 1
assert 729 - 64 - 1 == 664      # A: drop the 1 term as well
assert 3 ** 6 == 729            # E: trust the pattern
assert extend(ys) == 665

# --- Variant: Q degree <= 3, Q(k)=4^k for k=0..3, Q(4)?
vx = list(range(4))
vy = [4 ** k for k in vx]
Q4 = lagrange(vx, vy, 4)
assert Q4 == 175 == 4 ** 4 - 3 ** 4 == 256 - 81
assert table(vy) == [[1, 4, 16, 64], [3, 12, 48], [9, 36], [27]]
vchain = [27]
for r in reversed(table(vy)[:-1]):
    vchain.append(r[-1] + vchain[-1])
assert vchain == [27, 63, 111, 175]
# recap rule generalised: degree <= n-1 through k=0..n-1 of (1+a)^k gives (1+a)^n - a^n at n
for base in range(2, 7):
    for n in range(1, 8):
        assert lagrange(list(range(n)), [base ** k for k in range(n)], n) == base ** n - (base - 1) ** n
print("all checks pass: P(6) = 665 (B); variant Q(4) = 175")
