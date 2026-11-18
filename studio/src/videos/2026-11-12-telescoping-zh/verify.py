"""Verify every number in the Telescoping formula video and its short (run: python3 verify.py)."""
from fractions import Fraction as F


def S(lo, hi, f):
    return sum((f(k) for k in range(lo, hi + 1)), F(0))


def nb(k):          # 1 / (k (k+1))
    return F(1, k * (k + 1))


# --- The formula: 1/(k(k+1)) = 1/k - 1/(k+1), any k except 0, -1 (exact, incl. negatives / fractions) ---
for k in [F(n, d) for n in range(-40, 41) for d in range(1, 7)]:
    if k in (0, -1):
        continue
    assert 1 / (k * (k + 1)) == 1 / k - 1 / (k + 1)
# check line (says): k = 2
assert F(1, 2) - F(1, 3) == F(3, 6) - F(2, 6) == F(1, 6) and 2 * 3 == 6

# --- Hook (own): 1/2 + 1/6 + 1/12 + ... + 1/(999*1000): 999 fractions, sum 999/1000 ---
assert [k * (k + 1) for k in (1, 2, 3)] == [2, 6, 12] and 999 * 1000 == 999000
assert len(range(1, 1000)) == 999
assert S(1, 999, nb) == F(999, 1000) == 1 - F(1, 1000)

# --- Proof 1: the strip. k = 3: 12 cells; 1/3 = 4 cells, 1/4 = 3 cells, gap 1 cell = 1/12 ---
assert 3 * 4 == 12 and F(1, 3) == F(4, 12) and F(1, 4) == F(3, 12) and F(4 - 3, 12) == F(1, 12)
# any k: strip of k(k+1) cells; 1/k = k+1 cells, 1/(k+1) = k cells, difference exactly 1 cell
for k in range(1, 200):
    cells = k * (k + 1)
    assert F(1, k) == F(k + 1, cells) and F(1, k + 1) == F(k, cells)
    assert (k + 1) - k == 1 and F(1, k) - F(1, k + 1) == F(1, cells)

# --- Proof 2: dominoes, 1/2 + 1/6 + 1/12 + 1/20 = 1 - 1/5 = 4/5 ---
dominoes = [(F(1, k), F(1, k + 1)) for k in range(1, 5)]          # (plus piece, minus piece)
assert [p - m for p, m in dominoes] == [F(1, 2), F(1, 6), F(1, 12), F(1, 20)]
for (p1, m1), (p2, m2) in zip(dominoes, dominoes[1:]):
    assert m1 == p2                                               # each minus piece cancels the next plus piece
assert dominoes[0][0] - dominoes[-1][1] == 1 - F(1, 5) == F(4, 5)
assert [F(30, 60), F(10, 60), F(5, 60), F(3, 60)] == [F(1, 2), F(1, 6), F(1, 12), F(1, 20)]
assert 30 + 10 + 5 + 3 == 48 and F(48, 60) == F(4, 5)
# general telescoping: sum_{k=a}^{b} 1/(k(k+1)) = 1/a - 1/(b+1)
for a in range(1, 30):
    for b in range(a, 60):
        assert S(a, b, nb) == F(1, a) - F(1, b + 1)
# infinite chain: partial sums 1 - 1/(n+1) -> 1 (never reach it)
for n in range(1, 500):
    assert S(1, n, nb) == 1 - F(1, n + 1) < 1

# --- Example 1 (own, d1, no choices): 1/(4*5) + 1/(5*6) + ... + 1/(19*20) = 1/4 - 1/20 = 1/5 ---
assert S(4, 19, nb) == F(1, 4) - F(1, 20) == F(1, 5)
assert nb(4) == F(1, 4) - F(1, 5) and nb(5) == F(1, 5) - F(1, 6) and nb(19) == F(1, 19) - F(1, 20)
assert F(1, 4) == F(5, 20) and F(5, 20) - F(1, 20) == F(4, 20) == F(1, 5)
assert S(4, 19, nb) != 1 - F(1, 20)          # the "start at one" slip gives 19/20, not 1/5

