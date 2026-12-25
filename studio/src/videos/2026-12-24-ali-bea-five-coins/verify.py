"""Check: Ali 5 coins, Bea 5 coins, P(Ali gets more heads) (amc8 counting c1-923). Every number the narration says."""
from fractions import Fraction as F
from itertools import product
from math import comb


def race(n):
    """(Ali wins, ties, Bea wins) over all 2^(2n) outcomes."""
    w = [0, 0, 0]
    for f in product((0, 1), repeat=2 * n):
        a, b = sum(f[:n]), sum(f[n:])
        w[0 if a > b else 1 if a == b else 2] += 1
    return w


CHOICES = [F(193, 1024), F(63, 256), F(3, 8), F(193, 512), F(1, 2)]
win, tie, lose = race(5)
assert win == lose == 386 and tie == 252 and win + tie + lose == 2 ** 10 == 1024
assert F(win, 1024) == F(193, 512) == CHOICES[3]  # correct_index 3
# Solution 1
ways = [sum(sum(f) == k for f in product((0, 1), repeat=5)) for k in range(6)]
assert ways == [1, 5, 10, 10, 5, 1] and 5 * 4 // 2 == 10
assert [w * w for w in ways] == [1, 25, 100, 100, 25, 1] and sum(w * w for w in ways) == 252
assert 1024 - 252 == 772 and 772 // 2 == 386 and (386 // 2, 1024 // 2) == (193, 512)
# Solution 2: flip Bea's coins
for f in product((0, 1), repeat=10):
    a, b = sum(f[:5]), sum(f[5:])
    t = 5 - b                      # Bea's tails
    assert b == 5 - t and (a > b) == (a > 5 - t) == (a + t > 5) == (a + t >= 6) and (a == b) == (a + t == 5)
    assert sum(f[:5]) + sum(1 - c for c in f[5:]) == a + t
assert 10 * 9 * 8 * 7 * 6 // (5 * 4 * 3 * 2 * 1) == 252 == comb(10, 5)
assert sum(comb(10, k) for k in range(6, 11)) == sum(comb(10, k) for k in range(5)) == 386
# Traps
assert F(1, 2) == CHOICES[4]                                             # E: ties forgotten
assert F(tie, 1024) == F(63, 256) == CHOICES[1]                          # B: chance of a tie
assert F(772, 1024) / 2 / 2 == F(193, 1024) == CHOICES[0]                # A: halved twice
assert (1 - F(1, 4)) / 2 == F(3, 8) == CHOICES[2] and F(256, 1024) == F(1, 4) and round(tie / 1024, 2) == 0.25  # C: tie rounded to 1/4
# Variant: 4 coins each
w4 = [comb(4, k) for k in range(5)]
assert w4 == [1, 4, 6, 4, 1] and [w * w for w in w4] == [1, 16, 36, 16, 1] and sum(w * w for w in w4) == 70
assert race(4) == [93, 70, 93] and 2 ** 8 == 256 and 256 - 70 == 186 and F(93, 256) == F(186, 2 * 256)
print("ok: 193/512 (D); variant 93/256")
