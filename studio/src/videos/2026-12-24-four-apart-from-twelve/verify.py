"""Verify 2026-12-24-four-apart-from-twelve (amc_practice_amc8_counting_template:c1-686).
Choose 4 of 1..12, no two consecutive. correct_index 1 (126)."""
from itertools import combinations

CHOICES = [70, 126, 210, 330, 495]
CORRECT_INDEX = 1


def spread(n, k):
    return [t for t in combinations(range(1, n + 1), k) if all(b - a >= 2 for a, b in zip(t, t[1:]))]


def plain(n, k):
    return list(combinations(range(1, n + 1), k))


G = spread(12, 4)
assert len(G) == 126 == CHOICES[CORRECT_INDEX]
assert (1, 3, 6, 10) in G and (1, 2, 6, 10) not in G

# Solution 1: by the second number
rows = {}
for s in range(1, 13):
    t = [g for g in G if g[1] == s]
    if t:
        first, pairs = {g[0] for g in t}, {g[2:] for g in t}
        assert len(t) == len(first) * len(pairs)
        rows[s] = (len(first), len(pairs), pairs)
assert list(rows) == [3, 4, 5, 6, 7, 8]
assert [rows[s][:2] for s in rows] == [(1, 21), (2, 15), (3, 10), (4, 6), (5, 3), (6, 1)]
p3 = rows[3][2]
assert min(a for a, _ in p3) == 5 and [b for a, b in sorted(p3) if a == 5] == list(range(7, 13))
assert [len([1 for a, _ in p3 if a == t]) for t in range(5, 11)] == [6, 5, 4, 3, 2, 1]
assert 6 + 5 + 4 + 3 + 2 + 1 == 21 and min(a for a, _ in rows[4][2]) == 6 and 21 - 6 == 15
for s in range(4, 9):   # the pairs lose exactly their longest row (the smallest third number)
    assert rows[s][2] == {p for p in rows[s - 1][2] if p[0] != s + 1}
assert rows[8][2] == {(10, 12)}
prods = [a * b for a, b, _ in rows.values()]
assert prods == [21, 30, 30, 24, 15, 6] and sum(prods) == 126

# Solution 2: squeeze is one-to-one onto plain picks from 1..9
sq = [tuple(x - i for i, x in enumerate(g)) for g in G]
assert len(set(sq)) == len(G) and sorted(sq) == plain(9, 4)
assert tuple(x - i for i, x in enumerate((1, 3, 6, 10))) == (1, 2, 4, 7)
assert tuple(x + i for i, x in enumerate((1, 2, 3, 9))) == (1, 3, 5, 12) in G
assert 9 * 8 * 7 * 6 == 3024 and 4 * 3 * 2 * 1 == 24 and 3024 / 24 == 126

# traps: take 4, 2, 1, 0 off the biggest number instead of 3
assert [len(plain(12 - k, 4)) for k in (4, 2, 1, 0)] == [70, 210, 330, 495] == CHOICES[:1] + CHOICES[2:]

for top, val in [(8, 70), (10, 210), (11, 330), (12, 495)]:   # the fractions on the trap cards
    assert top * (top - 1) * (top - 2) * (top - 3) / 24 == val

# variant: 6 of 1..13
assert 13 - 5 == 8 and 8 * 7 == 56 and 56 / 2 == 28 == len(plain(8, 6)) == len(spread(13, 6))
# recap rule: k picks from 1..n -> plain picks from 1..n-(k-1)
assert all(len(spread(n, k)) == len(plain(n - k + 1, k)) for n in range(4, 15) for k in range(1, 5))
print("ok: 126 (B), variant 28")
