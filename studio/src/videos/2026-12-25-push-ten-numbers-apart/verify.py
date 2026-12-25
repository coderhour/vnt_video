"""Checks every number in narration.json for amc_practice_amc10_mixed_template:c4-107. Run from anywhere."""
import json, random
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
random.seed(1)


def best_grid(n, lo, hi, den):
    """Exact max of the sum of squares over all multisets on the grid 1/den with sum 0 (DP on the sum)."""
    vals = range(lo * den, hi * den + 1)
    dp = {0: 0}
    for _ in range(n):
        nxt = {}
        for s, q in dp.items():
            for v in vals:
                if q + v * v > nxt.get(s + v, -1):
                    nxt[s + v] = q + v * v
        dp = nxt
    return F(dp[0], den * den)


def one_inside(n, lo, hi):
    """All fillings with k highs, n-1-k lows and one number t in [lo, hi], sum 0."""
    out = {}
    for k in range(n):
        t = -(k * hi + (n - 1 - k) * lo)
        if lo <= t <= hi:
            out[k] = (t, k * hi**2 + (n - 1 - k) * lo**2 + t * t)
    return out


# Main question: grids containing halves, thirds, quarters agree with the formula.
for den in (1, 2, 3, 4):
    assert best_grid(10, -1, 3, den) == 26
assert one_inside(10, -1, 3) == {2: (1, 26)}
# Upper bound for all reals: a push of two inside numbers never lowers the squares and locks one at an end.
for _ in range(20000):
    n, lo, hi, top = random.choice([(10, -1, 3, 26), (8, -2, 3, 44)])
    x = [F(random.randint(lo * 12, hi * 12), 12) for _ in range(n)]
    # repair the sum to 0 inside the range
    for i in range(n):
        x[i] = min(F(hi), max(F(lo), x[i] - sum(x)))
    if sum(x):
        continue
    q = sum(v * v for v in x)
    while len(ins := [i for i in range(n) if lo < x[i] < hi]) > 1:
        i, j = sorted(ins[:2], key=lambda i: -x[i])
        a, b, d = x[i], x[j], min(hi - x[i], x[j] - lo)
        x[i], x[j] = a + d, b - d
        new = sum(v * v for v in x)
        assert new - q == 2 * d * (a - b) + 2 * d * d > 0
        q = new
    assert sum(x) == 0 and q == top

# Solution 1 lines
assert (1 + 1, 2 + 0, 3 - 1) == (2, 2, 2)
assert (1 + 1, 4 + 0, 9 + 1) == (2, 4, 10)
assert [-(3 * k - (9 - k)) for k in range(5)] == [9, 5, 1, -3, -7]
assert 2 * 9 + 7 * 1 + 1 == 26
# Solution 2: shift by one, buckets
assert [v + 1 for v in (3, 3, 1, -1)] == [4, 4, 2, 0]
assert 4 + 4 + 2 == 10 and 16 + 16 + 4 == 36 and 36 - 2 * 0 - 10 == 26
# Traps
assert F(5, 2) * 3 - F(15, 2) == 0 and F(5, 2) * 9 + F(15, 2) == 30
assert 3 * 9 + 7 == 34 and 3 * 3 - 7 == 2
assert 10 * 9 == 90 and 10 * 3 == 30
assert 3 * 9 == 27 and -7 > -9
# Variant: eight numbers in [-2, 3], sum 0
for den in (1, 2, 3, 4):
    assert best_grid(8, -2, 3, den) == 44
assert one_inside(8, -2, 3) == {3: (-1, 44)}
assert [-(3 * k - 2 * (7 - k)) for k in (2, 3, 4)] == [4, -1, -6]
assert 27 + 16 + 1 == 44

# Bank and script
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c4-107":
                return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                if r := find(v):
                    return r
    q = find(json.loads(bank.read_text()))
    assert "26" in q["choices"][q["correct_index"]]
nar = json.loads((HERE / "narration.json").read_text())
assert sum(len(s["lines"]) for s in nar["scenes"]) <= 60
print("all checks pass: main 26, variant 44")
