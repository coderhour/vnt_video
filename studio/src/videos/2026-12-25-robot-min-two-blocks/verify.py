"""Checks every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json
from collections import Counter
from itertools import combinations, groupby
from pathlib import Path

HERE = Path(__file__).resolve().parent


def runs(p):
    return [(d, len(list(g))) for d, g in groupby(p)]


def good_paths(n, least=2):
    out = []
    for c in combinations(range(2 * n), n):
        s = set(c)
        p = ''.join('R' if i in s else 'U' for i in range(2 * n))
        if all(k >= least for _, k in runs(p)):
            out.append(p)
    return out


def splits(n, k, least=2):
    if k == 0:
        return [()] if n == 0 else []
    return [(a,) + r for a in range(least, n + 1) for r in splits(n - a, k - 1, least)]


# --- the question: brute force over all C(16, 8) paths
P = good_paths(8)
assert len(P) == 208
q = [63, 82, 126, 145, 208]
assert q[4] == len(P)

# the splits table
assert [len(splits(8, k)) for k in range(1, 6)] == [1, 5, 6, 1, 0]
assert splits(8, 2) == [(2, 6), (3, 5), (4, 4), (5, 3), (6, 2)]
three = splits(8, 3)
assert sorted(s for s in three if 4 in s) == [(2, 2, 4), (2, 4, 2), (4, 2, 2)]
assert sorted(s for s in three if 4 not in s) == [(2, 3, 3), (3, 2, 3), (3, 3, 2)]
assert splits(8, 4) == [(2, 2, 2, 2)]

# solution 1, each case checked against the brute-force list
by = Counter((sum(d == 'R' for d, _ in runs(p)), sum(d == 'U' for d, _ in runs(p)), p[0]) for p in P)
assert [by[k, k, 'R'] for k in range(1, 5)] == [by[k, k, 'U'] for k in range(1, 5)] == [1, 25, 36, 1]
assert 1 + 25 + 36 + 1 == 63 and 63 * 2 == 126
assert [by[k + 1, k, 'R'] for k in range(1, 4)] == [5, 30, 6] and 5 + 30 + 6 == 41
assert [by[k, k + 1, 'U'] for k in range(1, 4)] == [5, 30, 6]
assert all(by[k + 1, k, 'U'] == by[k, k + 1, 'R'] == 0 for k in range(1, 4))  # one possible start only
assert 41 * 2 == 82 and 126 + 82 == 208 and 63 + 82 == 145

# solution 2: marked corners (a right run turns up)
corners = Counter(p.count('RU') for p in P)
assert [corners[c] for c in range(5)] == [1, 36, 121, 49, 1] and max(corners) == 4
a = [0, 1, 5, 6, 1, 0]
assert [a[i] + a[i + 1] for i in range(5)] == [1, 6, 11, 7, 1]
two = [p for p in P if p.count('RU') == 2]
assert Counter((p[0], p[-1]) for p in two) == {('R', 'U'): 25, ('U', 'U'): 30, ('R', 'R'): 30, ('U', 'R'): 36}
assert [p for p in P if p.count('RU') == 0] == ['U' * 8 + 'R' * 8]

# --- the variant: (6, 6)
V = good_paths(6)
assert len(V) == 34
assert [len(splits(6, k)) for k in range(1, 5)] == [1, 3, 1, 0]
assert 2 * (1 + 9 + 1) == 22 and 2 * (3 * 1 + 1 * 3) == 12 and 22 + 12 == 34
vc = Counter(p.count('RU') for p in V)
assert [vc[c] for c in range(4)] == [1, 16, 16, 1]

# --- example paths in brief.md
def pts(p):
    x = y = 0
    out = [(0, 0)]
    for s in p:
        x, y = x + (s == 'R'), y + (s == 'U')
        out.append((x, y))
    return out


def vertices(p):
    q = pts(p)
    return [q[0]] + [q[i] for i in range(1, len(p)) if p[i] != p[i - 1]] + [q[-1]]


GOOD = 'RRRUURRUUUURRRUU'
assert GOOD in P and [k for _, k in runs(GOOD)] == [3, 2, 2, 4, 3, 2]
assert vertices(GOOD) == [(0, 0), (3, 0), (3, 2), (5, 2), (5, 6), (8, 6), (8, 8)]
BAD = 'RRUUURUUUUURRRRR'
assert BAD not in P and [k for _, k in runs(BAD)] == [2, 3, 1, 5, 5]
assert vertices(BAD) == [(0, 0), (2, 0), (2, 3), (3, 3), (3, 8), (8, 8)]
CORE = 'RRRRUUURRRRUUUUU'
assert CORE in two and vertices(CORE) == [(0, 0), (4, 0), (4, 3), (8, 3), (8, 8)]
FULL = 'UURRRUUURRRUUURR'
assert FULL in two and [k for _, k in runs(FULL)] == [2, 3, 3, 3, 3, 2]
assert vertices(FULL) == [(0, 0), (0, 2), (3, 2), (3, 5), (6, 5), (6, 8), (8, 8)]

# --- script contract
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60, len(lines)
assert set(n.get('captions', {})) <= set(lines)
print('ok:', len(P), len(V), 'lines', len(lines))
