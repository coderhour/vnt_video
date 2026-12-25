#!/usr/bin/env python3
"""Checks every number in narration.json / brief.md for c5-032 (five dice, sum 15, at least one 1)."""
import json
from itertools import product
from math import comb, factorial, prod
from pathlib import Path

HERE = Path(__file__).resolve().parent


def rolls(n, total, lo=1):
    return [r for r in product(range(lo, 7), repeat=n) if sum(r) == total]


def extras(n, dots, over=None):
    """Ways to share dots among n dice; with over=k, only those where some die takes k or more."""
    ways = [e for e in product(range(dots + 1), repeat=n) if sum(e) == dots]
    return len(ways) if over is None else sum(max(e) >= over for e in ways)


# The question, by brute force
answer = sum(1 in r for r in rolls(5, 15))
assert answer == 530
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c5-032":
                return o
            o = list(o.values())
        return next((f for f in map(find, o) if f), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert str(answer) in q["choices"][q["correct_index"]] and q["correct_index"] == 2

# Solution 1
assert 14 * 13 * 12 * 11 == 24024 and factorial(4) == 24 and 24024 // 24 == comb(14, 4) == extras(5, 10) == 1001
assert 8 * 7 * 6 * 5 // 24 == comb(8, 4) == extras(5, 4) == 70 and 5 * 70 == extras(5, 10, 6) == 350
assert 6 + 6 > 10  # two dice can't both go over
assert 1001 - 350 == len(rolls(5, 15)) == 651
assert 9 * 8 * 7 * 6 // 24 == comb(9, 4) == extras(5, 5) == 126 and extras(5, 5, 5) == 5
assert 126 - 5 == len(rolls(5, 15, 2)) == 121 and 651 - 121 == answer

# Solution 2: exactly k ones
by_ones = [sum(r.count(1) == k for r in rolls(5, 15)) for k in range(6)]
assert by_ones == [121, 340, 180, 10, 0, 0] and sum(by_ones[1:]) == 340 + 180 + 10 == answer
assert 9 * 8 * 7 // 6 == comb(9, 3) == extras(4, 6) == 84 and extras(4, 6, 5) == 4 * 4 == 16 and 5 + 5 > 6
assert 84 - 16 == len(rolls(4, 14, 2)) == 68 and 5 * 68 == 340
assert 5 * 4 // 2 == comb(5, 2) == 10
lists = {}
for r in rolls(3, 13, 2):
    lists.setdefault(tuple(sorted(r, reverse=True)), []).append(r)
assert {k: len(v) for k, v in lists.items()} == {(6, 5, 2): 6, (6, 4, 3): 6, (5, 5, 3): 3, (5, 4, 4): 3}
assert sum(map(len, lists.values())) == 18 and 10 * 18 == 180
assert rolls(2, 12, 2) == [(6, 6)] and 15 - 4 == 11 > 6

# Traps
assert 340 + 10 * (18 - 3) + 10 == 340 + 150 + 10 == 500  # 5,4,4 left off the list
assert 340 + 10 * (6 + 6 + 6 + 3) + 10 == 340 + 210 + 10 == 560  # 5,5,3 given six orders

# Variant: four dice, sum 12, at least one 1
assert 11 * 10 * 9 // 6 == extras(4, 8) == 165 and extras(4, 2) == 5 * 4 * 3 // 6 == 10 and extras(4, 8, 6) == 40
assert 165 - 40 == len(rolls(4, 12)) == 125
assert 7 * 6 * 5 // 6 == extras(4, 4) == len(rolls(4, 12, 2)) == 35
assert 125 - 35 == sum(1 in r for r in rolls(4, 12)) == 90


# Dot-and-bar rows drawn in the brief: (row, dice, dots each die already has)
def read(row, given):
    return tuple(len(g) + given for g in row.split("|"))


for row, dice, given, total in [
    ("oo||oooo|o|ooo", (3, 1, 5, 2, 4), 1, 15),
    ("oo||o|o|o", (4, 2, 3, 3, 3), 2, 15),
    ("|o|ooo|oo", (2, 3, 5, 4), 2, 14),
    ("oo|o||ooooo", (3, 2, 1, 6), 1, 12),
]:
    assert read(row, given) == dice and sum(dice) == total and max(dice) <= 6
over = read("o|ooooooo||o|o", 1)
assert over == (2, 8, 1, 2, 2) and sum(over) == 15 and read("o|o||o|o", 0) == (1, 1, 0, 1, 1)
assert read("||ooooo||", 2) == (2, 2, 7, 2, 2)
assert sum((5, 4, 3, 2)) == 14  # thumb: the fifth die is hidden

# Script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for sc in n["scenes"] for l in sc["lines"]]
assert len(lines) <= 60, len(lines)
assert set(n["captions"]) <= set(lines), set(n["captions"]) - set(lines)
print("ok:", answer, "variant 90,", len(lines), "lines,", sum(len(l.split()) for l in lines), "words")