# --- Example 2 (bank amc_practice_amc10_algebra_template:c4-056, d2; one choice swapped) ---
# 1/T_1 + ... + 1/T_99, T_k = 1 + 2 + ... + k
T = lambda k: sum(range(1, k + 1))
assert [T(k) for k in (1, 2, 3, 4)] == [1, 3, 6, 10] and 1 + 2 == 3 and 3 + 3 == 6
for k in range(1, 300):
    assert 2 * T(k) == k * (k + 1)               # two dot triangles make a k by (k+1) rectangle
    assert F(1, T(k)) == 2 * nb(k) == 2 * (F(1, k) - F(1, k + 1))
assert F(4 * 5, 2) == 10 == T(4)
ans2 = S(1, 99, lambda k: F(1, T(k)))
assert ans2 == 2 * (1 - F(1, 100)) == F(99, 50) and 1 - F(1, 100) == F(99, 100)
# bank choices: 99/100, 49/25, 196/99, 99/50, 2 (correct 99/50). 49/25 has no clean slip story,
# so the video swaps it for 101/50 (adding the last piece). Shown in ascending order:
choices2 = [F(99, 100), F(196, 99), F(99, 50), F(2), F(101, 50)]
assert choices2 == sorted(choices2) and choices2[2] == ans2          # answer C
assert 2 * (1 - F(1, 100)) / 2 == F(99, 100)      # forget the 2 (bank note)
assert 2 * (1 - F(1, 99)) == F(196, 99)           # end on 1/99 instead of 1/100
assert 2 * (1 + F(1, 100)) == F(101, 50)          # add the last piece instead of subtracting
assert all(S(1, n, lambda k: F(1, T(k))) < 2 for n in range(1, 400))   # 2 only if the chain never ends (bank note)

# --- Example 3 (bank amc_practice_amc10_algebra_template:c2-024, d4; numbers simplified: k = 1..9 instead of 1..20) ---
# sum_{k=1}^{9} k / (k^4 + k^2 + 1).  Bank original (k = 1..20) checked too: 210/421.
for k in range(-50, 51):
    assert (k * k + 1) ** 2 == k ** 4 + 2 * k * k + 1                 # almost a perfect square
    assert k ** 4 + k * k + 1 == (k * k + 1) ** 2 - k * k            # one k^2 too many -> difference of squares
    assert (k * k + 1) ** 2 - k * k == (k * k - k + 1) * (k * k + k + 1)
    small, big = k * k - k + 1, k * k + k + 1
    assert big - small == 2 * k and F(big - small, 2) == k           # top k = half of (big - small)
    assert F(big - small, small * big) == F(1, small) - F(1, big)    # splits like before
    assert F(k, small * big) == F(1, 2) * (F(1, small) - F(1, big))
    assert (k + 1) ** 2 - (k + 1) + 1 == big                         # the next small factor = this big factor
    assert (k + 1) ** 2 - (k + 1) + 1 == k * k + 2 * k + 1 - k - 1 + 1
