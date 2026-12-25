"""Checks every number in 2026-12-25-x-2027-tiny-remainder (amc_practice_amc10_mock_test_template:c3-005)."""
import json
from pathlib import Path


def rem(terms, d):
    """Plain long division of sum(c x^e) by a monic quadratic d (constant first): returns [b, a]."""
    p = [0] * (max(max(terms), 2) + 1)
    for e, c in terms.items():
        p[e] += c
    while len(p) > 2:
        c = p.pop()
        p[-1] -= c * d[1]
        p[-2] -= c * d[0]
    return p


D = [1, -1, 1]  # x^2 - x + 1
P = {2027: 1, 2024: 3, 1012: 5, 2: 7, 1: 9, 0: 11}
CHOICES = [32, 42, 43, 50, 52]


def ask(r):
    return 2 * r[1] + 3 * r[0]


# Question
assert rem(P, D) == [2, 13] and ask([2, 13]) == 26 + 6 == 32 == CHOICES[0]
assert 23 == 3 * 7 + 2

# Solution 1
assert rem({2: 1}, D) == [-1, 1] and rem({3: 1}, D) == [-1, 0]
assert 2027 == 675 * 3 + 2 and 2024 == 674 * 3 + 2 and 1012 == 337 * 3 + 1
assert rem({2027: 1}, D) == [1, -1]
assert rem({2024: 1}, D) == [-1, 1] and rem({2024: 3}, D) == [-3, 3]
assert rem({1012: 1}, D) == [0, -1] and rem({1012: 5}, D) == [0, -5]
assert rem({2: 7}, D) == [-7, 7]
assert -1 + 3 - 5 + 7 + 9 == 13 and 1 - 3 - 7 + 11 == 2

# Solution 2
assert rem({3: 1, 0: 1}, D) == [0, 0] and rem({2027: 1, 2024: 1}, D) == [0, 0]
for n in range(6, 200):
    r = rem({n: 1}, D)
    assert r == [-c for c in rem({n - 3: 1}, D)] and r == rem({n - 6: 1}, D)
assert 2024 - 337 * 6 == 2 and 1012 - 168 * 6 == 4 and rem({4: 1}, D) == [0, -1]
assert 2 + 7 == 9 and -5 + 9 == 4
assert rem({2: 9, 1: 4, 0: 11}, D) == [2, 13] == [-9 + 11, 9 + 4]

# Traps: D x^3 -> +1; E +x for x^1012; B skips 5x^1012; C swaps a and b
r = rem({2: 1 + 3 + 7, 1: 5 + 9, 0: 11}, D)
assert r == [0, 25] and ask(r) == 50
assert ask([2, 13 + 10]) == 52
r = rem({e: c for e, c in P.items() if e != 1012}, D)
assert r == [2, 18] and ask(r) == 42
assert 3 * 13 + 2 * 2 == 43

# Variant: divisor x^2 + x + 1
V = [1, 1, 1]
assert rem({2: 1}, V) == [-1, -1] and rem({3: 1}, V) == [1, 0]
assert 100 == 33 * 3 + 1 and 50 == 16 * 3 + 2
assert rem({100: 1}, V) == [0, 1] and rem({50: 2}, V) == [-2, -2]
assert rem({100: 1, 50: 2, 1: 5, 0: 4}, V) == [2, 4] == [-2 + 4, 1 - 2 + 5]

# Script and meta contract
here = Path(__file__).resolve()
n = json.loads((here.parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines) and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 100 for l in lines)
m = json.loads((here.parents[4] / "videos" / here.parent.name / "meta.json").read_text())
assert len(m["title"]) <= 60 and m["question_id"].endswith(":c3-005") and "\n0:00 The question\n" in m["description"]
print("all checks pass:", len(lines), "lines")
