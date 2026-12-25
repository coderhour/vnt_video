"""Verify every number in 2026-12-25-three-different-make-sixty (amc_practice_amc10_counting_template:c5-079)."""
import json
from itertools import combinations
from pathlib import Path


def ordered(n):
    return [(a, b, n - a - b) for a in range(1, n) for b in range(1, n - a)]


def by_smallest(n):
    """{a: [middles]} for a < b < c, a + b + c = n."""
    d = {}
    for a, b, c in ordered(n):
        if a < b < c:
            d.setdefault(a, []).append(b)
    return d


choices = [270, 271, 280, 300, 1626]
O, L = ordered(60), by_smallest(60)
ans = len({tuple(sorted(t)) for t in O if len(set(t)) == 3})
assert ans == sum(map(len, L.values())) == 271 == choices[1]

# Solution 1: the list
rows = [len(L[a]) for a in range(1, 20)]
assert rows == [28, 26, 25, 23, 22, 20, 19, 17, 16, 14, 13, 11, 10, 8, 7, 5, 4, 2, 1] and max(L) == 19
assert [(L[a][0], L[a][-1]) for a in (1, 2, 3, 4)] == [(2, 29), (3, 28), (4, 28), (5, 27)]
assert [x - y for x, y in zip(rows, rows[1:])] == [2, 1] * 9
assert all(L[a + 1][0] == L[a][0] + 1 for a in range(1, 19))  # the middle starts one higher every step
assert [L[a][-1] - L[a + 1][-1] for a in range(1, 19)] == [1, 0] * 9  # stops one lower every other step
assert L[19] == [20] and 19 + 20 + 21 == 60 and 20 + 21 + 22 == 63
odd, even = rows[0::2], rows[1::2]
assert odd == [28, 25, 22, 19, 16, 13, 10, 7, 4, 1] and [odd[i] + odd[-1 - i] for i in range(5)] == [29] * 5
assert even == [26, 23, 20, 17, 14, 11, 8, 5, 2] and [even[i] + even[-1 - i] for i in range(4)] == [28] * 4
assert sum(odd) == 5 * 29 == 145 and sum(even) == 4 * 28 + 14 == 126 and 145 + 126 == 271

# Solution 2: 59 gaps, 2 cuts
cuts = list(combinations(range(1, 60), 2))
assert len(cuts) == 59 * 58 // 2 == 1711 == len(O) and sorted((p, q - p, 60 - q) for p, q in cuts) == sorted(O)
def orders(t):
    return sum(sorted(o) == sorted(t) for o in O)
assert (orders((10, 20, 30)), orders((15, 15, 30)), orders((20, 20, 20))) == (6, 3, 1)
two = {tuple(sorted(t)) for t in O if len(set(t)) == 2}
assert len(two) == 28 and all(orders(t) == 3 for t in two)
assert [a for a in range(1, 60) if 60 - 2 * a > 0] == list(range(1, 30))  # 29 values, 20 is the all-equal one
assert 28 * 3 == 84 and 1711 - 84 - 1 == 1626 and 1626 / 6 == 271 and 1711 % 6

# Traps
assert 271 + 28 + 1 == len({tuple(sorted(t)) for t in O}) == 300  # D
assert len([t for t in O if len(set(t)) == 3]) == 1626  # E
assert 1711 - 28 - 1 == 1682 and 280 < 1682 / 6 < 280.5  # C ("close to")
assert sum(rows[:-1]) == 270  # A

# Variant: 20
V, P = by_smallest(20), ordered(20)
assert [len(v) for v in V.values()] == [8, 6, 5, 3, 2] and (V[1][0], V[1][-1]) == (2, 9) and 6 + 7 + 8 == 21
assert 8 + 6 + 5 + 3 + 2 == 24 == len({tuple(sorted(t)) for t in P if len(set(t)) == 3})
assert len(P) == 19 * 18 // 2 == 171 and len({tuple(sorted(t)) for t in P if len(set(t)) == 2}) == 9 and 20 % 3
assert 171 - 27 == 144 and 144 / 6 == 24

n = json.loads(Path(__file__).with_name("narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 60 and all(k in lines for k in n["captions"])
print("ok: 271 = choice B, variant 24,", len(lines), "lines")
