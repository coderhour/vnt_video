"""Check: cover a 2x8 board with dominoes and L pieces (amc10 mixed c4-080), every number shown."""
import json
from functools import lru_cache
from pathlib import Path

STAND, LIE = [(0, 0), (1, 0)], [(0, 0), (0, 1)]
BOX = [(0, 0), (0, 1), (1, 0), (1, 1)]
L = [[p for p in BOX if p != gone] for gone in BOX]
ALL = [STAND, LIE] + L


def brute(cells, shapes):
    """Count exact covers of `cells` ((row, col), row 0 = top) by translates of `shapes`."""
    cells = frozenset(cells)

    @lru_cache(None)
    def go(left):
        if not left:
            return 1
        r0, c0 = min(left, key=lambda p: (p[1], p[0]))
        total = 0
        for sh in shapes:
            for r, c in sh:  # any cell of the piece may sit on the first empty cell
                pts = frozenset((a + r0 - r, b + c0 - c) for a, b in sh)
                if pts <= left:
                    total += go(left - pts)
        return total

    return go(cells)


def board(n):
    return [(r, c) for r in range(2) for c in range(n)]


# Question: choices, correct_index 3 -> 258
choices = [34, 117, 234, 258, 280]
f = [brute(board(n), ALL) for n in range(9)]
assert f == [1, 1, 2, 5, 11, 24, 53, 117, 258] and choices[3] == f[8]
assert len(board(8)) == 16 and len(L) == 4

# Solution 1: first piece on the top-left square
rest = lambda sh: brute(set(board(8)) - set(sh), ALL)
assert rest(STAND) == f[7]
assert rest(LIE) == f[6]  # a lying domino forces its lying twin
assert [rest(sh) for sh in L if (0, 0) in sh and (1, 0) in sh] == [44, 44]  # two good L's
assert rest([(0, 0), (0, 1), (1, 1)]) == 0  # third L traps the square below


def unbroken(n):
    """Covers of 2 x n with no straight cut from top to bottom."""
    return f[n] - sum(unbroken(k) * f[n - k] for k in range(1, n))


assert [unbroken(w) for w in range(1, 9)] == [1, 1, 2, 2, 2, 2, 2, 2]  # zigzags 3..8 long, two of each


def zigzag(w):
    """The one drawn in brief.md; its mirror twin swaps the rows."""
    end = (w - 3) % 2  # row 0/1 of the bump's opposite, alternates with each lying domino
    mids = [[(1 - i % 2, 1 + i), (1 - i % 2, 2 + i)] for i in range(w - 3)]
    return [[(0, 0), (1, 0), (0, 1)]] + mids + [[(1 - end, w - 2), (0, w - 1), (1, w - 1)]]


for w in range(3, 9):
    assert sorted(p for t in zigzag(w) for p in t) == sorted(board(w))

left = [0, 0] + [sum(f[:n - 2]) for n in range(2, 9)]
assert left[1:] == [0, 0, 1, 2, 4, 9, 20, 44]
for n in range(2, 9):
    assert f[n] == f[n - 1] + f[n - 2] + 2 * left[n]
assert 2 + 1 + 2 * 1 == 5 and 5 + 2 + 2 * (1 + 1) == 11 and 11 + 5 + 2 * (2 + 1 + 1) == 24
assert 5 + 2 + 1 + 1 == 9 and 24 + 11 + 18 == 53 and 9 + 11 == 20 and 53 + 24 + 2 * 20 == 117
assert 20 + 24 == 44 and 2 * 44 == 88 and 117 + 53 + 88 == 258

# Solution 2: bumpy m = flat 2 x m plus one extra square on the left
g = [brute([(0, -1)] + board(m), ALL) for m in range(7)]
assert g == [0, 1, 2, 4, 9, 20, 44]
assert g == [brute([(1, -1)] + board(m), ALL) for m in range(7)]
for m in range(1, 7):
    assert g[m] == g[m - 1] + f[m - 1]
for n in range(2, 9):
    assert f[n] == f[n - 1] + f[n - 2] + 2 * g[n - 2]

# Traps. A dominoes only, B the 2 x 7 board, C doubles 117 and forgets 24, E matches no count here.
dominoes = [brute(board(n), [STAND, LIE]) for n in range(1, 9)]
assert dominoes == [1, 2, 3, 5, 8, 13, 21, 34] and dominoes[-1] == choices[0]
assert f[7] == choices[1] and 2 * 117 == choices[2]
assert f[8] - f[7] == 117 + 24 == 117 - 24 + 2 * (44 - 20) and 234 + 24 == 258
assert all(f[n] == 2 * f[n - 1] + f[n - 3] for n in range(3, 9))
assert 280 > 258

# Variant: 2 x 7, every domino stands -> 23
v = [brute(board(n), [STAND] + L) for n in range(8)]
assert v == [1, 1, 1, 3, 5, 7, 13, 23] and 23 not in choices
assert all(v[n] == v[n - 1] + 2 * v[n - 3] for n in range(3, 8))
assert (1 + 2 * 1, 3 + 2 * 1, 5 + 2 * 1, 7 + 2 * 3, 13 + 2 * 5) == (3, 5, 7, 13, 23)

# Script limits
scenes = json.loads((Path(__file__).parent / "narration.json").read_text())["scenes"]
lines = [x for s in scenes for x in s["lines"]]
assert len(lines) <= 58 and max(map(len, lines)) <= 98, (len(lines), [x for x in lines if len(x) > 98])
print("ok", len(lines), "lines")
