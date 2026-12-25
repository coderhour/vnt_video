"""Six coin flips, no side three times in a row (question c2-752): brute force + every number the narration states. Run: python3 verify.py"""
from fractions import Fraction as Fr
from itertools import groupby, product


def runs(s):
    return tuple(len(list(g)) for _, g in groupby(s))


def outs(n):
    return [''.join(p) for p in product('HT', repeat=n)]


def good(n):
    return [s for s in outs(n) if max(runs(s)) < 3]


a = [len(good(n)) for n in range(1, 8)]
assert a == [2, 4, 6, 10, 16, 26, 42] and all(a[i] == a[i - 1] + a[i - 2] for i in range(2, 7))
G = good(6)
p = Fr(len(G), 64)
choices = [Fr(11, 32), Fr(3, 8), Fr(13, 32), Fr(7, 16), Fr(1, 2)]
assert len(outs(6)) == 2 ** 6 == 64 and p == Fr(26, 64) == Fr(13, 32) and choices.index(p) == 2  # C

# On-screen examples (brief.md)
assert 'HTTHHT' in G and runs('THHHTT') == (1, 3, 2) and runs('HTTTHH') == (1, 3, 2) and runs('HHTHHT') == (2, 1, 2, 1)
# Three flips: ending in a single (4) or a double (2); only HHH and TTT are missing
g3 = good(3)
assert sum(runs(s)[-1] == 1 for s in g3) == 4 and sum(runs(s)[-1] == 2 for s in g3) == 2
assert set(outs(3)) - set(g3) == {'HHH', 'TTT'}

# Solution 2: block patterns by number of doubles
pats = {runs(s) for s in G}
by = [sum(q.count(2) == k for q in pats) for k in range(4)]
assert by == [1, 5, 6, 1] and 4 * 3 == 12 and 12 // 2 == 6 and sum(by) == 13 and 2 * 13 == 26
assert all(len(q) == 6 - q.count(2) for q in pats)

# Traps, as spoken
assert Fr(1, 2) == choices[4]                                                                  # E: a fifty-fifty guess
assert Fr(sum(runs(s).count(2) != 0 for s in G), 64) == choices[1]                             # B: no-doubles pattern forgotten
assert Fr(sum(runs(s).count(2) not in (0, 3) for s in G), 64) == choices[0]                    # A: all-doubles forgotten as well
assert Fr(len(set(G) | {'HHHHHH', 'TTTTTT'}), 64) == choices[3] == Fr(28, 64)                   # D: all heads and all tails let in

# Variant: seven flips
assert len(outs(7)) == 128 and 16 + 26 == 42 == len(good(7)) and Fr(42, 128) == Fr(21, 64)
print('ok: answer', p, 'variant', Fr(42, 128))
