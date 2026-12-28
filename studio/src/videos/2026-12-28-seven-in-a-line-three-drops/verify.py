"""Checks for amc_practice_amc10_counting_template:c2-028 (line of seven, exactly 3 drops)."""
import json
import re
from fractions import Fraction as F
from itertools import combinations, permutations
from pathlib import Path


def drops(p):
    return sum(a > b for a, b in zip(p, p[1:]))


def spots(p):
    """(spots that keep the drop count, spots that add one) when a new tallest person joins."""
    new = [drops(p[:i] + (max(p) + 1,) + p[i:]) - drops(p) for i in range(len(p) + 1)]
    assert set(new) <= {0, 1}
    return [i for i, d in enumerate(new) if d == 0], [i for i, d in enumerate(new) if d == 1]


# --- brute force: every row, and the answer ---
rows = {}
for n in range(1, 8):
    rows[n] = [0] * n
    for p in permutations(range(1, n + 1)):
        rows[n][drops(p)] += 1
assert rows == {1: [1], 2: [1, 1], 3: [1, 4, 1], 4: [1, 11, 11, 1], 5: [1, 26, 66, 26, 1],
                6: [1, 57, 302, 302, 57, 1], 7: [1, 120, 1191, 2416, 1191, 120, 1]}
assert sum(rows[7]) == 5040 == 7 * 6 * 5 * 4 * 3 * 2 and sum(rows[6]) == 720
ans = F(2416, 5040)
choices = [F(397, 1680), F(3, 7), F(151, 315), F(1, 2), F(4, 7)]
assert choices.index(ans) == 2  # C = bank correct_index
assert (2416 // 16, 5040 // 16) == (151, 315) and 2416 % 16 == 5040 % 16 == 0

# --- solution 1: the spot rule, for every line of up to six ---
for n in range(1, 7):
    for p in permutations(range(1, n + 1)):
        keep, add = spots(p)
        assert keep == [i + 1 for i in range(n - 1) if p[i] > p[i + 1]] + [n]  # inside each drop, plus the end
        assert len(keep) + len(add) == n + 1
assert drops((3, 6, 2, 7, 1, 5, 4)) == 3                       # scene "asked"
assert drops((2, 5, 1, 4, 3)) == 2 and spots((2, 5, 1, 4, 3)) == ([2, 4, 5], [0, 1, 3])
assert 3 * 66 + 4 * 26 == 302 == rows[6][2]                    # 66 keep in 3 spots, 26 add in 6 - 2 = 4
assert 4 * 26 + 3 * 66 == 302 == rows[6][3]                    # 26 keep in 4 spots, 66 add in 6 - 3 = 3
assert drops((1, 5, 4, 3, 6, 2)) == 3 and spots((1, 5, 4, 3, 6, 2)) == ([2, 3, 5, 6], [0, 1, 4])
assert drops((2, 6, 3, 4, 5, 1)) == 2 and spots((2, 6, 3, 4, 5, 1)) == ([2, 5, 6], [0, 1, 3, 4])
assert 302 * 4 == 1208 and 1208 * 2 == 2416 == rows[7][3]

# --- solution 2: throw out 0, 1, 4 and 5 drops ---
one = set()
bad = []
for r in range(7):
    for s in combinations(range(1, 7), r):
        line = s + tuple(x for x in range(1, 7) if x not in s)
        if drops(line) == 0:
            bad.append(s)
        else:
            assert drops(line) == 1
            one.add(line)
assert bad == [tuple(range(1, r + 1)) for r in range(7)] and len(bad) == 7
assert len(one) == 2 ** 6 - 7 == 57 == rows[6][1]
assert {p[::-1] for p in one} == {p for p in permutations(range(1, 7)) if drops(p) == 4}
assert (2, 5, 1, 3, 4, 6) in one and drops((6, 4, 3, 1, 5, 2)) == 4
assert 720 - 1 - 57 - 57 - 1 == 604 and 604 * 4 == 2416

# --- wrong choices ---
assert F(rows[7][2], 5040) == choices[0] and 3 * 302 + 5 * 57 == 1191  # A: 3 rising groups = 2 drops
assert F(3, 7) == choices[1]                                           # B: 3 drops over 7 people
assert F(3, 6) == choices[3]                                           # D: 3 drops over 6 steps
assert F(3 + 1, 7) == choices[4]                                       # E: 3 drops = 4 rising groups, over 7 people
assert F(sum(k * c for k, c in enumerate(rows[7])), 5040) == 3         # the average is 3
assert 5040 - 2416 == 2624 > 2416 and F(2624 - 2416, 5040) < F(1, 20)  # "only by a little"

# --- variant: seven people, exactly one drop ---
assert 57 * 2 == 114 and spots((1, 2, 3, 4, 5, 6)) == ([6], [0, 1, 2, 3, 4, 5])
assert 114 + 6 == 120 == rows[7][1] and F(120, 5040) == F(1, 42)

# --- narration ---
nj = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in nj['scenes'] for l in s['lines']]
assert len(lines) <= 58, len(lines)
for l in lines:
    assert len(l) <= 95, (len(l), l)
    assert not re.search(r'circle|clockwise|cut |Vantee', l), l  # parent leftovers
print(f'all checks pass: 151/315 (C); variant 1/42; {len(lines)} lines')
