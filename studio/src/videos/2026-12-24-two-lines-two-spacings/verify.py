"""verify.py: 2026-12-24-two-lines-two-spacings (amc_practice_amc8_geometry_template:c1-317)."""
from itertools import combinations
from collections import Counter

def area2(a, b, c):
    return abs((b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0]))

def study(n_top, gap_top, n_bot, gap_bot, h, area, shift=0):
    top = [(i*gap_top, h) for i in range(n_top)]
    bot = [(shift + i*gap_bot, 0) for i in range(n_bot)]
    tris = [t for t in combinations(top + bot, 3) if area2(*t)]
    on_top = lambda t: sum(p in top for p in t)
    win = [t for t in tris if area2(*t) == 2*area]
    gaps = lambda row: Counter(b[0]-a[0] for a, b in combinations(row, 2))
    return dict(tris=tris, win=len(win), top=sum(on_top(t) == 2 for t in win), bot=sum(on_top(t) == 1 for t in win),
                gt=gaps(top), gb=gaps(bot), kinds={on_top(t) for t in tris})

choices = [8, 12, 16, 20, 24]
for shift in (-3, -1.5, 0, 2):                       # sideways position of the bottom line never matters
    m = study(4, 1, 4, 2, 4, 4, shift)
    assert m['win'] == 20 == choices[3]
    assert m['kinds'] == {1, 2}                      # two corners on one line, one on the other
    assert (m['top'], m['bot']) == (8, 12)
# base must be 2: area = half * base * 4 = 2 * base
assert [b for b in range(1, 7) if b*4/2 == 4] == [2]
# sol2: sorted bases and their areas (gap: how many pairs)
assert m['gt'] == {1: 3, 2: 2, 3: 1} and [2*g for g in sorted(m['gt'])] == [2, 4, 6]
assert m['gb'] == {2: 3, 4: 2, 6: 1} and [2*g for g in sorted(m['gb'])] == [4, 8, 12]
assert m['gt'][2] + m['gb'][2] == 5 and 5*4 == 20
# the good top bases are dots 1-3 and 2-4
assert [(i, j) for i, j in combinations(range(1, 5), 2) if j-i == 2] == [(1, 3), (2, 4)]
# traps as spoken
assert m['top'] == choices[0] and m['bot'] == choices[1]
assert (2 + 2)*4 == choices[2] and m['gb'][2] == 3
assert m['gt'][1] == m['gb'][2] == 3 and (m['gt'][1] + m['gb'][2])*4 == choices[4]
assert area2((0, 4), (1, 4), (0, 0)) == 2*2   # top neighbors: base 1, area 2
# variant: lines 6 apart, top 6 dots gap 1, bottom 3 dots gap 3, area 9
for shift in (-2, 0, 1.5):
    v = study(6, 1, 3, 3, 6, 9, shift)
    assert v['win'] == 21 and (v['top'], v['bot']) == (9, 12)
assert [b for b in range(1, 7) if b*6/2 == 9] == [3]
assert [i for i, j in combinations(range(1, 7), 2) if j-i == 3] == [1, 2, 3] and v['gb'][3] == 2
print('main 20 (D), variant 21 OK')
