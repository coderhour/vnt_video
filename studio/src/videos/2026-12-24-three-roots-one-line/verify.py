"""Checks for amc_practice_amc10_algebra_template:c6-091 (answer 6 root 2, choice C) and the variant (15)."""
import json
from math import sqrt, isclose, hypot
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")


def total(x, y):
    return sqrt(x * x + 1) + sqrt((y - x) ** 2 + 4) + sqrt((6 - y) ** 2 + 9)


def variant(x):
    return sqrt(x * x + 9) + sqrt((12 - x) ** 2 + 36)


# brute force: grid step 0.05 over [-10, 16]^2 contains x = 1, y = 3
grid = [i / 20 for i in range(-200, 321)]
best = min((total(x, y), x, y) for x in grid for y in grid)
assert isclose(best[0], 6 * sqrt(2)) and best[1:] == (1, 3), best

# bank key
choices = [4 * sqrt(3), 5 * sqrt(2), 6 * sqrt(2), 3 * sqrt(10), 6 * sqrt(3)]
if BANK.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c6-091":
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    assert find(json.loads(BANK.read_text()))["correct_index"] == 2
assert [i for i, c in enumerate(choices) if isclose(c, best[0])] == [2]
assert [round(c * c) for c in choices] == [48, 50, 72, 90, 108]

# solution 1: the path (0,0) -> (x,1) -> (y,3) -> (6,6); joints on the straight line at (1,1), (3,3)
for x, y in [(3, 4), (0, 0), (2, 4), (-2, 7), (1, 3)]:
    p = [(0, 0), (x, 1), (y, 3), (6, 6)]
    assert isclose(total(x, y), sum(hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(p, p[1:])))
assert isclose(sqrt(2) + sqrt(8) + sqrt(18), 6 * sqrt(2))

# solution 2: hyp(a, b) >= (a + b)/root 2, equality iff a = b; the tops add to 12 for every x, y
for a in grid[::7]:
    for b in (1, 2, 3):
        assert isclose(2 * (a * a + b * b) - (a + b) ** 2, (a - b) ** 2, abs_tol=1e-9)
        assert hypot(a, b) >= (a + b) / sqrt(2) - 1e-12
assert all(isclose((x + 1) + (y - x + 2) + (6 - y + 3), 12) for x in grid[::20] for y in grid[::20])
assert isclose(12 / sqrt(2), 6 * sqrt(2))

# guess cards and traps
assert isclose(total(0, 0), 3 + sqrt(45)) and 9 < total(0, 0) < 10 and round(total(0, 0), 2) == 9.71
assert isclose(total(2, 4), sqrt(5) + sqrt(8) + sqrt(13)) and total(2, 4) < 9 and round(total(2, 4), 2) == 8.67
assert 6 * 6 + 6 * 2 == 48 and 36 + (1 + 4 + 9) == 50

# variant
v = min((variant(i / 100), i / 100) for i in range(-1000, 2500))
assert isclose(v[0], 15) and v[1] == 4 and sqrt(4**2 + 3**2) == 5 and sqrt(8**2 + 6**2) == 10
assert 12**2 + 9**2 == 225
# matching legs (solution 2) needs x = 3 AND 12 - x = 6: impossible, so that bound is never reached
assert 12 - 3 != 6 and (12 + 9) / sqrt(2) < 15

# script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 105 for l in lines), [l for l in lines if len(n["captions"].get(l, l)) > 105]
print("ok", len(lines), "lines; answer 6 root 2 at (1, 3); variant 15 at x = 4")
