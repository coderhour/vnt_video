"""AMC 10 Core Strategies #9: Parity and remainders (as a filter). Brute-force checks for every number said in the video.
Sources: hook, demo = own; ex1 = own numbers in the shape of amc_practice_amc10_number_theory_template:c1-019 (p^2 + 14; here + 20);
ex2 = own (n + 3 * digit sum = 2034); ex3 = own (four squares adding up to 1920); traps, tips = own; challenge = own (five primes, step 12)."""
from itertools import combinations_with_replacement, permutations
from math import isqrt
from challenge_verify import v_parity_and_remainders


def prime(n):
    return n > 1 and all(n % d for d in range(2, isqrt(n) + 1))


def ds(n):
    return sum(map(int, str(n)))


def rem(f, m, over=range(1, 500)):
    return {f(x) % m for x in over}


sq = lambda x: x * x

# hook: every one of the 9! shuffles is a multiple of 9 (and bigger than 9), so none is prime
assert sum(range(1, 10)) == 45 == 9 * 5
assert all(int("".join(p)) % 9 == 0 for p in permutations("123456789"))

# demo: divide by 4
four = [1126, 1146, 1156, 1176]
assert rem(sq, 4) == {0, 1} and rem(sq, 4, range(2, 500, 2)) == {0} and rem(sq, 4, range(1, 500, 2)) == {1}
assert all((2 * k) ** 2 == 4 * k * k and (2 * k + 1) ** 2 == 4 * k * k + 4 * k + 1 for k in range(200))
assert [n % 4 for n in four] == [2, 2, 0, 0] == [n % 100 % 4 for n in four] and all(n % 10 == 6 for n in four)
assert [n for n in four if isqrt(n) ** 2 == n] == [1156] and 34 ** 2 == 1156 and 35 ** 2 == 1225 > 1176
# swapping parts for remainders
for m in range(2, 12):
    for a in range(40):
        for b in range(40):
            assert (a + b) % m == (a % m + b % m) % m and a * b % m == (a % m) * (b % m) % m

# ex1: p^2 + 20
assert [p for p in range(2, 20000) if prime(p) and prime(p * p + 20)] == [3]  # above 3: always a multiple of 3
big = [p for p in range(5, 5000) if prime(p)]
assert {p % 3 for p in big} == {1, 2} and {p * p % 3 for p in big} == {1} and 20 % 3 == 2
assert all((p * p + 20) % 3 == 0 and (p * p + 20) % 2 == 1 for p in big)
assert 2 ** 2 + 20 == 24 and 3 ** 2 + 20 == 29

# ex2: n + 3 * digit sum = 2034
ok = [n for n in range(1, 2034) if n + 3 * ds(n) == 2034]
assert ok == [1980, 2007]
assert all(10 ** k % 9 == 1 for k in (1, 2, 3)) and all(n % 9 == ds(n) % 9 for n in range(1, 5000))
assert ds(2034) == 9 and 2034 % 9 == 0
assert [d for d in range(1, 200) if 4 * d % 9 == 0] == list(range(9, 200, 9))
most = max(map(ds, range(1, 2034)))
assert most == 28 and [n for n in range(1, 2034) if ds(n) == 28] == [1999]
cand = [d for d in range(1, most + 1) if 4 * d % 9 == 0]
assert cand == [9, 18, 27]
assert [(3 * d, 2034 - 3 * d, ds(2034 - 3 * d)) for d in cand] == [(27, 2007, 9), (54, 1980, 18), (81, 1953, 18)]
ex2 = [1, 2, 3, 4, 28]  # stops early / right / no test / d = 36 let in / no filter
assert ex2 == [1, len(ok), len(cand), len(cand + [36]), most] and 36 > most

# ex3: four positive squares add up to 1920
def four_squares(t):
    r = range(1, isqrt(t) + 1)
    return [(a, b, c, isqrt(e)) for a, b, c in combinations_with_replacement(r, 3)
            if (e := t - a * a - b * b - c * c) >= c * c and isqrt(e) ** 2 == e]
