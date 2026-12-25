"""Checks for amc_practice_amc10_algebra_template:c3-022 (answer 34, choice A) and the variant (65)."""
import json
from itertools import combinations_with_replacement, product
from math import prod
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")


def solve(s1, s2, s3):
    """Pairs, mixed pieces and product from the totals, as in the script."""
    pairs = (s1 * s1 - s2) / 2
    mixed = s1 * s2 - s3
    e3 = (s1 * pairs - mixed) / 3
    return pairs, mixed, e3


def check(nums, s1, s2, s3):
    p = [sum(n**k for n in nums) for k in range(6)]
    assert p[1:4] == [s1, s2, s3]
    a, b, c = nums
    pairs, mixed, e3 = solve(s1, s2, s3)
    assert pairs == a * b + b * c + c * a and e3 == a * b * c
    # the mixed pieces really are the same six in both 3x3 tables
    assert mixed == sum(nums[i] * nums[j] ** 2 for i, j in product(range(3), repeat=2) if i != j)
    # the clues force this cubic, and it factors over exactly these numbers: the triple is unique
    for t in range(-10, 11):
        assert t**3 - s1 * t**2 + pairs * t - e3 == prod(t - n for n in nums)
    # brute force: only this triple among multiples of 1/20 (squares <= s2 bounds the search)
    n = 20
    hits = [x for x in combinations_with_replacement(range(1, 4 * n), 3)
            if sum(x) == s1 * n and sum(i * i for i in x) == s2 * n**2 and sum(i**3 for i in x) == s3 * n**3]
    assert hits == [tuple(i * n for i in sorted(nums))]
    # ladder (solution 2)
    for k in (4, 5):
        assert p[k] == s1 * p[k - 1] - pairs * p[k - 2] + e3 * p[k - 3]
    return p


p = check((1, 1, 2), 4, 6, 10)
assert p == [3, 4, 6, 10, 18, 34]
assert solve(4, 6, 10) == (5, 14, 2)


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c3-022":
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


q = find(json.loads(BANK.read_text()))
choices = [int(c.strip("\\()")) for c in q["choices"]]
assert choices == [34, 38, 42, 46, 50] and choices[q["correct_index"]] == p[5]

# solution 1 and 2 arithmetic
assert 16 == 6 + 2 * 5 and 4 * 6 - 10 == 14 and 4 * 5 - 14 == 6 == 3 * 2
assert 1 - 4 + 5 - 2 == 0
assert 4 * 10 - 5 * 6 + 2 * 4 == 40 - 30 + 8 == 18
assert 4 * 18 - 5 * 10 + 2 * 6 == 72 - 50 + 12 == 34
# traps
assert [4 + 2, 6 + 4, 10 + 6, 16 + 8] == [6, 10, 16, 24] and 24 not in choices
assert [p[k + 1] - p[k] for k in range(1, 5)] == [2, 4, 8, 16]
assert 4 + 6 + 10 + 18 == 38
assert 72 - 50 + 2 * 10 == 42 and 72 - 50 + 4 * 6 == 46
assert 72 - 5 * 6 + 2 * 4 == 50

# variant
v = check((1, 2, 2), 5, 9, 17)
assert v[5] == 1 + 32 + 32 == 65 and solve(5, 9, 17) == (8, 28, 4)
assert 1 - 5 + 8 - 4 == 0 and 5 * 9 - 17 == 28 and 5 * 8 - 28 == 12

# script shape
scenes = json.loads((HERE / "narration.json").read_text())["scenes"]
lines = [l for s in scenes for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 102
print(f"all checks pass: 34 (A), variant 65, {len(lines)} lines")
