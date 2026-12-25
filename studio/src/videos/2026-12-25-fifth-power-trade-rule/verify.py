"""Checks for amc_practice_amc10_mixed_template:c4-083 (answer 153, choice C) and the variant (35)."""
import json
from math import comb, isclose, prod
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")


def mul(a, b, d):
    """(a0 + a1*sqrt(d)) * (b0 + b1*sqrt(d)), exact."""
    return (a[0] * b[0] + d * a[1] * b[1], a[0] * b[1] + a[1] * b[0])


def power_sum(nums, k, d):
    tot = (0, 0)
    for n in nums:
        p = (1, 0)
        for _ in range(k):
            p = mul(p, n, d)
        tot = (tot[0] + p[0], tot[1] + p[1])
    assert tot[1] == 0
    return tot[0]


def check(nums, d, s1, s2, e3):
    """The exact real triple fits the clues, and the trade rule gives its power sums. Returns [p0..p5]."""
    p = [power_sum(nums, k, d) for k in range(6)]
    assert (p[1], p[2]) == (s1, s2)
    assert mul(mul(nums[0], nums[1], d), nums[2], d) == (e3, 0)
    e2 = (s1 * s1 - s2) // 2
    assert 2 * e2 == s1 * s1 - s2
    for k in range(3, 6):
        assert p[k] == s1 * p[k - 1] - e2 * p[k - 2] + e3 * p[k - 3]
    # independent numeric route: roots of the cubic by bisection
    f = lambda t: t**3 - s1 * t**2 + e2 * t - e3
    roots = []
    grid = [-5.0003 + 0.01 * i for i in range(1100)]
    for lo, hi in zip(grid, grid[1:]):
        if f(lo) * f(hi) < 0:
            for _ in range(80):
                mid = (lo + hi) / 2
                lo, hi = (mid, hi) if f(lo) * f(mid) > 0 else (lo, mid)
            roots.append(lo)
    assert len(roots) == 3 and isclose(prod(roots), e3, abs_tol=1e-9)
    for k in range(6):
        assert isclose(sum(r**k for r in roots), p[k], abs_tol=1e-6)
    return p


# main question: x, y = 1 +- sqrt3, z = 1
p = check([(1, 1), (1, -1), (1, 0)], 3, 3, 9, -2)
assert p == [3, 3, 9, 21, 57, 153]


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c4-083":
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


q = find(json.loads(BANK.read_text()))
choices = [int(c.strip("\\()")) for c in q["choices"]]
assert choices == [123, 141, 153, 171, 243] and choices[q["correct_index"]] == p[5]

# Solution 1 numbers
assert 3 * 9 - 3 * 2 == 27 - 6 == 21
assert 3 * 21 - 2 * 3 == 63 - 6 == 57
assert 3 * 57 - 2 * 9 == 171 - 18 == 153
# Solution 2: z = 1, d^2 = 3; squares of x and y add to 8
assert 1 - 3 + 2 == 0 and 1 - 3 == -2
assert power_sum([(1, 1), (1, -1)], 2, 3) == 8
assert [comb(5, k) for k in range(6)] == [1, 5, 10, 10, 5, 1]
assert 1 + 10 * 3 + 5 * 9 == 76 and 2 * 76 == power_sum([(1, 1), (1, -1)], 5, 3) == 152
# traps
assert 3**5 == 243 and 3 * 57 == 171
assert 2 * (1 + 5 * 3 + 5 * 9) + 1 == 123
assert 3 * 53 - 18 == 141

# variant: 1 +- sqrt2 and 1
v = check([(1, 1), (1, -1), (1, 0)], 2, 3, 7, -1)
assert v[3] == 3 * 7 - 3 - 3 == 15 and v[4] == 3 * 15 - 7 - 3 == 35

# script shape
scenes = json.loads((HERE / "narration.json").read_text())["scenes"]
assert sum(len(s["lines"]) for s in scenes) <= 60
print("all checks pass: 153 (C), variant 35")