assert four_squares(1920) == [(8, 16, 24, 32)] and four_squares(30) == [(1, 2, 3, 4)]
assert four_squares(480) == [(4, 8, 12, 16)] and four_squares(120) == [(2, 4, 6, 8)]
assert (1920 % 4, 1920 // 4, 480 // 4, 120 // 4) == (0, 480, 120, 30)
assert 1920 == 8 * 240 and 480 == 8 * 60 and 120 == 8 * 15 and 30 % 8 == 6
assert [b - a for a, b in ((1, 9), (9, 25), (25, 49))] == [8, 16, 24]
assert rem(sq, 8, range(1, 500, 2)) == {1} and rem(sq, 8, range(2, 500, 2)) == {0, 4}
assert all((2 * k + 1) ** 2 - (2 * k - 1) ** 2 == 8 * k for k in range(1, 200))
assert {c for c in combinations_with_replacement((0, 1), 4) if sum(c) % 4 == 0} == {(0, 0, 0, 0), (1, 1, 1, 1)}  # four can't decide
assert {sum(v == 1 for v in c) for c in combinations_with_replacement((0, 1, 4), 4) if sum(c) % 8 == 0} == {0}  # eight can
assert [c for c in combinations_with_replacement((0, 1, 4), 4) if sum(c) % 8 == 6] == [(0, 1, 1, 4)]
small = [1, 4, 9, 16, 25]
assert [s for s in small if s % 8 == 0] == [16] and [s for s in small if s % 8 == 4] == [4] and 30 - 16 - 4 == 10 == 1 + 9
assert [sum((1, 2, 3, 4)) * 2 ** k for k in range(5)] == [10, 20, 40, 80, 160] and sum((8, 16, 24, 32)) == 80
assert [64, 256, 576, 1024] == [x * x for x in (8, 16, 24, 32)] and 64 + 256 + 576 + 1024 == 1920

# traps
assert {p % 6 for p in big} == {1, 5} and 35 % 6 == 5 and 35 == 5 * 7 and not prime(35)

# tips
assert rem(sq, 3) == {0, 1} and rem(sq, 8) == {0, 1, 4}
assert rem(lambda x: x ** 3, 7) == {0, 1, 6} and rem(lambda x: x ** 3, 9) == {0, 1, 8}
assert ds(1176) == 15 and 1176 % 3 == 0 and 1176 % 9 != 0
assert all(x * x % 9 == 0 for x in range(3000) if x * x % 3 == 0)
assert all(sum(q % 3 == 0 for q in (p, p + 2, p + 4)) == 1 for p in range(500))

# shown on screen, not all of it spoken
P3 = [5, 7, 11, 13, 17, 19]
assert all(map(prime, P3)) and [p % 3 for p in P3] == [2, 1, 2, 1, 2, 1] and {p * p % 3 for p in P3} == {1}  # ex1 strip
assert [p % 6 for p in (5, 7, 11, 13)] == [5, 1, 5, 1]  # trap 1
assert ((1 + 2) % 4, 1 * 2 % 4) == (3, 2)  # safe: beads 1 and 2 in a sum and a product
assert {sum(c) % 4 for c in combinations_with_replacement((0, 1), 4) if len(set(c)) == 2} == {1, 2, 3}  # "a mix leaves 1, 2 or 3"
assert [s % 8 for s in small] == [1, 4, 1, 0, 1] and [s % 8 for s in (1, 9, 25, 49)] == [1] * 4 and 1920 % 8 == 480 % 8 == 120 % 8 == 0
assert [[(r + 2 * i) % 3 for i in range(3)] for r in range(3)] == [[0, 2, 1], [1, 0, 2], [2, 1, 0]]  # tip 3
assert all(sorted(s) == list("123456789") for s in ("729416385", "361958724", "895271436", "583947261"))  # shuffles
assert all(1000 * a + 100 * b + 10 * c + e == (999 * a + 99 * b + 9 * c) + (a + b + c + e) for a, b, c, e in ((2, 0, 0, 7), (1, 9, 8, 0), (1, 9, 5, 3)))

# challenge
assert v_parity_and_remainders() == (145, 80)
assert 12 % 5 == 2 and all(len({(p + 12 * i) % 5 for i in range(5)}) == 5 for p in range(100))
for s in (125, 155, 175, 185):  # each wrong choice: right step, but a number in it isn't prime
    assert not all(prime(s // 5 + 12 * i) for i in range(-2, 3))

print("parity and remainders: all checks pass")
