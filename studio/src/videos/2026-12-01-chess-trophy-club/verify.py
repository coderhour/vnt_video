"""verify.py for 2026-12-01-chess-trophy-club (amc_practice_amc8_counting_template:c1-354).
10-player round robin, no ties: most players with >= 6 wins each. Answer 7 (index 2).
Brute force: enumerate every valid score sequence (Landau's theorem), cross-checked against
exhaustive tournaments for small n; then build the explicit schedules used on screen."""
import itertools
from math import comb
from fractions import Fraction as F

CHOICES = [5, 6, 7, 8, 9]
CORRECT_INDEX = 2

def all_tournament_scores(n):
    pairs = list(itertools.combinations(range(n), 2))
    seen = set()
    for bits in range(1 << len(pairs)):
        s = [0] * n
        for i, (a, b) in enumerate(pairs):
            s[a if bits >> i & 1 else b] += 1
        seen.add(tuple(sorted(s)))
    return seen

def landau_scores(n):
    out = set()
    def rec(seq, total, lo):
        j = len(seq)
        if j == n:
            if total == comb(n, 2):
                out.add(tuple(seq))
            return
        for v in range(lo, n):
            if total + v >= comb(j + 1, 2):
                rec(seq + [v], total + v, v)
    rec([], 0, 0)
    return out

for n in range(1, 7):  # Landau enumeration == exhaustive tournaments
    assert landau_scores(n) == all_tournament_scores(n), n

def best(n, w):
    return max(sum(1 for x in s if x >= w) for s in landau_scores(n))

ans = best(10, 6)
assert ans == 7 and CHOICES[CORRECT_INDEX] == ans
var = best(9, 6)
assert var == 5

# explicit schedule: 7-ring each beats next 3, all beat 3 others; others rock-paper-scissors
def check_build(n, k, inside_step, w):
    win = {}
    for i in range(k):
        for d in range(1, inside_step + 1):
            win[frozenset((i, (i + d) % k))] = i
        for o in range(k, n):
            win[frozenset((i, o))] = i
    rest = list(range(k, n))
    for a, b in itertools.combinations(rest, 2):
        if frozenset((a, b)) not in win:
            win[frozenset((a, b))] = a if (rest.index(b) - rest.index(a)) % len(rest) <= len(rest) // 2 else b
    assert len(win) == comb(n, 2), "every game has exactly one winner"
    s = [sum(1 for g, v in win.items() if v == p) for p in range(n)]
    assert all(s[p] >= w for p in range(k)), s
    return s
s = check_build(10, 7, 3, 6)
assert s[:7] == [6] * 7 and s[7:] == [1, 1, 1]          # "each beats one of the others"
assert sum(s) == 45
sv = check_build(9, 5, 2, 6)
assert sv[:5] == [6] * 5

# spoken numbers -- main
assert comb(10, 2) == 45
assert 10 - 1 == 9 and 9 - 6 == 3                      # nine games, at most three losses
assert comb(8, 2) == 8 * 7 // 2 == 28                  # 28 games inside a group of 8
assert 8 * 3 == 24 and 28 > 24                         # only 24 loss spots
assert comb(9, 2) == 36 > 9 * 3 == 27 and comb(10, 2) == 45 > 10 * 3 == 30  # 9, 10 worse
assert comb(7, 2) == 21 == 7 * 3                       # seven: exactly enough
assert 3 + 3 == 6                                       # ring wins + outside wins
# solution 2: weakest member of a group of 8
assert F(28, 8) == F(7, 2)                              # three and a half each
assert 3 + (10 - 8) == 5 and 5 < 6                      # three inside + two outside = five
assert F(21, 7) == 3 and 3 + 3 == 6                     # seven passes the same test
# no group of size k>=8 passes the weakest-player test; 7 does
for k in range(1, 11):
    weakest = comb(k, 2) // k + (10 - k)                # floor(avg inside) + all outside
    assert (weakest >= 6) == (k <= 7), k
# traps (as spoken)
assert 10 // 2 == 5                                     # A: only half above average
assert best(10, 6) > 6                                  # B: six possible but not most
assert F(45, 6) == F(15, 2)                             # D: 45/6 = 7.5 rounded up -> 8
assert -(-45 // 6) == 8
assert 8 * 6 == 48 > 45                                 # D: 48 wins > 45 games
assert 9 * 6 == 54 > 45                                 # E: 54 wins
assert best(10, 6) >= 5 and best(10, 6) >= 6            # five and six both possible
# variant: 9 players, six wins
assert 9 - 1 == 8 and 8 - 6 == 2                        # eight games, two losses
assert comb(6, 2) == 15 > 6 * 2 == 12                   # six: too many
assert comb(5, 2) == 10 == 5 * 2                        # five: fits
assert 2 + 4 == 6                                       # ring of five + four others
assert comb(9, 2) == 36 and 36 // 6 == 6                # total-wins shortcut says six
print("OK: answer", ans, "variant", var)
