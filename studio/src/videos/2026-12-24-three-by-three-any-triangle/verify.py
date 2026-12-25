"""verify.py: 2026-12-24-three-by-three-any-triangle (amc_practice_amc8_counting_template:c1-389)."""
from itertools import combinations
from collections import Counter

flat = lambda a, b, c: (b[0]-a[0])*(c[1]-a[1]) == (b[1]-a[1])*(c[0]-a[0])

def kind(t):
    if len({p[1] for p in t}) == 1: return 'row'
    if len({p[0] for p in t}) == 1: return 'col'
    return 'slant'

def count(pts):
    tr = list(combinations(pts, 3)); fl = [t for t in tr if flat(*t)]
    return len(tr), fl, len(tr)-len(fl)

grid = lambda rows, cols: [(x, y) for y in range(rows) for x in range(cols)]
P = grid(3, 3)
allg, fl, ans = count(P)
k = Counter(map(kind, fl))
choices = [72, 76, 78, 80, 84]
assert ans == 76 == choices[1]
assert 9*8*7 == 504 and 504//(3*2*1) == 84 == allg
assert k == {'row': 3, 'col': 3, 'slant': 2} and len(fl) == 8
for t in fl:                                                # slants: one dot per row, step one across
    if kind(t) == 'slant':
        s = sorted(t, key=lambda p: p[1])
        assert [p[1] for p in s] == [0, 1, 2] and abs(s[1][0]-s[0][0]) == abs(s[2][0]-s[1][0]) == 1
assert 2*2 + 1 == 5 > 3                                     # step of two across needs five columns
# sol2: sort by rows used
shape = lambda t: tuple(sorted(Counter(p[1] for p in t).values()))
allc = Counter(shape(t) for t in combinations(P, 3)); good = Counter(shape(t) for t in combinations(P, 3) if not flat(*t))
assert allc == {(3,): 3, (1, 2): 54, (1, 1, 1): 27} and good == {(1, 2): 54, (1, 1, 1): 22}
assert all(len([p for p in P if p[1] != r]) == 6 and len(list(combinations([p for p in P if p[1] == r], 2))) == 3 for r in range(3))
assert 3*3*6 == 54 and 27 - 3 - 2 == 22 and 22 + 54 == 76
# traps as spoken
assert allg == choices[4]
assert allg - k['row'] - k['col'] == choices[2] == 78
mid = [t for t in fl if (1, 1) in t]
assert len(mid) == 4 and allg - len(mid) == choices[3] == 80
short = [(a, b) for a, b in combinations(P, 2) if abs(a[0]-b[0]) == abs(a[1]-b[1]) == 1 and (1, 1) not in (a, b)]
assert len(short) == 4 and allg - len(fl) - len(short) == choices[0] == 72
mids = {(1, 0), (0, 1), (2, 1), (1, 2)}
for a, b in short:                                          # joins the middles of two sides, holds only 2 dots
    assert {a, b} <= mids and [p for p in P if flat(a, b, p)] == sorted([a, b], key=P.index)
# variant: no middle dot
vt, vf, va = count([p for p in P if p != (1, 1)])
assert vt == 56 == 8*7*6//6 and va == 52 and Counter(map(kind, vf)) == {'row': 2, 'col': 2}
assert {t[0][1] for t in vf if kind(t) == 'row'} == {0, 2} and {t[0][0] for t in vf if kind(t) == 'col'} == {0, 2}
print('main 76 (B), variant', va, 'OK')
