"""Checks for 2026-12-21-diagonal-step-paths (amc_practice_amc10_mock_test_template:c4-086).

Paths (0,0) -> (5,5), steps R=(1,0), U=(0,1), D=(1,1), never above y = x (touching allowed).
"""
from math import comb

STEPS = {'R': (1, 0), 'U': (0, 1), 'D': (1, 1)}
CHOICES = [42, 197, 325, 394, 1683]
CORRECT_INDEX = 3


def all_paths(n, m):
    out = []

    def go(x, y, p):
        if (x, y) == (n, m):
            out.append(p)
            return
        for c, (a, b) in STEPS.items():
            if x + a <= n and y + b <= m:
                go(x + a, y + b, p + c)
    go(0, 0, '')
    return out


def points(p):
    x = y = 0
    pts = [(0, 0)]
    for c in p:
        a, b = STEPS[c]
        x += a
        y += b
        pts.append((x, y))
    return pts


def ok(p, blocked=()):
    return all(y <= x and (x, y) not in blocked for x, y in points(p))


# --- brute force answer
paths = all_paths(5, 5)
good = [p for p in paths if ok(p)]
assert len(good) == 394
assert CHOICES[CORRECT_INDEX] == 394

# --- Solution 1: the counting table (each point = left + below + lower-left, 0 above the line)
def table(n, m, blocked=()):
    T = {}
    for y in range(m + 1):
        for x in range(n + 1):
            if y > x or (x, y) in blocked:
                T[x, y] = 0
            elif (x, y) == (0, 0):
                T[x, y] = 1
            else:
                T[x, y] = T.get((x - 1, y), 0) + T.get((x, y - 1), 0) + T.get((x - 1, y - 1), 0)
    return T

T = table(5, 5)
rows = {y: [T[x, y] for x in range(y, 6)] for y in range(6)}
assert rows[0] == [1, 1, 1, 1, 1, 1]
assert rows[1] == [2, 4, 6, 8, 10]
assert rows[2] == [6, 16, 30, 48]
assert rows[3] == [22, 68, 146]
assert rows[4] == [90, 304]
assert rows[5] == [394]
# the sums spoken in the narration
assert 0 + 1 + 1 == 2 and 2 + 1 + 1 == 4
assert 4 + 2 == 6 == T[2, 2]
assert 6 + 6 + 4 == 16 and 16 + 8 + 6 == 30 and 30 + 10 + 8 == 48
assert 16 + 6 == 22 and 22 + 30 + 16 == 68 and 68 + 48 + 30 == 146
assert 68 + 22 == 90 and 90 + 146 + 68 == 304 and 304 + 90 == 394
# along the line: 1, 2, 6, 22, 90, 394 (large Schroeder numbers)
assert [T[k, k] for k in range(6)] == [1, 2, 6, 22, 90, 394]
# every table cell agrees with brute force
for x in range(6):
    for y in range(x + 1):
        assert T[x, y] == sum(1 for p in all_paths(x, y) if ok(p)), (x, y)

# --- Solution 2: sort by the number of diagonal steps d
cat = [1, 1, 2, 5, 14, 42]  # right/up paths under the line to (k,k)
T2 = {}
for y in range(6):
    for x in range(6):
        T2[x, y] = 0 if y > x else (1 if (x, y) == (0, 0) else T2.get((x - 1, y), 0) + T2.get((x, y - 1), 0))
assert [T2[k, k] for k in range(6)] == cat
groups = {}
for d in range(6):
    k = 5 - d                    # k rights and k ups
    steps = 10 - d               # d diagonals + 2k others
    groups[d] = comb(steps, d) * cat[k]
    assert groups[d] == sum(1 for p in good if p.count('D') == d), d
assert groups == {5: 1, 4: 15, 3: 70, 2: 140, 1: 126, 0: 42}
assert comb(6, 4) == 15 and comb(7, 3) == 35 and 35 * 2 == 70
assert comb(8, 2) == 28 and 28 * 5 == 140 and comb(9, 1) == 9 and 9 * 14 == 126
assert 1 + 15 + 70 + 140 + 126 + 42 == 394
# removing diagonals keeps y - x of every remaining point, so the rest is a valid R/U path
for p in good:
    q = p.replace('D', '')
    assert all(y <= x for x, y in points(q))

# --- example paths shown in "asked"
assert ok('DDDDD') and ok('RRDURUDU') and points('RRDURUDU')[-1] == (5, 5)
assert not ok('U' + 'R' * 5 + 'U' * 4)

# --- traps
assert sum(1 for p in good if 'D' not in p) == 42                     # A: no diagonal steps
assert len(paths) == 1683                                             # E: ignore the line
assert sum(1 for p in paths if ok(p)) == 394
banned_on_line = [p for p in good
                  if all(not (c == 'D' and q[0] == q[1]) for c, q in zip(p, points(p)))]
assert len(banned_on_line) == 197 == 394 // 2                         # B: no diagonal along the line
# C: 325 matches none of the natural miscounts we tried
for v in (42, 197, 394, 1683, 90, 352):
    assert v != 325

# --- variant: (0,0) -> (4,4), same steps, same line, puddle at (2,2)
blk = {(2, 2)}
var_brute = sum(1 for p in all_paths(4, 4) if ok(p, blk))
V = table(4, 4, blk)
assert V[4, 4] == var_brute == 54
assert [V[x, 1] for x in range(1, 5)] == [2, 4, 6, 8]
assert V[2, 2] == 0 and V[3, 2] == 0 + 6 + 4 == 10 and V[4, 2] == 10 + 8 + 6 == 24
assert V[3, 3] == 10 and V[4, 3] == 10 + 24 + 10 == 44 and V[4, 4] == 44 + 10 == 54
assert table(4, 4)[4, 4] == 90  # without the puddle
assert 54 not in CHOICES

# --- trap E card: the same table with NO zeros (line ignored), top row shown on screen
FULL = {}
for y in range(6):
    for x in range(6):
        FULL[x, y] = 1 if x == 0 or y == 0 else FULL[x - 1, y] + FULL[x, y - 1] + FULL[x - 1, y - 1]
assert [FULL[x, 5] for x in range(6)] == [1, 11, 61, 231, 681, 1683]
assert FULL[5, 5] == len(paths) == 1683

print('all checks passed: answer 394 (choice D), variant 54')
