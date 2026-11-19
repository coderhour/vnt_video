"""Verify c1-831: cover a 3x5 board with 1x1 and 2x2 squares (same-size tiles look alike)."""
import json
from functools import lru_cache
from itertools import combinations
from math import comb

BANK = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_counting_template.json"


def tilings(rows, cols):
    """Brute force: list every covering as a frozenset of 2x2 top-left corners (1x1s fill the rest)."""
    out = []

    def rec(filled, bigs):
        for r in range(rows):
            for c in range(cols):
                if (r, c) not in filled:
                    # first empty cell (row-major): a 1x1 here, or a 2x2 with this as its top-left
                    rec(filled | {(r, c)}, bigs)
                    cells = {(r, c), (r + 1, c), (r, c + 1), (r + 1, c + 1)}
                    if r + 1 < rows and c + 1 < cols and not (cells & filled):
                        rec(filled | cells, bigs | {(r, c)})
                    return
        out.append(frozenset(bigs))

    rec(frozenset(), frozenset())
    assert len(set(out)) == len(out)
    return out


def f(n):  # recursion on columns: f(n) = f(n-1) + 2 f(n-2)
    a, b = 1, 1  # f(0), f(1)
    if n == 0:
        return 1
    for _ in range(n - 1):
        a, b = b, b + 2 * a
    return b


def cases(cols):
    """k big squares: choose k start columns with gaps >= 2 (C(cols-k, k)), each top or bottom (2^k)."""
    return {k: comb(cols - k, k) * 2**k for k in range(cols // 2 + 1)}


# --- the question --------------------------------------------------------
T = tilings(3, 5)
ans = len(T)
assert ans == 21
q = next(q for q in json.load(open(BANK))["questions"] if q["id"] == "c1-831")
choices = [int(c.strip("\\()")) for c in q["choices"]]
assert choices == [8, 11, 16, 21, 43], choices
assert choices[q["correct_index"]] == ans == 21
print("answer:", ans, "= choice", "ABCDE"[q["correct_index"]])

# Solution 1: cases by number of big squares
by_k = {}
for t in T:
    by_k[len(t)] = by_k.get(len(t), 0) + 1
assert by_k == {0: 1, 1: 8, 2: 12} == {k: v for k, v in cases(5).items() if v}, by_k
# one big square: 4 start columns x top/bottom
one = [t for t in T if len(t) == 1]
assert sorted({c for t in one for (_, c) in t}) == [0, 1, 2, 3]
assert sorted({r for t in one for (r, _) in t}) == [0, 1]
# two big squares: start-column pairs (1,3),(1,4),(2,4) (1-based), each 2x2 top/bottom choices
two = [t for t in T if len(t) == 2]
pairs = sorted({tuple(sorted(c + 1 for (_, c) in t)) for t in two})
assert pairs == [(1, 3), (1, 4), (2, 4)], pairs
for p in pairs:
    assert sum(1 for t in two if tuple(sorted(c + 1 for (_, c) in t)) == p) == 4
# two bigs never share a column (rows 1-2 and 2-3 overlap in the middle row)
for t in two:
    (r1, c1), (r2, c2) = sorted(t, key=lambda x: x[1])
    assert c2 - c1 >= 2
# three bigs need 6 columns
assert 3 * 2 > 5 and 3 not in by_k
assert 1 + 4 * 2 + 3 * 4 == 21
print("solution 1: 1 + 8 + 12 =", 1 + 8 + 12)

# Solution 2: recursion on the left column
seq = [len(tilings(3, n)) for n in range(0, 8)]
assert seq == [f(n) for n in range(8)] == [1, 1, 3, 5, 11, 21, 43, 85], seq
assert len(tilings(3, 2)) == 3  # all small, big top, big bottom
assert 11 + 2 * 5 == 21
print("solution 2 chain f(1..5):", seq[1:6])

# recursion step: a big square in column 1 forces the two leftover cells of columns 1-2 to be small,
# so exactly a 3x(n-2) board remains; every big square covers the middle row (row index 1)
for n in range(2, 8):
    for t in tilings(3, n):
        assert all(r in (0, 1) for (r, _) in t)  # top-left row 0 (top) or 1 (bottom): both cover row 1
        if (0, 0) in t:
            assert (1, 1) not in t and (1, 0) not in t  # row-3 cells of columns 1-2 can only be 1x1s
            assert not any(c == 1 for (_, c) in t)

# --- traps ---------------------------------------------------------------
# 8: only the coverings with exactly one big square
assert by_k[1] == 8
# 11: the 3x4 board (one column short)
assert len(tilings(3, 4)) == 11
# 16: chain started from a wrong 3x2 count of 2 (forgetting the all-small cover)
g = [None, 1, 2]
for n in range(3, 6):
    g.append(g[n - 1] + 2 * g[n - 2])
assert g[3:] == [4, 8, 16] and g[5] == 16
# 43: the 3x6 board (one column too many)
assert len(tilings(3, 6)) == 43 == 21 + 2 * 11
print("traps: 8 (one-big only), 11 (3x4), 16 (f(2)=2 chain), 43 (3x6)")

# --- variant: 3 x 7 board -------------------------------------------------
V = tilings(3, 7)
assert len(V) == 85 == f(7) == 43 + 2 * 21
vk = {}
for t in V:
    vk[len(t)] = vk.get(len(t), 0) + 1
assert vk == {0: 1, 1: 12, 2: 40, 3: 32}, vk
assert {k: v for k, v in cases(7).items() if v} == vk
# 2 bigs: 10 start-column pairs among 1..6 with gap >= 2; 3 bigs: 4 triples
p2 = [p for p in combinations(range(1, 7), 2) if p[1] - p[0] >= 2]
p3 = [p for p in combinations(range(1, 7), 3) if p[1] - p[0] >= 2 and p[2] - p[1] >= 2]
assert len(p2) == 10 and p3 == [(1, 3, 5), (1, 3, 6), (1, 4, 6), (2, 4, 6)]
assert 1 + 6 * 2 + 10 * 4 + 4 * 8 == 85
print("variant 3x7:", len(V), "= 1 + 12 + 40 + 32; chain 43 + 2*21")
print("all checks pass")
