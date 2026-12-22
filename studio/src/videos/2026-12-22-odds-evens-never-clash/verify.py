"""Checks for 2026-12-22-odds-evens-never-clash (amc_practice_amc10_mock_test_template:c4-108)."""
from math import comb


def count(n, banned, need_nonempty=False):
    """Brute force: subsets of {1..n} with no two elements differing by a banned gap."""
    total = 0
    for m in range(1 << n):
        s = [i + 1 for i in range(n) if m >> i & 1]
        if need_nonempty and not s:
            continue
        if any(b - a in banned for i, a in enumerate(s) for b in s[i + 1:]):
            continue
        total += 1
    return total


# --- main question
ans = count(16, {2, 4})
assert ans == 784
choices = [28, 56, 729, 784, 3025]
assert choices.index(ans) == 3  # correct_index 3
assert len(range(1 << 16)) == 65536
assert 784 / 65536 < 0.0125  # hook: almost all (over 98.7%) are thrown out


# --- Solution 1: split into odds and evens; a row of seats, picks need 2 empty seats between
def seats(n):
    """Subsets of n seats in a row, any two picks at least 3 apart (2 empty seats between)."""
    return count(n, {1, 2}) if n > 0 else 1


f = {0: 1, 1: 2, 2: 3, 3: 4}
for n in range(0, 4):
    assert seats(n) == f[n]
for n in range(4, 13):
    f[n] = f[n - 1] + f[n - 3]
    assert seats(n) == f[n]
assert [f[n] for n in range(9)] == [1, 2, 3, 4, 6, 9, 13, 19, 28]
assert f[3] == f[2] + f[0]  # the recurrence also works at n = 3 with f(0) = 1
odds = [x for x in range(1, 17) if x % 2]
evens = [x for x in range(1, 17) if x % 2 == 0]
assert odds == [1, 3, 5, 7, 9, 11, 13, 15] and len(evens) == 8
# gap 2 inside a parity row = neighbours, gap 4 = one seat between
assert count(8, {1, 2}) == 28
assert 28 * 28 == 784
# odd and even never clash: every banned gap is even
assert all(g % 2 == 0 for g in (2, 4))

# --- Solution 2: count by size, pull out 2 spacers between consecutive picks: C(8 - 2(k-1), k)
by_size = {}
for m in range(1 << 8):
    s = [i for i in range(8) if m >> i & 1]
    if all(b - a >= 3 for a, b in zip(s, s[1:])):
        by_size[len(s)] = by_size.get(len(s), 0) + 1
assert by_size == {0: 1, 1: 8, 2: 15, 3: 4}
assert comb(6, 2) == 15 and comb(4, 3) == 4 and comb(2, 4) == 0
assert 1 + 8 + 15 + 4 == 28

# --- traps
assert 28 + 28 == 56                       # B: adding the rows
assert count(8, {1, 2}, need_nonempty=True) == 27 and 27 ** 2 == 729   # C: no empty pick in each row
assert count(8, {1}) == 55 and 55 ** 2 == 3025                         # E: only next-door banned
assert count(16, {2}) == 3025                                          # E as the full brute force

# --- variant: {1..18}, no two differ by 3 or by 6 -> 3 rows of 6 (remainder mod 3), f(6) = 13 each
v = count(18, {3, 6})
assert f[6] == 13 and 13 * 13 * 13 == 2197
assert v == 2197
assert [[x for x in range(1, 19) if x % 3 == r] for r in (1, 2, 0)] == [
    [1, 4, 7, 10, 13, 16], [2, 5, 8, 11, 14, 17], [3, 6, 9, 12, 15, 18]]

print("all checks pass: answer 784 (D), variant 2197")
