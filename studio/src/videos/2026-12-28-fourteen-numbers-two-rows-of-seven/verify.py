"""Checks for 2026-12-28-fourteen-numbers-two-rows-of-seven (amc_practice_amc10_mock_test_template:c2-038).
1..14 in a 2x7 grid, rows and columns increasing. Answer 429 (choice B)."""
import json
from itertools import combinations, permutations
from math import comb
from pathlib import Path


def fillings(top_len, bot_len):
    """Brute force: choose the top row; both rows sorted; keep it if every column increases."""
    N = range(1, top_len + bot_len + 1)
    out = []
    for top in combinations(N, top_len):
        bot = [x for x in N if x not in top]
        if all(t < b for t, b in zip(top, bot)):
            out.append((top, tuple(bot)))
    return out


def word(top, n):
    return ''.join('T' if x in top else 'B' for x in range(1, n + 1))


def first_bad(w):
    """Length of the shortest start in which the bottom row is ahead, or None."""
    d = 0
    for i, c in enumerate(w, 1):
        d += 1 if c == 'T' else -1
        if d < 0: return i


def flip(w):
    i = first_bad(w)
    return w[:i] + w[i:].translate(str.maketrans('TB', 'BT'))


def words(t, b):
    return {word(c, t + b) for c in combinations(range(1, t + b + 1), t)}


# --- the question ---
G7 = fillings(7, 7)
ANS = len(G7)
CHOICES = [132, 429, 1430, 1716, 3432]
assert ANS == 429 and CHOICES.index(ANS) == 1  # B

# fully naive check of small grids: every permutation of the cells, only the stated rules
for n in (2, 3, 4):
    raw = sum(all(p[i] < p[i + 1] and p[n + i] < p[n + i + 1] for i in range(n - 1)) and all(p[i] < p[n + i] for i in range(n))
              for p in permutations(range(1, 2 * n + 1)))
    assert raw == len(fillings(n, n))

# --- solution 1: small grid ---
G3 = fillings(3, 3)
assert [t for t, _ in G3] == [(1, 2, 3), (1, 2, 4), (1, 2, 5), (1, 3, 4), (1, 3, 5)]  # five grids
assert all(t[0] == 1 for t, _ in G3)                     # 1 is top left
assert {t[1] == 2 for t, _ in G3} == {True, False}        # 2 can go right of 1 or below it
assert {t[1] == 2 for t, _ in G7} == {True, False} and all(t[1] == 2 or b[0] == 2 for t, b in G7)
assert not any(b[:2] == (2, 3) for _, b in G3)            # 1 on top, 2 and 3 below: impossible

# rule: grids <-> lists in which the bottom row is never ahead
ALL = words(7, 7)
good = {w for w in ALL if first_bad(w) is None}
assert good == {word(t, 14) for t, _ in G7}
assert all(b[-1] == 14 for _, b in G7)                    # last step is always up

# path map: right = top, up = bottom, never above the diagonal
G = {}
for j in range(8):
    for i in range(j, 8):
        G[i, j] = 1 if (i, j) == (0, 0) else G.get((i - 1, j), 0) + G.get((i, j - 1), 0)
row = lambda j: [G[i, j] for i in range(j, 8)]
assert row(0) == [1] * 8
assert row(1) == [1, 2, 3, 4, 5, 6, 7]
assert row(2) == [2, 5, 9, 14, 20, 27]
assert row(3) == [5, 14, 28, 48, 75] and G[3, 3] == len(G3) == 5
assert row(4) == [14, 42, 90, 165] and row(5) == [42, 132, 297]
assert G[6, 6] == 132 and G[7, 5] == 297 and G[7, 6] == 132 + 297 == 429 and (6, 7) not in G and G[7, 7] == 429

# --- solution 2: the flip ---
assert len(ALL) == comb(14, 7) == 3432
bad = ALL - good
for w in bad:
    i = first_bad(w)
    assert w[:i].count('B') == w[:i].count('T') + 1 and w[i:].count('T') == w[i:].count('B') + 1
    assert flip(flip(w)) == w
six_eight = words(6, 8)
assert all(first_bad(w) for w in six_eight)
assert {flip(w) for w in bad} == six_eight and len(bad) == len(six_eight) == comb(14, 6) == 3003
assert 3432 - 3003 == 429
EX = 'TTBBBTBTTBTBTB'  # the example list on screen
assert EX in bad and first_bad(EX) == 5 and flip(EX) == 'TTBBBBTBBTBTBT'
assert (flip(EX).count('T'), flip(EX).count('B')) == (6, 8)

# --- traps ---
assert len(fillings(6, 6)) == 132 and len(fillings(8, 8)) == 1430  # A: six columns, C: eight
assert 3432 // 2 == 1716 and len(bad) > 3432 / 2                    # D: half of E; far more than half are bad

# --- variant: top row 6 cells, bottom row 3 cells, numbers 1..9 ---
V = len(fillings(6, 3))
assert V == 48 == G[6, 3] == G[5, 3] + G[6, 2] and (G[5, 3], G[6, 2]) == (28, 20)
W = words(6, 3)
vb = {w for w in W if first_bad(w)}
assert len(W) == 84 and len(vb) == 36 == comb(9, 2) and {flip(w) for w in vb} == words(2, 7)

# --- script limits ---
f = Path(__file__).resolve().parent / 'narration.json'
lines = [l for s in json.loads(f.read_text())['scenes'] for l in s['lines']]
assert len(lines) <= 58, len(lines)
print('all checks pass: answer', ANS, '| variant', V, '| lines', len(lines))
