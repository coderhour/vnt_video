"""verify.py: amc_practice_amc10_mock_test_template:c4-052 (board 1/2..1/10, merge a,b -> (a+b)/(1+ab))."""
import json
import random
from fractions import Fraction as F
from itertools import combinations
from math import prod
from pathlib import Path


def merge(a, b):
    return (a + b) / (1 + a * b)


def score(x):
    return (1 - x) / (1 + x)


def board(m, n):
    return [F(1, k) for k in range(m, n + 1)]


def all_results(nums):
    """Last number for EVERY order of merges."""
    seen, done = set(), set()

    def go(t):
        if t in done:
            return
        done.add(t)
        if len(t) == 1:
            seen.add(t[0])
            return
        for i, j in combinations(range(len(t)), 2):
            go(tuple(sorted([t[k] for k in range(len(t)) if k not in (i, j)] + [merge(t[i], t[j])])))

    go(tuple(sorted(nums)))
    return seen


def in_order(nums):
    out = [nums[0]]
    for v in nums[1:]:
        out.append(merge(out[-1], v))
    return out  # out[i] = the number after i moves


# --- The answer: every order on small boards, 3000 random orders on the full one ---
for n in range(3, 8):
    assert len(all_results(board(2, n))) == 1
random.seed(1)
last = set()
for _ in range(3000):
    b = board(2, 10)
    moves = 0
    while len(b) > 1:
        i, j = random.sample(range(len(b)), 2)
        x = merge(b[i], b[j])
        b = [b[k] for k in range(len(b)) if k not in (i, j)] + [x]
        moves += 1
    assert moves == 8
    last.add(b[0])
assert last == {F(27, 28)}
choices = [F(9, 11), F(10, 11), F(27, 28), F(54, 55), F(109, 111)]
assert [i for i, c in enumerate(choices) if c == F(27, 28)] == [2]

# --- Solution 1 ---
assert 1 - F(1, 2) == F(1, 2) and 1 + F(1, 2) == F(3, 2) and score(F(1, 2)) == F(1, 3)
assert 1 - F(1, 3) == F(2, 3) and 1 + F(1, 3) == F(4, 3) and score(F(1, 3)) == F(2, 4)
assert F(1, 2) + F(1, 3) == F(5, 6) and 1 + F(1, 2) * F(1, 3) == F(7, 6)
assert merge(F(1, 2), F(1, 3)) == F(5, 7)
assert 1 - F(5, 7) == F(2, 7) and 1 + F(5, 7) == F(12, 7)
assert score(F(5, 7)) == F(2, 12) == F(1, 3) * F(2, 4)
for _ in range(300):
    a, b = (F(random.randint(1, 50), random.randint(1, 30)) for _ in "ab")
    x = merge(a, b)
    assert 1 - x == (1 + a * b - a - b) / (1 + a * b) == (1 - a) * (1 - b) / (1 + a * b)
    assert 1 + x == (1 + a) * (1 + b) / (1 + a * b)
    assert score(x) == score(a) * score(b)
tops, bottoms = [k - 1 for k in range(2, 11)], [k + 1 for k in range(2, 11)]
assert [score(v) for v in board(2, 10)] == [F(t, b) for t, b in zip(tops, bottoms)]
assert (tops[0], bottoms[0], tops[1], bottoms[1], tops[2], bottoms[2], tops[-1], bottoms[-1]) == (1, 3, 2, 4, 3, 5, 9, 11)
assert all(bottoms[i] == tops[i + 2] for i in range(7))  # each bottom cancels a top two steps later
assert tops[:2] == [1, 2] and bottoms[-2:] == [10, 11]   # what is left
P = prod(score(v) for v in board(2, 10))
assert P == F(1 * 2, 10 * 11) == F(1, 55)
x = F(27, 28)
assert 55 - 55 * x == 1 + x and 54 == 56 * x and F(54, 56) == x and score(x) == P

# --- Solution 2: boards from 1/2, sum of the bottoms S -> S/(S+2) ---
r = in_order(board(2, 10))
assert r[1] == F(5, 7) and r[2] == F(9, 11) and r[3] == F(7, 8) == F(14, 16) and r[8] == x
assert F(5 * 4 + 7, 7 * 4 + 5) == F(27, 33) == r[2]      # on screen: top and bottom times 28
assert F(9 * 5 + 11, 11 * 5 + 9) == F(56, 64) == r[3]    # on screen: top and bottom times 55
assert [sum(range(2, n + 1)) for n in (3, 4, 5, 10)] == [5, 9, 14, 54]
for m in range(2, 9):  # the pattern holds exactly for boards that start at 1/2
    for n in range(m + 1, 16):
        s = sum(range(m, n + 1))
        assert (in_order(board(m, n))[-1] == F(s, s + 2)) == (m == 2)

# --- Traps ---
assert r[2] == choices[0]                                # A: in order, stopped after two moves
assert r[4] == choices[1]                                # B: in order, stopped after four moves
assert 1 - P == choices[3]                               # D: 1 - 1/55
assert score(choices[4]) == F(1, 10 * 11) == F(1, 110)   # E: the 2 on top lost
assert [score(c) for c in choices] == [F(1, 10), F(1, 21), F(1, 55), F(1, 109), F(1, 110)]

# --- Variant: 1/4 .. 1/9, five moves ---
vb = board(4, 9)
assert len(vb) == 6 and all_results(vb) == {F(13, 17)}
assert [(k - 1, k + 1) for k in range(4, 10)] == [(3, 5), (4, 6), (5, 7), (6, 8), (7, 9), (8, 10)]
assert [score(v) for v in vb] == [F(k - 1, k + 1) for k in range(4, 10)]
assert prod(score(v) for v in vb) == F(3 * 4, 9 * 10) == F(12, 90) == F(2, 15)
y = F(13, 17)
assert 15 - 15 * y == 2 + 2 * y and score(y) == F(2, 15)
assert sum(range(4, 10)) == 39 and F(39, 41) != y        # the sum trick fails here
assert y not in choices and y != F(11, 13)               # not a choice, not the parent's variant answer

# --- Script format ---
lines = [t for s in json.loads((Path(__file__).parent / "narration.json").read_text())["scenes"] for t in s["lines"]]
assert len(lines) <= 58 and max(map(len, lines)) <= 96, (len(lines), max(lines, key=len))
print(f"all checks pass: answer 27/28 (choice C, index 2); variant 13/17; {len(lines)} lines")