term3 = lambda k: F(k, k ** 4 + k * k + 1)
assert S(1, 20, term3) == F(210, 421)                                # bank's own version
dom3 = [(k * k - k + 1, k * k + k + 1) for k in range(1, 10)]
assert dom3[:3] == [(1, 3), (3, 7), (7, 13)] and dom3[-1] == (73, 91)
assert 9 ** 2 + 9 + 1 == 81 + 9 + 1 == 91
assert [term3(k) for k in (1, 2, 3, 9)] == [F(1, 3), F(2, 21), F(3, 91), F(9, 6643)]   # first two shown on screen (3/91 deliberately not shown)
ans3 = S(1, 9, term3)
assert ans3 == F(1, 2) * (1 - F(1, 91)) == F(45, 91) and 1 - F(1, 91) == F(90, 91)
# bank choices (k to 20): 20/41, 419/840, 210/421, 1/2, 211/421. Scaled to k = 1..9 with the bank's slip stories,
# and 20/41 (no clean story) replaced by "forget the half". Ascending:
choices3 = [F(89, 180), F(45, 91), F(1, 2), F(46, 91), F(90, 91)]
assert choices3 == sorted(choices3) and choices3[1] == ans3          # answer B
assert 89 * 91 < 45 * 180                                            # 89/180 really is the smallest
assert 1 - F(1, 91) == F(90, 91)                                     # forget the half
assert F(1, 2) * (1 - F(1, 90)) == F(89, 180)                        # last bottom 9^2 + 9 = 90 (bank's slip)
assert F(1, 2) * (1 + F(1, 91)) == F(46, 91)                         # add the last piece
assert all(S(1, n, term3) < F(1, 2) for n in range(1, 200))          # 1/2 = never-ending sum (bank note)

# --- Traps ---
# Trap 1: 1/(2*4) is not 1/2 - 1/4 (that is 1/4, twice too big); gap 2 needs a half; gap d needs 1/d
assert F(1, 2 * 4) == F(1, 8) and F(1, 2) - F(1, 4) == F(1, 4) == 2 * F(1, 8)
assert F(1, 2) * (F(1, 2) - F(1, 4)) == F(1, 8)
for d in range(1, 8):
    for k in range(1, 40):
        assert F(1, k * (k + d)) == F(1, d) * (F(1, k) - F(1, k + d))
# Trap 2: 1/(1*3) + 1/(2*4) + 1/(3*5) + 1/(4*6): four survivors 1, 1/2, -1/5, -1/6
gap2 = S(1, 4, lambda k: F(1, k * (k + 2)))
assert gap2 == F(1, 2) * (1 + F(1, 2) - F(1, 5) - F(1, 6)) == F(17, 30)
assert [F(1, 1), F(1, 2), F(1, 5), F(1, 6)] == [F(30, 30), F(15, 30), F(6, 30), F(5, 30)]
assert 30 + 15 - 6 - 5 == 34 and F(34, 30) / 2 == F(17, 30)
assert F(1, 3) + F(1, 8) + F(1, 15) + F(1, 24) == F(17, 30)            # long way agrees
assert gap2 != F(1, 2) * (1 - F(1, 6))                                 # "first and last only" is wrong (5/12)

# Example 1 in the voice: 1/4 = 5/20
assert F(5, 20) - F(1, 20) == F(1, 5)

# Trap 1 strip: 8 cells, 1/2 = 4 cells, 1/4 = 2 cells, gap 2 cells = 2/8 (twice 1/8)
assert F(1, 2) == F(4, 8) and F(1, 4) == F(2, 8) and F(4 - 2, 8) == 2 * F(1, 8)
# Short hook strip (k = 2 from the says check): 6 cells, 1/2 = 3 cells, 1/3 = 2 cells, gap 1 cell
assert F(1, 2) == F(3, 6) and F(1, 3) == F(2, 6) and F(1, 6) == F(1, 2 * 3)

# --- Short: only long-video numbers (strip 12 cells: 4 - 3 = 1; dominoes 4/5; Example 1: 1/4 - 1/20 = 1/5) ---
assert F(4, 12) - F(3, 12) == F(1, 12) and 1 - F(1, 5) == F(4, 5) and F(1, 4) - F(1, 20) == F(1, 5)

# Figure H bar (brief): piece n ends at x = 160 + 1600 * n/(n+1)
xs = [160 + 1600 * S(1, n, nb) for n in range(1, 7)]
assert [round(float(x), 1) for x in xs] == [960.0, 1226.7, 1360.0, 1440.0, 1493.3, 1531.4]
assert 160 + 1600 * F(999, 1000) == F(17584, 10)

print("all checks pass")
