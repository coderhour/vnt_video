"""Checks for 2026-12-22-nested-f-divides
(amc_practice_amc10_mock_test_template:c1-670).  Run: python3 verify.py"""
import sympy as sp

N = sp.symbols('n', integer=True)


def f(x):
    return x * x - 6 * x + 8


def g(x):  # variant
    return x * x - 3 * x + 10


def divisors(m):
    return [d for d in range(1, m + 1) if m % d == 0]


# ---------- main question: brute force ----------
works = [n for n in range(1, 101) if f(f(n)) % n == 0]
assert works == [1, 2, 3, 4, 6, 8, 12, 24], works
assert len(works) == 8
choices = [4, 6, 8, 12, 24]
correct_index = 2
assert choices[correct_index] == len(works)
# every choice is itself a divisor of 24 (traps line)
assert all(24 % c == 0 for c in choices)

# f(f(n)) is never 0 for an integer n (so no "0 is divisible by everything" special case)
assert all(f(f(n)) != 0 for n in range(-1000, 1001))

# ---------- worked examples (sol1-try, sol1-divide) ----------
assert f(3) == -1 and f(-1) == 15 and 15 % 3 == 0 and 15 // 3 == 5
assert f(5) == 3 and f(3) == -1 and (-1) % 5 != 0
assert 24 % 3 == 0 and 24 // 3 == 8 and 24 % 5 != 0
assert f(24) == 440 and f(440) == 190968 and 190968 == 24 * 7957

# ---------- solution 1: factor and expand ----------
x = sp.symbols('x')
assert sp.factor(x**2 - 6*x + 8) == (x - 2) * (x - 4)
assert (-2) * (-4) == 8 and (-2) + (-4) == -6
fn = sp.expand(f(N))
assert sp.expand(fn - 2) == N**2 - 6*N + 6
assert sp.expand(fn - 4) == N**2 - 6*N + 4
ffn = sp.expand((N**2 - 6*N + 6) * (N**2 - 6*N + 4))
assert ffn == sp.expand(f(f(N)))
assert ffn == N**4 - 12*N**3 + 46*N**2 - 60*N + 24
# the nine products in the 3x3 multiplication grid
rows = [N**2, -6*N, 6]
cols = [N**2, -6*N, 4]
cells = [[sp.expand(r * c) for c in cols] for r in rows]
assert cells == [[N**4, -6*N**3, 4*N**2],
                 [-6*N**3, 36*N**2, -24*N],
                 [6*N**2, -36*N, 24]]
assert sp.expand(sum(sum(r) for r in cells) - ffn) == 0
# only the corner cell has no n
assert [c for r in cells for c in r if not c.has(N)] == [24]
# n times something plus 24
something = sp.expand((ffn - 24) / N)
assert something == N**3 - 12*N**2 + 46*N - 60
assert all(f(f(n)) == n * int(something.subs(N, n)) + 24 for n in range(1, 101))

# ---------- solution 2: pretend n is zero (remainders) ----------
assert f(0) == 8 and f(8) == 24 and 64 - 48 + 8 == 24
for n in range(1, 101):
    assert f(n) % n == 8 % n
    assert f(f(n)) % n == 24 % n
    assert f(f(n)) % n == f(f(0)) % n
# divisor pairs of 24
assert [(d, 24 // d) for d in divisors(24) if d * d <= 24] == [(1, 24), (2, 12), (3, 8), (4, 6)]
assert all(d <= 100 for d in divisors(24))

# ---------- traps ----------
assert len(divisors(f(0))) == 4                       # A: divisors of f(0) = 8
assert divisors(8) == [1, 2, 4, 8]
assert len([d for d in divisors(24) if d not in (1, 24)]) == 6   # B: skip 1 and 24
assert 12 in works                                     # D: 12 is one of the n, not the count
assert f(f(0)) == 24                                   # E: the number, not the count

# ---------- variant ----------
vworks = [n for n in range(1, 51) if g(g(n)) % n == 0]
assert g(0) == 10 and g(10) == 80 and 100 - 30 + 10 == 80
assert divisors(80) == [1, 2, 4, 5, 8, 10, 16, 20, 40, 80]
assert [(d, 80 // d) for d in divisors(80) if d * d <= 80] == [(1, 80), (2, 40), (4, 20), (5, 16), (8, 10)]
assert vworks == [1, 2, 4, 5, 8, 10, 16, 20, 40], vworks
assert len(vworks) == 9
assert all(g(g(n)) != 0 for n in range(-1000, 1001))
# without the range cut it would be 10 (n = 80 works on 1..100)
assert [n for n in range(1, 101) if g(g(n)) % n == 0] == divisors(80)

print("all checks pass: answer 8 (choice C), variant 9")
