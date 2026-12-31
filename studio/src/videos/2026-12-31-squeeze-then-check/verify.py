"""AMC 10 Core Strategies #8: Squeeze, then check. Brute-force checks for every number said in the video.
Sources: demo = own (x^3 + y^2 = 100); ex1 = own (whole fraction); ex2 = own numbers, shape of
amc_practice_amc10_number_theory_template:c1-629 (n^2 + 7n + 1 a square; ours has other numbers and asks for the sum);
ex3 + hook = amc_practice_amc10_number_theory_template:c4-147 (own choices); traps, tips, challenge = own."""
from fractions import Fraction as F
from itertools import combinations
from math import isqrt, lcm


def sq(v):
    return v >= 0 and isqrt(v) ** 2 == v


# demo
assert [(x, y) for x in range(1, 101) for y in range(1, 101) if x**3 + y**2 == 100] == [(4, 6)]
assert 5**3 == 125 and [100 - x**3 for x in (1, 2, 3, 4)] == [99, 92, 73, 36] and 64 + 36 == 100
assert [sq(v) for v in (99, 92, 73, 36)] == [False, False, False, True]

# ex1: (n + 22) / (n^2 + 2) whole
assert [n for n in range(1, 10**5) if (n + 22) % (n * n + 2) == 0] == [2, 5]
assert [(n + 22, n * n + 2) for n in range(1, 7)] == [(23, 3), (24, 6), (25, 11), (26, 18), (27, 27), (28, 38)]
assert all(n + 22 < n * n + 2 for n in range(6, 10**4))  # each step: top +1, bottom +(2n + 1)

# ex2: n^2 + 9n + 3 a perfect square. Walls hold for ALL n >= 1: 9n+3 > 2n+1 (7n+2 > 0), 9n+3 < 10n+25 (n+22 > 0)
f = lambda n: n * n + 9 * n + 3
good = [n for n in range(1, 10**5) if sq(f(n))]
assert good == [2, 13] and [f(n) for n in good] == [25, 289] and [isqrt(f(n)) for n in good] == [5, 17]
assert all((n + 1) ** 2 < f(n) < (n + 5) ** 2 for n in range(1, 10**4))
# (n+k)^2 = f(n)  <=>  (9 - 2k) n = k^2 - 3
assert [F(k * k - 3, 9 - 2 * k) for k in (2, 3, 4)] == [F(1, 5), 2, 13]
assert (2 * 2, 2 * 3, 2 * 4, 2 * 5) == (4, 6, 8, 10) and (2**2, 3**2, 4**2, 5**2) == (4, 9, 16, 25)
choices2 = {"first n": good[0], "gaps": 3 + 4, "last test only": good[1], "sum": sum(good), "roots": 5 + 17}
assert list(choices2.values()) == [2, 7, 13, 15, 22]

# ex3: least LCM of three different positive whole numbers with sum 100
ways = {}
for a, b in combinations(range(1, 100), 2):
    c = 100 - a - b
    if c > b:
        ways.setdefault(lcm(a, b, c), []).append((a, b, c))
assert sorted(ways)[:3] == [60, 64, 66]
assert ways[60] == [(10, 30, 60)] and (4, 32, 64) in ways[64] and (1, 33, 66) in ways[66]
same = min(lcm(a, b, 100 - a - b) for a in range(1, 99) for b in range(1, 100 - a))
assert same == 40 and lcm(20, 40, 40) == 40 and 20 + 40 + 40 == 100  # choice A: "different" forgotten
assert F(1) + F(1, 2) + F(1, 3) == F(11, 6) and 54 < F(600, 11) < 55 and abs(float(F(600, 11)) - 54.5) < 0.05
top = lambda L: sorted((d for d in range(1, L + 1) if L % d == 0), reverse=True)[:3]
assert top(55) == [55, 11, 5] and top(56) == [56, 28, 14] and top(57) == [57, 19, 3] and top(58) == [58, 29, 2]
assert top(59) == [59, 1] and top(60) == [60, 30, 20]
assert [sum(top(L)) for L in (55, 56, 57, 58, 60)] == [71, 98, 79, 89, 110]
assert 110 - 100 == 20 - 10 and 60 + 30 + 10 == 100 and lcm(60, 30, 10) == 60

# traps
assert (-5) ** 3 == -125 and 15**2 == 225 and -125 + 225 == 100
pairs = [(x, y) for x in range(1, 95) for y in range(1, 95) if x * y + 2 * x + 3 * y == 94]
assert pairs and all((x + 3) * (y + 2) == 100 for x, y in pairs)
assert len([x for x in range(1, 95) if x * 1 + 2 * x + 3 * 1 <= 94]) == 30  # y >= 1 gives 3x + 3 <= 94

# tips
assert len([y for y in range(1, 100) if y * y <= 99]) == 9
units = [(a, b, c) for a in range(1, 50) for b in range(a, 50) for c in range(b, 50) if F(1, a) + F(1, b) + F(1, c) == 1]
assert units and max(a for a, _, _ in units) == 3

# challenge: abc = 2(a + b + c), a <= b <= c. b <= 6 and c <= 2(a+b) follow from 3 <= ab <= 6; search wider
sets = [(a, b, c) for a in range(1, 40) for b in range(a, 40) for c in range(b, 400) if a * b * c == 2 * (a + b + c)]
assert sets == [(1, 3, 8), (1, 4, 5), (2, 2, 4)]
small = {(a, b): F(2 * (a + b), a * b - 2) for a in range(1, 7) for b in range(a, 7) if 3 <= a * b <= 6}
assert small == {(1, 3): 8, (1, 4): 5, (1, 5): 4, (1, 6): F(7, 2), (2, 2): 4, (2, 3): F(5, 2)}

# pictures: every wall sits between the last number that fails and the first / last one still allowed
assert max(x for x in range(1, 50) if x**3 <= 99) == 4 and 4**3 <= 99 < 5**3  # demo, right wall between 4 and 5
assert max(n for n in range(1, 10**4) if n + 22 >= n * n + 2) == 5  # ex1, right wall between 5 and 6
assert min(L for L in range(1, 200) if F(11, 6) * L >= 100) == 55  # ex3, left wall between 54 and 55
assert [L for L in range(55, 61) if len(top(L)) == 3 and sum(top(L)) >= 100] == [60]  # ex3 tests: 60 is the first to reach 100
assert [n for n in range(1, 6) if F(n + 22, n * n + 2).denominator == 1] == [2, 5]  # ex1 ticks
for t in ([12, 38, 50], [7, 20, 73], [25, 35, 40]):  # intro: random tries, no leak of the answer
    assert sum(t) == 100 and len(set(t)) == 3 and not {60, 30, 10} & set(t) and lcm(*t) > 60
assert F(1, 2) + F(1, 4) + F(1, 4) == 1  # tip 2 bar: 1/a is the biggest piece

print("squeeze-then-check: all checks pass")
