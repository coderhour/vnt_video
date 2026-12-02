"""verify.py for 2026-12-01-stamps-one-combo (amc_practice_amc8_counting_template:c1-661).
Brute force every number the narration states."""

def combos(n, s=3, t=5):
    """All (count of s, count of t) with s*a + t*b = n."""
    return [((n - t * b) // s, b) for b in range(n // t + 1) if (n - t * b) % s == 0]

def ways(n, s=3, t=5):
    return len(combos(n, s, t))

def makeable(n, s=3, t=5):
    return n >= 0 and ways(n, s, t) > 0

N = 50
W = {n: ways(n) for n in range(1, N + 1)}
singles = [n for n in W if W[n] == 1]
assert singles == [3, 5, 6, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 22], singles
ANSWER = len(singles)
assert ANSWER == 14
choices = [10, 12, 14, 16, 46]
assert choices[2] == ANSWER  # correct_index 2

# asked: 8 cents = one three + one five, only combo
assert combos(8) == [(1, 1)]

# sol1: dot layers by number of fives
dots = {n: 0 for n in range(1, N + 1)}
def layer(b):
    return [n for n in range(5 * b, N + 1, 3) if n >= 1]
assert layer(0) == list(range(3, 49, 3)) and layer(0)[-1] == 48       # multiples of three up to 48
assert layer(1)[:3] == [5, 8, 11] and layer(1)[-1] == 50
assert layer(2)[:3] == [10, 13, 16] and layer(2)[-1] == 49
for b in (0, 1, 2):
    for n in layer(b):
        dots[n] += 1
assert max(dots.values()) == 1                                   # no amount has two dots yet
assert [n for n in dots if dots[n] == 0] == [1, 2, 4, 7]          # only 1, 2, 4, 7 empty
assert layer(3)[:3] == [15, 18, 21] and layer(4)[0] == 20 and layer(5)[0] == 25
for b in (3, 4, 5):
    for n in layer(b):
        assert dots[n] >= 1                                       # these are second dots
        dots[n] += 1
for b in range(6, N // 5 + 1):                                    # six or more fives: only on 2+ dot cells
    for n in layer(b):
        assert dots[n] >= 2
        dots[n] += 1
assert dots == W
assert [n for n in singles if n < 15] == [3, 5, 6, 8, 9] + list(range(10, 15))  # "every amount from ten to fourteen"
assert len([n for n in singles if n < 15]) == 10
assert [n for n in singles if n >= 15] == [16, 17, 19, 22]
assert all(W[n] >= 2 for n in range(15, N + 1) if n not in (16, 17, 19, 22))
assert 10 + 4 == 14

# sol2: the 15-cent swap
assert 5 * 3 == 3 * 5 == 15
# any two combos of one amount differ by a multiple of three fives
for n in range(1, 501):
    bs = [b for _, b in combos(n)]
    assert all((x - y) % 3 == 0 for x in bs for y in bs)
assert 5 * 1 % 3 != 0 and 5 * 2 % 3 != 0                         # five or ten cents can't be paid back in threes
# rule: makeable n has a second combo exactly when n - 15 can be made (zero counts)
for n in range(1, 501):
    if ways(n):
        assert (ways(n) >= 2) == makeable(n - 15)
assert makeable(0)
assert [k for k in range(0, 15) if not makeable(k)] == [1, 2, 4, 7]
assert [k + 15 for k in (1, 2, 4, 7)] == [16, 17, 19, 22]
assert all(makeable(k) for k in range(8, 1000))                   # every amount from eight up
assert sum(1 for n in range(1, 501) if ways(n) == 1) == 14        # up to five hundred, still fourteen

# traps
assert len([n for n in singles if n <= 14]) == 10                 # 10: stop at fourteen
assert all(not makeable(n - 15) for n in (16, 17, 19, 22))
made = [n for n in range(1, N + 1) if makeable(n)]
assert len(made) == 46 == 50 - 4                                  # 46: every makeable amount
assert W[15] == 2 and sum(1 for n in W if W[n] >= 2) == 32        # 32 amounts with two or more
assert combos(15) == [(5, 0), (0, 3)]
# 12: saw 18 has two combos and stopped checking -> singles up to 18
assert W[18] == 2 and len([n for n in singles if n <= 18]) == 12 == 10 + 2
assert [n for n in singles if 14 < n <= 18] == [16, 17]
# 16: missed the second combo of 15 and of 18 -> 14 + 2
assert sorted(combos(18)) == [(1, 3), (6, 0)]
assert W[15] == 2 and W[18] == 2 and ANSWER + 2 == 16

# variant: 3-cent and 4-cent stamps, amounts 1..40
V = {n: ways(n, 3, 4) for n in range(1, 41)}
vs = [n for n in V if V[n] == 1]
assert 4 * 3 == 3 * 4 == 12
assert [n for n in range(1, 12) if V[n]] == [3, 4, 6, 7, 8, 9, 10, 11]
assert all(V[n] == 1 for n in range(1, 12) if V[n])               # all singles below 12
assert [k for k in range(0, 12) if not makeable(k, 3, 4)] == [1, 2, 5]
assert [n for n in vs if 12 <= n <= 23] == [13, 14, 17]
assert [n for n in vs if n >= 24] == []
assert all(makeable(k, 3, 4) for k in range(6, 1000))
VANS = len(vs)
assert VANS == 11 == 8 + 3
print("all checks pass: answer", ANSWER, "variant", VANS)
