"""Checks for 2026-12-24-two-rivers-four-bridges (amc_practice_amc10_mixed_template:c2-035). Answer 86 (choice C)."""
import json
from collections import Counter
from itertools import combinations
from math import comb
from pathlib import Path

CHOICES, CORRECT_INDEX = [32, 54, 86, 120, 924], 2


def brute(n, ybank, up_xs, xbank, right_ys):
    """Enumerate every R/U word; count legal ones by the order/pair of bridges used."""
    c = Counter()
    for ups in combinations(range(2 * n), n):
        x = y = 0
        used = []
        for i in range(2 * n):
            if i in ups:
                if y == ybank:
                    if x not in up_xs: break
                    used.append(f"x={x}")
                y += 1
            else:
                if x == xbank:
                    if y not in right_ys: break
                    used.append(f"y={y}")
                x += 1
        else:
            assert (x, y) == (n, n) and len(used) == 2  # each river crossed exactly once
            c[tuple(used)] += 1
    return c


def fill(n, ybank, up_xs, xbank, right_ys):
    """Left-plus-below table, a blocked crossing adds 0."""
    N = {(0, 0): 1}
    for y in range(n + 1):
        for x in range(n + 1):
            if x or y:
                left = N.get((x - 1, y), 0) if x - 1 != xbank or y in right_ys else 0
                below = N.get((x, y - 1), 0) if y - 1 != ybank or x in up_xs else 0
                N[x, y] = left + below
    return N


ways = lambda a, b: comb(b[0] - a[0] + b[1] - a[1], b[0] - a[0])

main = (6, 2, {1, 5}, 3, {1, 4})
m = brute(*main)
assert m == {("x=1", "y=4"): 54, ("y=1", "x=5"): 32}, m   # only two routes
assert sum(m.values()) == CHOICES[CORRECT_INDEX] == 86
assert [ways((0, 0), (1, 2)), ways((1, 3), (3, 4)), ways((4, 4), (6, 6))] == [3, 3, 6]
assert [ways((0, 0), (3, 1)), ways((4, 1), (5, 2)), ways((5, 3), (6, 6))] == [4, 2, 4]
assert comb(12, 6) == 924

N = fill(*main)
row = lambda y: [N[x, y] for x in range(7)]
assert [row(y) for y in range(7)] == [
    [1, 1, 1, 1, 0, 0, 0],
    [1, 2, 3, 4, 4, 4, 4],
    [1, 3, 6, 10, 4, 8, 12],
    [0, 3, 3, 3, 0, 8, 8],
    [0, 3, 6, 9, 9, 17, 25],
    [0, 3, 9, 18, 9, 26, 51],
    [0, 3, 12, 30, 9, 35, 86]]

var = (5, 1, {1, 4}, 2, {1, 3})
v = brute(*var)
assert v == {("x=1", "y=3"): 24, ("y=1", "x=4"): 12}, v
assert [ways((0, 0), (1, 1)), ways((1, 2), (2, 3)), ways((3, 3), (5, 5))] == [2, 2, 6]
assert [ways((0, 0), (2, 1)), ways((3, 1), (4, 1)), ways((4, 2), (5, 5))] == [3, 1, 4]
assert fill(*var)[5, 5] == 36

lines = [l for s in json.loads(Path(__file__).with_name("narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert all(len(l.replace("<short pause> ", "")) <= 100 for l in lines), [l for l in lines if len(l) > 100]
print("ok: 54 + 32 = 86 (C), variant 24 + 12 = 36,", len(lines), "lines")
