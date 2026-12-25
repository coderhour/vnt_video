"""Verify c2-567: king paths (right, up, diagonal) across a 4 by 4 board, by listing every trip."""
from collections import Counter
from itertools import product
from math import comb, factorial

STEP = {'R': (1, 0), 'U': (0, 1), 'D': (1, 1)}


def trips(w, h):
    out, stack = [], [((0, 0), '')]
    while stack:
        (x, y), s = stack.pop()
        if (x, y) == (w-1, h-1): out.append(s); continue
        for m, (a, b) in STEP.items():
            if x+a < w and y+b < h: stack.append(((x+a, y+b), s+m))
    return out


def board(w, h):
    g = [[1]*w for _ in range(h)]
    for y in range(1, h):
        for x in range(1, w):
            g[y][x] = g[y][x-1] + g[y-1][x] + g[y-1][x-1]
    return g


choices = [20, 27, 48, 63, 64]
T = trips(4, 4); g = board(4, 4)
assert len(T) == len(set(T)) == 63 == choices[3] == g[3][3]
assert all(g[y][x] == len(trips(x+1, y+1)) for x in range(4) for y in range(4))
assert g == [[1, 1, 1, 1], [1, 3, 5, 7], [1, 5, 13, 25], [1, 7, 25, 63]]      # rows from the bottom
assert (1+1+1, 3+1+1, 5+1+1) == (3, 5, 7) and (1+3+1, 5+5+3, 13+7+5, 25+25+13) == (5, 13, 25, 63)
assert all(g[y][x] == g[x][y] for x in range(4) for y in range(4))
# solution 2
by = Counter(t.count('D') for t in T)
assert by == {0: 20, 1: 30, 2: 12, 3: 1}
assert 6*5*4//6 == comb(6, 3) == 20 and 5*(factorial(4)//4) == 5*6 == 30 and 4*3 == 12 and 20+30+12+1 == 63
assert {len(t) for t in T if t.count('D') == 0} == {6}
assert all(Counter(t) == Counter('DRRUU') for t in T if t.count('D') == 1)
assert all(Counter(t) == Counter('DDRU') for t in T if t.count('D') == 2)
four = {t.replace('D', '') for t in T if t.count('D') == 1}
assert len(four) == 6 == 4*3//2 and all(sum(t.replace('D', '') == f for t in T if t.count('D') == 1) == 5 for f in four)
# only one way along the two edges, and only by one kind of move
assert all(trips(x, 1) == ['R'*(x-1)] and trips(1, x) == ['U'*(x-1)] for x in range(2, 5))
# traps
assert sum('D' not in t for t in T) == 20 == choices[0]
assert len(list(product('RUD', repeat=3))) == 3**3 == 27 == choices[1]
assert {len(t) for t in T} == {3, 4, 5, 6}
assert 4**3 == 64 == choices[4] and len(STEP) == 3
assert all(v % 2 for r in g for v in r) and choices[2] % 2 == 0 and choices[4] % 2 == 0
# variant: 5 wide, 3 tall
v = board(5, 3)
assert v[1] == [1, 3, 5, 7, 9] and v[2] == [1, 5, 13, 25, 41] and len(trips(5, 3)) == 41
assert (1+3+1, 5+5+3, 13+7+5, 25+9+7) == (5, 13, 25, 41)
print('OK', len(T), v[2][-1])
