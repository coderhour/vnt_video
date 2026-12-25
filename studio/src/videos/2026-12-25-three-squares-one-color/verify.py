"""Checks every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json
from itertools import combinations, product
from math import comb
from pathlib import Path

BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
CHOICES = [1248, 2496, 4992, 9408, 18816]


def spread(t):  # no shared row or column
    return len({r for r, _ in t}) == len({c for _, c in t}) == len(t)


def color(t):  # 0 light, 1 dark, None mixed (row 1 column 1 is light)
    s = {(r + c) % 2 for r, c in t}
    return s.pop() if len(s) == 1 else None


def board(n):
    return list(product(range(1, n + 1), repeat=2))


def brute(n):
    picks = [t for t in combinations(board(n), 3) if spread(t)]
    return len(picks), [t for t in picks if color(t) is not None]


def left(n, picks, odd_row):  # same-color squares still open, in the team with odd (True) / even rows
    return sum(1 for s in board(n) if s[0] % 2 == odd_row and spread([*picks, s]) and color([*picks, s]) is not None)


# Bank answer by brute force
total, same = brute(8)
light = [t for t in same if color(t) == 0]
assert total == 18816 == 64 * 49 * 36 // 6 and len(same) == 4992 and len(light) == 2496


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c5-074":
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((x for x in map(find, o) if x), None)


if BANK.exists():
    q = find(json.loads(BANK.read_text()))
    assert [int(c.strip("\\()")) for c in q["choices"]] == CHOICES and CHOICES[q["correct_index"]] == 4992

# Teams: 16 each, never share a row or column (light and dark)
for col in (0, 1):
    odd = [s for s in board(8) if sum(s) % 2 == col and s[0] % 2]
    even = [s for s in board(8) if sum(s) % 2 == col and not s[0] % 2]
    assert len(odd) == len(even) == 16 and all(spread([a, b]) for a in odd for b in even)

# Solution 1, with the brief's example squares, then for every first pick
F = (3, 5)
assert (left(8, [F], 1), left(8, [F], 0)) == (9, 16)
assert (left(8, [F, (7, 1)], 1), left(8, [F, (7, 1)], 0)) == (4, 16)
assert (left(8, [F, (6, 2)], 1), left(8, [F, (6, 2)], 0)) == (9, 9)
assert 9 * 20 == 180 and 16 * 18 == 288 and 180 + 288 == 468
for f in board(8):
    assert sum(left(8, [f, s], 0) + left(8, [f, s], 1) for s in board(8)
               if spread([f, s]) and color([f, s]) is not None) == 468
assert 64 * 468 == 29952 and 29952 // 6 == 4992 and 29952 % 6 == 0

# Solution 2: shuffled board is four solid 4x4 blocks; cases
order = [1, 3, 5, 7, 2, 4, 6, 8]
for i, r in enumerate(order):
    for j, c in enumerate(order):
        assert ((r + c) % 2 == 0) == ((i < 4) == (j < 4))
in_odd = [sum(r % 2 for r, _ in t) for t in light]
assert [in_odd.count(k) for k in (3, 2, 1, 0)] == [96, 1152, 1152, 96]
assert comb(4, 3) ** 2 * 6 == 96 and comb(4, 2) ** 2 * 2 == 72 and 72 * 16 == 1152
assert 96 + 1152 == 1248 == CHOICES[0] and 2 * 1248 == 2496 == CHOICES[1] and 2 * 2496 == 4992

# Traps
assert 18816 // 2 == 9408 and 0.25 < 4992 / 18816 < 0.27
assert sum(len(set(c)) == 1 for c in product("HT", repeat=3)) == 2

# Example triples drawn in the video (brief.md)
for t in ([(3, 5), (8, 2), (5, 7)], [(1, 3), (3, 7), (7, 1)], [(1, 5), (5, 3), (4, 6)]):
    assert spread(t) and color(t) == 0

# Variant 6x6
assert len(brute(6)[1]) == 672
assert (left(6, [(1, 3)], 1), left(6, [(1, 3)], 0)) == (4, 9)
assert (left(6, [(1, 3), (5, 1)], 1), left(6, [(1, 3), (5, 1)], 0)) == (1, 9)
assert (left(6, [(1, 3), (4, 2)], 1), left(6, [(1, 3), (4, 2)], 0)) == (4, 4)
assert 4 * 10 + 9 * 8 == 112 and 36 * 112 == 4032 and 4032 // 6 == 672

lines = [l for s in json.loads((Path(__file__).parent / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60
print("all checks pass; answer 4992 (C), variant 672,", len(lines), "lines")
