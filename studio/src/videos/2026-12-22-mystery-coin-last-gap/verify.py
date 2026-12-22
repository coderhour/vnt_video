"""Checks for 2026-12-22-mystery-coin-last-gap (amc_practice_amc10_number_theory_template:c1-590)."""
from math import gcd


def payable(a, b, limit):
    ok = [False] * (limit + 1)
    ok[0] = True
    for n in range(1, limit + 1):
        ok[n] = (n >= a and ok[n - a]) or (n >= b and ok[n - b])
    return ok


def largest_gap(a, b):
    assert gcd(a, b) == 1
    limit = a * b + a + b
    ok = payable(a, b, limit)
    gaps = [n for n in range(limit + 1) if not ok[n]]
    # everything from a*b on is payable (a*b - a - b < a*b)
    assert all(ok[a * b - a - b + 1: limit + 1])
    return max(gaps)


# --- main question: brute force over b (largest gap grows with b, so b <= 40 is plenty)
good = []
for b in range(8, 200):
    if b % 7 == 0:
        continue
    g = largest_gap(7, b)
    assert g == 6 * b - 7 == 7 * b - 7 - b            # formula ab - a - b
    if 100 <= g <= 110:
        good.append(b)
assert good == [18, 19], good
assert sum(good) == 37
choices = [18, 19, 36, 37, 55]
assert choices.index(37) == 3                        # correct_index 3 (D)

# multiples of 7 have no largest gap (only multiples of 7 payable)
ok = payable(7, 14, 300)
assert not any(ok[n] for n in range(1, 300) if n % 7)

# --- table shown in Solution 1
table = {b: 6 * b - 7 for b in (17, 18, 19, 20)}
assert table == {17: 95, 18: 101, 19: 107, 20: 113}
assert [6 * b for b in (17, 18, 19, 20)] == [102, 108, 114, 120]

# --- Solution 2: 107 <= 6b <= 117, multiples of 6 in there
assert [m for m in range(107, 118) if m % 6 == 0] == [108, 114]

# --- hook + column picture: coins 7 and 10
assert largest_gap(7, 10) == 53
ok = payable(7, 10, 200)
assert not ok[53] and all(ok[54:201])
# columns (remainder mod 7) opened by 0,10,...,60 and first payable per column
opens = {(10 * k) % 7: 10 * k for k in range(7)}
assert opens == {0: 0, 3: 10, 6: 20, 2: 30, 5: 40, 1: 50, 4: 60}
for r in range(7):
    first = min(n for n in range(200) if ok[n] and n % 7 == r)
    assert first == opens[r]
# gaps above 60 in the column of 4
assert [n for n in range(60) if n % 7 == 4] == [4, 11, 18, 25, 32, 39, 46, 53]
assert all(not ok[n] for n in [4, 11, 18, 25, 32, 39, 46, 53])
# hook claim: grid rows of 7 from 0 to 69 (10 rows) cover everything shown
# general: 0, b, ..., 6b land in 7 different columns whenever 7 does not divide b
for b in range(8, 100):
    if b % 7:
        assert len({(k * b) % 7 for k in range(7)}) == 7
        # last column opens at 6b, and 5b <= 6b - 7 so every other column opened by then
        assert 5 * b <= 6 * b - 7

# --- traps
assert 6 * 17 - 7 == 95 and 17 + 19 == 36            # choice C story
assert 17 + 18 + 20 == 55 and 6 * 20 - 7 == 113       # choice E story

# --- variant: coins 5 and b, b > 5 not a multiple of 5, largest gap 60..75 inclusive
vgood = []
for b in range(6, 200):
    if b % 5 == 0:
        continue
    g = largest_gap(5, b)
    assert g == 4 * b - 5
    if 60 <= g <= 75:
        vgood.append(b)
assert vgood == [17, 18, 19], vgood
assert sum(vgood) == 54
assert [b for b in range(6, 40) if 65 <= 4 * b <= 80] == [17, 18, 19, 20]
assert {b: 4 * b - 5 for b in (17, 18, 19)} == {17: 63, 18: 67, 19: 71}
print("all checks passed: answer 37, variant 54")
