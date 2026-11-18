"""Verify every number in the Arithmetic sequences + Gauss sum video and its short (run: python3 verify.py)."""
from fractions import Fraction as F


def seq(a1, d, n):
    return [a1 + d * i for i in range(n)]


def nth(a1, d, n):
    return a1 + (n - 1) * d


def S(a1, an, n):
    return F(n * (a1 + an), 2)


def mean(xs):
    return F(sum(xs), len(xs))


# --- The two formulas, brute force over small ranges ---
for a1 in range(-10, 11):
    for d in range(-5, 6):
        for n in range(1, 25):
            xs = seq(a1, d, n)
            an = xs[-1]
            assert an == nth(a1, d, n)                      # n terms, n - 1 steps
            assert sum(xs) == S(a1, an, n)                  # count x (first + last) / 2
            assert mean(xs) == F(a1 + an, 2)                # mean = (first + last)/2 (ex2-solve L1-L2)
            cols = {xs[k] + xs[n - 1 - k] for k in range(n)}
            assert cols == {a1 + an}                        # every column of the doubled staircase is first + last
            if n % 2 == 1:
                assert mean(xs) == xs[n // 2]               # pro tip: odd count -> middle term is the mean
            # moving one column right: bottom grows by d, top shrinks by d
            for k in range(n - 1):
                assert xs[k + 1] - xs[k] == d and xs[n - 2 - k] - xs[n - 1 - k] == -d
# 1..n shortcut
for n in range(1, 200):
    assert sum(range(1, n + 1)) == F(n * (n + 1), 2)

# --- Intro / proof3: Gauss 1..100 ---
assert sum(range(1, 101)) == 5050
assert 1 + 100 == 101 and 2 + 99 == 101 and all(k + (101 - k) == 101 for k in range(1, 101))
assert 100 * 101 == 10100 and 10100 // 2 == 5050

# --- What it says: 7, 11, 15, 19 ---
xs = seq(7, 4, 4)
assert xs == [7, 11, 15, 19]
assert 7 + 3 * 4 == 19 == nth(7, 4, 4)                     # fourth term: three steps
assert len(xs) - 1 == 3                                    # four posts, three gaps
# formula check: 7 + 11 + 15 + 19 = 52; 7 + 19 = 26; 4 x 26 = 104; /2 = 52
assert sum(xs) == 52 and 7 + 19 == 26 and 4 * 26 == 104 and 104 // 2 == 52 == S(7, 19, 4)

# --- Proof 1: staircase 1..5 doubled -> 5 x 6 rectangle ---
st = [1, 2, 3, 4, 5]
assert [st[k] + st[4 - k] for k in range(5)] == [6] * 5     # 1+5, 2+4, 3+3, ...
assert 5 * 6 == 30 and 30 // 2 == 15 == sum(st)

# --- Proof 2: staircase 2, 5, 8, 11 (step 3) doubled -> 4 x 13 ---
st = seq(2, 3, 4)
assert st == [2, 5, 8, 11]
assert [st[k] + st[3 - k] for k in range(4)] == [13] * 4
assert 4 * 13 == 52 and 52 // 2 == 26 == sum(st) == S(2, 11, 4)

# --- Example 1 (bank amc_practice_amc8_mock_test_template:c2-717, d1, answer 83 = choice index 2; choices hidden.
#     The sum of the first 20 terms is our own add-on) ---
xs = seq(7, 4, 20)
assert xs[19] == 83 and 19 * 4 == 76 and 7 + 76 == 83
assert sum(xs) == 900 and 7 + 83 == 90 and 20 * 90 == 1800 and 1800 // 2 == 900
bank1 = [79, 80, 83, 84, 87]
assert bank1[2] == 83

# --- Example 2 (bank amc_practice_amc8_mock_test_template:c2-730, d2 (score 3.45), answer 21 = choice index 2) ---
sols = [n for n in range(1, 500) if mean(seq(5, 4, n)) == 45]
assert sols == [21]
assert 2 * 45 == 90 and 90 - 5 == 85                       # (5 + last)/2 = 45 -> last = 85
assert 85 - 5 == 80 and 80 // 4 == 20 and 20 + 1 == 21 and nth(5, 4, 21) == 85
choices2 = [11, 20, 21, 22, 41]
assert choices2[2] == 21
# wrong-choice stories
assert (45 - 5) // 4 + 1 == 11 and nth(5, 4, 11) == 45     # 11: treat 45 as the last term
assert (85 - 5) // 4 == 20                                 # 20: stop at the steps
assert nth(5, 4, 22) == 89 and F(5 + 89, 2) == 47 == mean(seq(5, 4, 22))     # 22: mean 47, not 45
assert nth(5, 4, 41) == 165 and F(5 + 165, 2) == 85 == mean(seq(5, 4, 41))   # 41: mean 85, not 45

# --- Example 3 (bank amc_practice_amc8_mock_test_template:c2-756, d4 (score 5.66), answer 10455 = choice index 1) ---
hits = [t for t in range(7, 500, 4) if t % 3 == 0]
assert hits[:3] == [15, 27, 39] and hits[-1] == 495 and len(hits) == 41 and sum(hits) == 10455
# the list as read: 7 no, 11 no, 15 yes, 19 no, 23 no, 27 yes
assert [t % 3 == 0 for t in [7, 11, 15, 19, 23, 27]] == [False, False, True, False, False, True]
assert [t % 3 for t in [7, 11, 15, 19, 23, 27]] == [1, 2, 0, 1, 2, 0]   # remainders: one, two, zero, repeat
assert 4 == 3 + 1
for t in range(7, 500, 4):                                  # each step pushes the remainder up by one (wrapping)
    assert (t + 4) % 3 == (t % 3 + 1) % 3
assert 3 * 4 == 12 and all(b - a == 12 for a, b in zip(hits, hits[1:]))
# where it stops
assert 500 - 15 == 485 and 40 * 12 == 480 <= 485 and 41 * 12 == 492 > 485
assert 15 + 480 == 495 < 500 and 495 + 12 == 507 > 500
assert (495 - 7) % 4 == 0                                    # 495 really is in 7, 11, 15, ...
assert 40 + 1 == 41
# the sum, forwards
assert 15 + 495 == 510 and 510 // 2 == 255
assert 40 * 255 == 10200 and 10200 + 255 == 10455 == 41 * 255 == S(15, 495, 41)
choices3 = [10200, 10455, 10710, 10965, 20910]
assert choices3[1] == 10455
assert 40 * 255 == 10200                                     # 40 terms (fence slip)
assert 42 * 255 == 10710                                     # 42 terms
assert 43 * 255 == 10965                                     # 43 terms
assert 41 * 510 == 20910                                     # forgot the "over two"

# --- Traps ---
# 1: n steps instead of n - 1: 7 + 20 x 4 = 87 is the 21st term
assert 7 + 20 * 4 == 87 == nth(7, 4, 21) and nth(7, 4, 20) == 83
# 2: 4, 7, 10, ..., 31: (31 - 4)/3 = 9 steps -> 10 numbers
assert 31 - 4 == 27 and 27 // 3 == 9 and len(range(4, 32, 3)) == 10 and list(range(4, 32, 3))[-1] == 31
# 3: 2 + 4 + ... + 20: the 1..n shortcut with n = 20 gives 210, wrong; 10 terms, 10 x 22 / 2 = 110
evens = list(range(2, 21, 2))
assert 20 * 21 // 2 == 210 and len(evens) == 10 and 2 + 20 == 22 and 10 * 22 // 2 == 110 == sum(evens)

# --- Pro tip (bank amc_practice_amc8_mixed_template:c1-999, d2, answer 6 = choice index 1) ---
sols = [(a, d) for a in range(-50, 50) for d in range(-20, 21) if sum(seq(a, d, 7)) == 147 and max(seq(a, d, 7)) == 36]
assert sorted(sols) == [(6, 5), (36, -5)] and {min(seq(a, d, 7)) for a, d in sols} == {6}   # either order: smallest is 6
assert 147 // 7 == 21 and 36 - 21 == 15 and 15 // 3 == 5 and 21 - 15 == 6
assert seq(6, 5, 7) == [6, 11, 16, 21, 26, 31, 36]

# --- Short: numbers all come from the long video ---
# short lines (brief.md): staircase 1..5 -> 5 x 6 = 30 -> 15; 1..100 -> 101, 100 times -> 10100 / 2 = 5050; Ex1 7, 11, 15, 19 -> 19 x 4 = 76 -> 83
assert sum(range(1, 6)) == 15 and 5 * 6 == 30 and 30 // 2 == 15
assert 1 + 100 == 101 and 100 * 101 == 10100 and 10100 // 2 == 5050
assert seq(7, 4, 4) == [7, 11, 15, 19] and 20 - 1 == 19 and 19 * 4 == 76 and 7 + 76 == 83 == nth(7, 4, 20)
# all of these numbers are also in the long video (proof1, proof3, says, ex1-solve)

print("all checks pass")
