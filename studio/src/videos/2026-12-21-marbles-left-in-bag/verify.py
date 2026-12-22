"""Checks for 2026-12-21-marbles-left-in-bag
(amc_practice_amc10_mock_test_template:c2-152).

2 red, 3 white, 4 blue marbles drawn without replacement until every marble of some
color has been drawn. Expected number still in the bag = 293/84 (choice B).
Every labeled order of the marbles is enumerated (9! = 362880), so all chances are exact.
"""
from fractions import Fraction as F
from itertools import permutations
from math import factorial


def enumerate_bag(counts):
    """counts = (red, white, blue). Returns exact stats over all labeled orders."""
    colors = []
    for c, n in enumerate(counts):
        colors += [c] * n
    N = len(colors)
    total = factorial(N)
    left_sum = 0
    left_hist = {}
    marble_left = [0] * N                 # times marble i is still in the bag at the stop
    behind = [0, 0, 0]                    # sum over orders of #marbles behind whole color X
    behind2 = {}                          # sum of #marbles behind two whole colors
    for order in permutations(range(N)):
        pos = [0] * N
        for k, m in enumerate(order):
            pos[m] = k
        last = [max(pos[i] for i in range(N) if colors[i] == c) for c in range(3)]
        T = min(last)                     # stop position (0-indexed)
        left = N - 1 - T
        left_sum += left
        left_hist[left] = left_hist.get(left, 0) + 1
        nb = [sum(1 for i in range(N) if pos[i] > last[c]) for c in range(3)]
        nb2 = {}
        for a in range(3):
            for b in range(a + 1, 3):
                nb2[(a, b)] = sum(1 for i in range(N) if pos[i] > last[a] and pos[i] > last[b])
        # solution 2 identity holds in EVERY order, not just on average
        assert left == sum(nb) - sum(nb2.values()), order
        for c in range(3):
            behind[c] += nb[c]
        for k, v in nb2.items():
            behind2[k] = behind2.get(k, 0) + v
        for i in range(N):
            if pos[i] > T:
                marble_left[i] += 1
                # left <=> behind some whole OTHER color
            assert (pos[i] > T) == any(pos[i] > last[c] for c in range(3) if c != colors[i])
    return dict(
        E=F(left_sum, total),
        hist={k: F(v, total) for k, v in left_hist.items()},
        p_left=[F(x, total) for x in marble_left],
        colors=colors,
        behind=[F(b, total) for b in behind],
        behind2={k: F(v, total) for k, v in behind2.items()},
    )


R, W, B = 0, 1, 2

# ---------- main question ----------
q = enumerate_bag((2, 3, 4))
ans = q['E']
assert ans == F(293, 84)
choices = [F(15, 7), F(293, 84), F(29, 6), F(463, 84), F(293, 42)]
assert choices.index(ans) == 1  # bank correct_index 1 -> choice B

# Solution 1: per-marble chances
p_blue = F(1, 3) + F(1, 4) - F(1, 6)
p_white = F(1, 3) + F(1, 5) - F(1, 7)
p_red = F(1, 4) + F(1, 5) - F(1, 8)
assert p_blue == F(5, 12) and p_white == F(41, 105) and p_red == F(13, 40)
col = q['colors']
for i, c in enumerate(col):
    assert q['p_left'][i] == {R: p_red, W: p_white, B: p_blue}[c]
# the three pieces for the blue marble, by enumeration of relative orders
assert F(1, 3) == F(1, 2 + 1) and F(1, 4) == F(1, 3 + 1) and F(1, 6) == F(1, 5 + 1)
assert 4 * p_blue == F(5, 3) and 3 * p_white == F(41, 35) and 2 * p_red == F(13, 20)
assert F(5, 3) == F(700, 420) and F(41, 35) == F(492, 420) and F(13, 20) == F(273, 420)
assert 700 + 492 + 273 == 1465 and F(1465, 420) == F(293, 84) and 1465 // 5 == 293 and 420 // 5 == 84
assert 4 * p_blue + 3 * p_white + 2 * p_red == ans
assert 3 < ans < 4  # "about three and a half"

# Solution 2: color by color
assert q['behind'] == [F(7, 3), F(3, 2), F(1, 1)]          # behind red, white, blue
assert F(7, 3) == 7 * F(1, 3) and F(3, 2) == 6 * F(1, 4) and 1 == 5 * F(1, 5)
assert F(7, 3) + F(3, 2) + 1 == F(29, 6)                   # = trap C
assert q['behind2'][(R, W)] == F(2, 3) == 4 * F(1, 6)
assert q['behind2'][(R, B)] == F(3, 7) == 3 * F(1, 7)
assert q['behind2'][(W, B)] == F(1, 4) == 2 * F(1, 8)
assert F(29, 6) == F(406, 84) and F(2, 3) == F(56, 84) and F(3, 7) == F(36, 84) and F(1, 4) == F(21, 84)
assert 406 - 56 - 36 - 21 == 293
assert F(29, 6) - F(2, 3) - F(3, 7) - F(1, 4) == ans

# Traps
assert sum(q['behind']) == F(29, 6)                        # C: no double-count fix
assert 4 * (F(1, 3) + F(1, 4)) + 3 * (F(1, 3) + F(1, 5)) + 2 * (F(1, 4) + F(1, 5)) == F(29, 6)
assert 9 - ans == F(463, 84)                               # D: marbles drawn
assert 2 * ans == F(293, 42) and F(293, 42) > F(69, 10)    # E: almost 7
assert max(q['hist']) == 7 and q['hist'][7] == F(1, 36)    # 7 left only when both reds come first
assert F(2, 9) * F(1, 8) == F(1, 36)
# A: we stop no later than when the reds run out, and 7/3 are left then on average
assert F(15, 7) < F(7, 3) <= ans and F(15, 7) == F(45, 21) and F(7, 3) == F(49, 21)

# ---------- variant: 2 red, 2 white, 4 blue ----------
v = enumerate_bag((2, 2, 4))
assert v['E'] == F(24, 7)
assert v['behind'] == [F(2), F(2), F(4, 5)]
assert 6 * F(1, 3) == 2 and 4 * F(1, 5) == F(4, 5) and 2 + 2 + F(4, 5) == F(24, 5)
assert v['behind2'][(R, W)] == F(4, 5) == 4 * F(1, 5)
assert v['behind2'][(R, B)] == F(2, 7) and v['behind2'][(W, B)] == F(2, 7)
assert 4 * F(1, 7) == F(4, 7)
assert F(24, 5) - F(4, 5) == 4 and 4 - F(4, 7) == F(24, 7)
# variant by solution 1 as well
vb = F(1, 3) + F(1, 3) - F(1, 5)
vw = F(1, 3) + F(1, 5) - F(1, 7)
assert 4 * vb + 2 * vw + 2 * vw == F(24, 7)

print("all checks pass: answer 293/84 (B), variant 24/7")
