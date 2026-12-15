"""Verify c2-043: 31% / 23% / 46% rounded -> smallest class; variant 21% / 29% / 50%."""
from fractions import Fraction as F


def rnd(k, n):
    """k/n as a percent, rounded half up to a whole percent (exact arithmetic)."""
    x = F(100 * k, n)
    return int(x + F(1, 2)) if x >= 0 else None


def fits(n, ps):
    """All count triples (a, b, c), a+b+c = n, whose rounded percents are ps."""
    return [(a, b, n - a - b) for a in range(n + 1) for b in range(n + 1 - a)
            if (rnd(a, n), rnd(b, n), rnd(n - a - b, n)) == ps]


def smallest(ps):
    n = 1
    while not fits(n, ps):
        n += 1
    return n


def single(p):
    n = 1
    while not any(rnd(k, n) == p for k in range(n + 1)):
        n += 1
    return n


# ---- main question --------------------------------------------------------
choices = [7, 10, 13, 26, 100]
correct_index = 2
PS = (31, 23, 46)  # pizza, tacos, pasta
ans = smallest(PS)
assert ans == 13 == choices[correct_index], ans
assert fits(13, PS) == [(4, 3, 6)]
assert 4 + 3 + 6 == 13
# tacos alone already needs 13 (lower bound used in Solution 1); pizza and pasta alone too
assert single(23) == 13 and single(31) == 13 and single(46) == 13

# window: 22.5 <= real < 23.5 rounds to 23
assert rnd(225, 1000) == 23 and rnd(235, 1000) == 24 and rnd(2249, 10000) == 22
# "23 percent is a bit under one quarter" -> class a bit more than 4x the taco fans
assert F(23, 100) < F(1, 4)

# Solution 1 table (as spoken)
assert rnd(0, 13) == 0                                # zero fans is zero percent
assert rnd(1, 4) == 25 and rnd(1, 5) == 20            # one fan: 4 -> 25 too high, 5 -> 20 too low
# "no class size in between": for 1 fan, nothing between 4 and 5; percent falls as class grows
for k in (1, 2, 3):
    ns = [n for n in range(k, 200) if rnd(k, n) == 23]
    assert (ns == [13]) if k == 3 else (ns == []), (k, ns)
assert rnd(2, 8) == 25 and rnd(2, 9) == 22            # two fans: 8 -> 25, 9 rounds to 22
assert rnd(3, 12) == 25 and rnd(3, 13) == 23          # three fans: 12 -> 25, 13 -> 23
assert rnd(4, 12) == 33                               # four of twelve is 33 percent
# any class <= 12 with >= 4 taco fans is >= 33 percent
assert all(rnd(k, n) >= 33 for n in range(4, 13) for k in range(4, n + 1))
# check at 13
assert rnd(4, 13) == 31 and rnd(3, 13) == 23 and rnd(6, 13) == 46
# no class of 12 or fewer fits anything (tacos alone)
assert all(not fits(n, PS) for n in range(1, 13))

# Solution 2: test the choices, smallest first
assert round(100 / 7) == 14                            # each of 7 worth about 14 percent
assert rnd(1, 7) == 14 and rnd(2, 7) == 29             # 23 skipped
assert not any(rnd(k, 7) == 23 for k in range(8))
assert [rnd(k, 10) for k in (2, 3)] == [20, 30]
assert not any(rnd(k, 10) == 23 for k in range(11))
assert 7 < 100 / 13 < 8                                # "a bit under eight percent"
assert not fits(7, PS) and not fits(10, PS)

# traps
assert fits(26, PS) == [(8, 6, 12)] and 8 + 6 + 12 == 26 and 26 == 2 * 13
assert (31, 23, 46) in fits(100, PS) and 31 + 23 + 46 == 100

# ---- variant ---------------------------------------------------------------
VS = (21, 29, 50)  # soccer, basketball, swimming
v = smallest(VS)
assert v == 14, v
assert fits(14, VS) == [(3, 4, 7)] and 3 + 4 + 7 == 14
assert single(21) == 14
assert rnd(205, 1000) == 21 and rnd(215, 1000) == 22   # window 20.5 .. 21.5
assert F(21, 100) > F(1, 5)                            # a bit more than one fifth
assert rnd(1, 4) == 25 and rnd(1, 5) == 20              # one fan: both miss
assert rnd(2, 9) == 22 and rnd(2, 10) == 20             # two fans: 9 -> 22, 10 -> 20
assert rnd(3, 14) == 21                                 # three fans: 14 -> 21
for k in (1, 2):
    assert not any(rnd(k, n) == 21 for n in range(k, 200))
assert all(rnd(k, n) > 30 for n in range(4, 14) for k in range(4, n + 1))  # 4+ fans in <=13: over 30
assert rnd(4, 14) == 29 and rnd(7, 14) == 50

# ---- off-scale note ----------------------------------------------------------
# The only figure before the pause is a percent bar 31 | 23 | 46 (percent widths, no counts).
# Never draw student icons / a 100-cell grid before the reveal: a crowd count or a 100-grid would act as a ruler.

print("all checks pass: answer 13 (C), variant 14")
