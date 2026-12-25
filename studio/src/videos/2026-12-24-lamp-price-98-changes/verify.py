"""Verify lamp-price-98-changes: bank mixed c1-055."""
from fractions import Fraction as F
choices = [33, 49, 50, 66, 99]; correct_index = 2
def run(price, last, first_down=True):
    out = [F(price)]
    for k in range(2, last + 1):
        down = (k % 2 == 0) == first_down
        out.append(out[-1] * (1 - F(1, k) if down else 1 + F(1, k)))
    return out
P = run(99, 99)
assert len(P) - 1 == 98 and P[-1] == 50 == choices[correct_index]
assert P[98] > P[97]                                      # last change is a raise
H = F(99, 2)
assert P[1] == H == 49 + F(1, 2) and P[1] / 3 == 16 + F(1, 2) == P[2] / 4 and P[2] == 66 and P[3] == H
assert all(P[i] == H for i in range(1, 98, 2)) and P[97] == H    # every raise undone by the next cut
assert 98 == 1 + 2 * 48 + 1 and 2 * 48 == 96 and H / 99 == F(1, 2)
for k in range(3, 98, 2):                                  # k parts -> k+1 -> k
    assert k * (1 + F(1, k)) == k + 1 and (k + 1) * (1 - F(1, k + 1)) == k
    assert F(k + 1, k) * F(k, k + 1) == 1
assert len(range(3, 98, 2)) == 48
assert 99 * F(1, 2) * F(100, 99) == 50
assert 98 - 1 == 97 and divmod(97, 2) == (48, 1)
# traps
assert choices[4] == P[0] and choices[3] == P[2] and 98 - 2 == 96
assert choices[1] == int(P[97]) and choices[0] == 99 * (1 - F(1, 2)) * (1 - F(1, 3))
# variant
C = run(40, 40, first_down=False)
assert C[1] == 60 and C[2] == 40 and C[38] == 40 and C[-1] == 41 and len(C) - 1 == 39 and C[39] > C[38] > 0 and C[38] < C[37]
print("ok: 50 (C), variant 41")
