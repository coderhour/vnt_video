"""Verify amc10_algebra c7-001: 27% / 34% / 39% rounded -> smallest class; variant 18% / 29% / 53%."""
from fractions import Fraction as F


def rnd(k, n):
    """k/n as a percent, rounded half up to a whole percent (exact arithmetic)."""
    return int(F(100 * k, n) + F(1, 2))


def fits(n, ps):
    """All count triples (a, b, c), a+b+c = n, whose rounded percents are ps."""
    return [(a, b, n - a - b) for a in range(n + 1) for b in range(n + 1 - a)
            if (rnd(a, n), rnd(b, n), rnd(n - a - b, n)) == ps]


def smallest(ps):
    n = 1
    while not fits(n, ps):
        n += 1
    return n


def sizes(p, top):
    """Class sizes up to top in which some vote count rounds to p percent."""
    return [n for n in range(1, top + 1) if any(rnd(k, n) == p for k in range(n + 1))]


def only(k, p):
    """Class sizes in which exactly k votes round to p percent."""
    return [n for n in range(k, 400) if rnd(k, n) == p]


def skips(n, lo, p, hi):
    """Consecutive vote counts jump from lo% to hi%, over p%."""
    return lo < p < hi and any(rnd(k, n) == lo and rnd(k + 1, n) == hi for k in range(n))


# ---- main question ----------------------------------------------------------
choices = [11, 33, 38, 41, 100]
correct_index = 3
PS = (27, 34, 39)
assert sum(PS) == 100
assert smallest(PS) == 41 == choices[correct_index]
assert fits(41, PS) == [(11, 14, 16)] and 11 + 14 + 16 == 41

# window: 26.5 <= real < 27.5; a bit over one quarter -> class a bit under 4x the votes
assert rnd(265, 1000) == 27 and rnd(2649, 10000) == 26 and rnd(275, 1000) == 28 and rnd(2749, 10000) == 27
assert F(27, 100) > F(1, 4) and 3.6 < 1 / .275 < 1 / .265 < 4

# table
assert rnd(1, 4) == 25 and rnd(1, 3) == 33 and only(1, 27) == []
assert rnd(2, 8) == 25 and rnd(2, 7) == 29 and only(2, 27) == []
assert only(3, 27) == [11]
assert only(4, 27) == [15]
assert only(5, 27) == [] and rnd(5, 18) == 28 and rnd(5, 19) == 26
assert [only(k, 27) for k in range(6, 12)] == [[22], [26], [30], [33], [37], [41]]
assert F(1100, 40) == F(55, 2) and rnd(11, 40) == 28          # exactly 27.5 rounds up
assert sizes(27, 41) == [11, 15, 22, 26, 30, 33, 37, 41]      # eight sizes
assert all(min(only(k, 27) or [999]) > 41 for k in range(12, 60))  # more votes need bigger classes

# sieve: every size before 41 skips 34 percent
assert F(34, 100) > F(1, 3)
assert rnd(3, 11) == 27 and rnd(4, 11) == 36
for n, lo, hi in [(11, 27, 36), (15, 33, 40), (22, 32, 36), (26, 31, 35), (30, 33, 37), (33, 33, 36), (37, 32, 35)]:
    assert skips(n, lo, 34, hi), n
assert rnd(11, 41) == 27 and rnd(14, 41) == 34 and rnd(16, 41) == 39

# Solution 2: start with 34 percent
assert all(rnd(k, 3 * k) == 33 for k in range(1, 100))        # three times the votes
assert rnd(14, 40) == 35 and all(rnd(k, 3 * k - 2) >= 35 for k in range(1, 15))  # minus two: too high up to 40
assert rnd(9, 26) == 35 and rnd(10, 29) == 34
assert all(rnd(k, 3 * k - 1) >= 35 for k in range(1, 10))
assert sizes(34, 41) == [29, 32, 35, 38, 41] == [3 * k - 1 for k in range(10, 15)]
for n, lo, hi in [(29, 24, 28), (32, 25, 28), (35, 26, 29), (38, 26, 29)]:
    assert skips(n, lo, 27, hi), n

# traps
assert sizes(27, 41)[0] == 11                                                       # A: only 27 checked
assert sorted(set(sizes(27, 41)) & set(sizes(39, 41)))[0] == 33 and 34 not in {rnd(k, 33) for k in range(34)}  # B
assert rnd(9, 33) == 27 and rnd(13, 33) == 39
assert sorted(set(sizes(34, 41)) & set(sizes(39, 41)))[0] == 38 and 27 not in {rnd(k, 38) for k in range(39)}  # C
assert rnd(13, 38) == 34 and rnd(15, 38) == 39
assert PS in fits(100, PS)                                                          # E: one student per percent

# ---- variant ------------------------------------------------------------------
VS = (18, 29, 53)  # hamster, turtle, fish
assert sum(VS) == 100
assert smallest(VS) == 17 and fits(17, VS) == [(3, 5, 9)] and 3 + 5 + 9 == 17
assert rnd(1, 5) == 20 and rnd(1, 6) == 17 and only(1, 18) == []
assert only(2, 18) == [11] and skips(11, 27, 29, 36) and rnd(3, 11) == 27 and rnd(4, 11) == 36
assert rnd(3, 16) == 19 and rnd(3, 17) == 18 and min(only(3, 18)) == 17
assert sizes(18, 17) == [11, 17]                              # so no other size below 17
assert rnd(5, 17) == 29 and rnd(9, 17) == 53

print("all checks pass: answer 41 (D), variant 17")
