"""verify.py for 2026-12-28-threes-and-fives-one-way (amc_practice_amc10_number_theory_template:c1-511).
Brute force every number the narration states."""
import json
from pathlib import Path


def pairs(n, a=3, b=5):
    """All (x, y) >= 0 with a*x + b*y = n."""
    return [((n - b * y) // a, y) for y in range(n // b + 1) if (n - b * y) % a == 0]


singles = [n for n in range(1, 2000) if len(pairs(n)) == 1]
assert singles == [3, 5, 6, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 22]
ANSWER = sum(singles)
choices = [150, 155, 160, 165, 177]
assert ANSWER == 165 == choices[3]  # correct_index 3

# intro / asked: 8 has the single pair (1, 1)
assert pairs(8) == [(1, 1)]

# sol1: chart 1-30, one layer of dots per number of fives
dots = dict.fromkeys(range(1, 31), 0)
layer = lambda y: [n for n in range(5 * y, 31, 3) if n]
assert layer(0) == [3 * k for k in range(1, 11)]                      # three, six, nine ... thirty
assert layer(1)[:3] == [5, 8, 11] and layer(1)[-1] == 29
assert layer(2)[:3] == [10, 13, 16] and layer(2)[-1] == 28
for y in range(3):
    for n in layer(y):
        dots[n] += 1
assert max(dots.values()) == 1 and [n for n in dots if not dots[n]] == [1, 2, 4, 7]
assert layer(3)[:3] == [15, 18, 21] and layer(4)[0] == 20 and layer(5)[0] == 25
for y in (3, 4, 5):
    for n in layer(y):
        assert dots[n] == 1                                           # each of these is a SECOND dot
        dots[n] += 1
assert layer(6) == [30] and dots[30] == 2                             # six fives: third dot on 30
dots[30] += 1
assert all(dots[n] == len(pairs(n)) for n in dots)
assert [n for n in dots if dots[n] == 1] == singles                   # no single after 22
assert all(dots[n] >= 2 for n in (28, 29, 30))
assert all(len(pairs(n + 3)) >= len(pairs(n)) for n in range(1, 1000))  # one more three keeps every pair
assert 3 + 5 + 6 + 8 + 9 == 31 and sum(range(10, 15)) == 5 * 12 == 60
assert 16 + 17 + 19 + 22 == 74 and 31 + 60 + 74 == 165

# sol2: swaps and the 3 x 5 table
assert 5 * 3 == 3 * 5 == 15 and 5 % 3 and 10 % 3
for n in range(1, 500):
    p = pairs(n)
    assert all((y - z) % 3 == 0 for _, y in p for _, z in p)
    if p:  # exactly one pair <=> no swap possible: fewer than five threes and fewer than three fives
        assert (len(p) == 1) == (p[0][0] < 5 and p[0][1] < 3)
rows = [[3 * x + 5 * y for x in range(5)] for y in range(3)]
assert rows == [[0, 3, 6, 9, 12], [5, 8, 11, 14, 17], [10, 13, 16, 19, 22]]
assert [sum(r) for r in rows] == [30, 55, 80] and 30 + 55 + 80 == 165
assert sorted(sum(rows, []))[1:] == singles

# traps
assert pairs(10) == [(0, 2)] and pairs(5) == [(0, 1)]
assert ANSWER - 10 == 155 and ANSWER - 5 == 160 and ANSWER - 5 - 10 == 150
assert [n for n in singles if pairs(n)[0][0] == 0] == [5, 10]         # the only singles with zero threes
assert ANSWER + 12 == 177 and 12 in layer(0) and 10 <= 12 <= 14

# variant: 2x + 5y = n
vs = [n for n in range(1, 2000) if len(pairs(n, 2, 5)) == 1]
assert 5 * 2 == 2 * 5 == 10
assert sum([0, 2, 4, 6, 8]) == 20 and sum([5, 7, 9, 11, 13]) == 45
assert vs == sorted([2, 4, 6, 8] + [5, 7, 9, 11, 13])
VANS = sum(vs)
assert VANS == 65 == 20 + 45

# script limits
N = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in N["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and len(set(lines)) == len(lines)
assert set(N.get("captions", {})) <= set(lines)
print("all checks pass: answer", ANSWER, "variant", VANS, "lines", len(lines))
