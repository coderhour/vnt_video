"""verify.py for 2026-12-14-heads-need-tails (amc_practice_amc8_counting_template:c1-914).
Every number spoken in narration.json is recomputed here by brute force."""
from fractions import Fraction as F
from itertools import product, combinations


def rows(n):
    return [''.join(r) for r in product('HT', repeat=n)]


def good(r, k=1):
    # every head followed right away by k tails
    return all(r[i + 1:i + 1 + k] == 'T' * k for i, c in enumerate(r) if c == 'H')


def no_hh(r):
    return 'HH' not in r


N = 5
R = rows(N)
assert len(R) == 2 ** 5 == 32                                      # asked L1
G = [r for r in R if good(r)]
assert len(G) == 8
assert 'TTTTT' in G                                                # hook: pass with no heads
assert F(len(G), 32) == F(1, 4)
choices = [F(5, 32), F(3, 16), F(1, 4), F(13, 32), F(1, 2)]
assert choices.index(F(len(G), 32)) == 2                           # correct_index 2, "Choice C"

# sol1: every good row ends in T; blocks T (1) and HT (2)
assert all(r.endswith('T') for r in G)


def tilings(n, big):
    """rows built from 'T' and big block, grouped by number of big blocks"""
    out = {}
    L = len(big)
    for k in range(n // L + 1):
        singles = n - L * k
        nblocks = k + singles
        cnt = 0
        for pos in combinations(range(nblocks), k):
            s = ''.join(big if i in pos else 'T' for i in range(nblocks))
            assert len(s) == n
            cnt += 1
        out[k] = (nblocks, cnt)
    return out


t = tilings(5, 'HT')
assert t == {0: (5, 1), 1: (4, 4), 2: (3, 3)}                     # 1 row; 4 blocks/4 rows; 3 blocks/3 rows
assert 2 * 3 > 5                                                   # three glued blocks need six flips
by_k = {}
for r in G:
    by_k[r.count('H')] = by_k.get(r.count('H'), 0) + 1
assert by_k == {0: 1, 1: 4, 2: 3}
assert 1 + 4 + 3 == 8

# sol2: counts for 1..5 flips
cnt = [len([r for r in rows(n) if good(r)]) for n in range(1, 6)]
assert cnt == [1, 2, 3, 5, 8]
assert [r for r in rows(1) if good(r)] == ['T']
assert sorted(r for r in rows(2) if good(r)) == ['HT', 'TT']
assert 1 + 2 == 3 and 2 + 3 == 5 and 3 + 5 == 8
# starts with single T -> good row 1 shorter; starts with HT -> good row 2 shorter
for n in range(3, 6):
    gn = [r for r in rows(n) if good(r)]
    assert len([r for r in gn if r[0] == 'T']) == cnt[n - 2]
    assert len([r for r in gn if r.startswith('HT')]) == cnt[n - 3]
    assert all(r[0] == 'T' or r.startswith('HT') for r in gn)

# traps
nohh = [r for r in R if no_hh(r)]
assert len(nohh) == 13 and F(13, 32) == choices[3]                # D: only banned HH
assert len([r for r in nohh if r.endswith('H')]) == 5             # five of them end in heads
assert len(nohh) - 5 == 8
assert sorted(r for r in nohh if r.endswith('H')) == sorted(['TTTTH', 'HTTTH', 'THTTH', 'TTHTH', 'HTHTH'])
endT = [r for r in R if r.endswith('T')]
assert len(endT) == 16 and F(16, 32) == choices[4]                # E: only checked last flip
assert 'HHTTT' in endT and not good('HHTTT')
assert cnt[3] == 5 and F(5, 32) == choices[0]                     # A: table one row early (four flips)
assert 1 + 4 + 1 == 6 and F(6, 32) == F(3, 16) == choices[1]      # B: only one two-block row
assert len([r for r in G if r.count('H') == 2]) == 3

# variant: 7 flips, every head followed right away by TWO tails
V = [r for r in rows(7) if good(r, 2)]
tv = tilings(7, 'HTT')
assert tv == {0: (7, 1), 1: (5, 5), 2: (3, 3)}
assert 3 * 3 > 7                                                   # three blocks need nine flips
assert len(V) == 1 + 5 + 3 == 9
assert 2 ** 7 == 128
assert F(len(V), 128) == F(9, 128)
print('all checks pass: answer 1/4 (choice C, index 2); variant 9/128')
