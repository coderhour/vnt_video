"""Checks for amc_practice_amc10_algebra_template:c3-008 (answer 12 root 2, choice B) and the variant (25)."""
import json
from math import sqrt, isclose, hypot
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")


def total(x, y):
    return sqrt(x * x + 9) + sqrt((x - y) ** 2 + 16) + sqrt((12 - y) ** 2 + 25)


def variant(x):
    return sqrt(x * x + 36) + sqrt((20 - x) ** 2 + 81)


# brute force: grid step 0.05 over [-8, 20]^2 contains x = 3, y = 7
grid = [i / 20 for i in range(-160, 401)]
best = min((total(x, y), x, y) for x in grid for y in grid)
assert isclose(best[0], 12 * sqrt(2)) and best[1:] == (3, 7), best

# bank key
choices = [10 * sqrt(2), 12 * sqrt(2), 17, 14 * sqrt(2), 20]
if BANK.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c3-008":
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(BANK.read_text()))
    assert q["correct_index"] == 1 and "(12 - y)^2 + 25" in q["prompt"]
    assert q["choices"] == [r"\(10\sqrt{2}\)", r"\(12\sqrt{2}\)", r"\(17\)", r"\(14\sqrt{2}\)", r"\(20\)"]
assert [i for i, c in enumerate(choices) if isclose(c, best[0])] == [1]
assert [round(c * c) for c in choices] == [200, 288, 289, 392, 400]

# solution 1: the path (0,0) -> (x,3) -> (y,7) -> (12,12); joints on the straight line at (3,3), (7,7)
assert (3, 3 + 4, 3 + 4 + 5) == (3, 7, 12)
for x, y in [(6, 8), (0, 0), (4, 8), (9, 5), (1, 11), (3, 7)]:
    p = [(0, 0), (x, 3), (y, 7), (12, 12)]
    assert isclose(total(x, y), sum(hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(p, p[1:])))
assert 144 + 144 == 288 == 144 * 2
assert isclose(sqrt(18), 3 * sqrt(2)) and isclose(sqrt(32), 4 * sqrt(2)) and isclose(sqrt(50), 5 * sqrt(2))
assert total(3, 7) == sqrt(18) + sqrt(32) + sqrt(50)
# the sliding demo in brief.md never comes near the winning pick
loop = [(6, 8), (9, 5), (1, 11), (6, 8)]
for a, b in zip(loop, loop[1:]):
    for t in range(101):
        assert hypot(a[0] + (b[0] - a[0]) * t / 100 - 3, a[1] + (b[1] - a[1]) * t / 100 - 7) > 1.5

# solution 2: hyp(a, b) >= (a + b)/root 2, equality iff a = b; the tops add to 24 for every x, y
for a in grid[::7]:
    for b in (3, 4, 5):
        assert isclose(2 * (a * a + b * b) - (a + b) ** 2, (a - b) ** 2, abs_tol=1e-9)
        assert hypot(a, b) >= (a + b) / sqrt(2) - 1e-12
assert all(isclose((x + 3) + (y - x + 4) + (12 - y + 5), 24) for x in grid[::20] for y in grid[::20])
assert isclose(24 / sqrt(2), 12 * sqrt(2)) and 7 - 3 == 4 and 12 - 7 == 5

# guess cards and traps
assert total(0, 0) == 3 + 4 + 13 == 20 == choices[4]
assert isclose(total(4, 8), 5 + sqrt(32) + sqrt(41)) and 17 < total(4, 8) < 17.1 and round(total(4, 8), 2) == 17.06
assert round(12 * sqrt(2)) == 17 and round(12 * sqrt(2), 2) == 16.97 and 17**2 == 289
assert isclose(hypot(10, 10), choices[0]) and choices[0] < best[0]
assert isclose(hypot(14, 14), choices[3]) and round(choices[3], 2) == 19.8 and choices[3] > total(4, 8)

# variant
v = min((variant(i / 100), i / 100) for i in range(-1000, 3500))
assert isclose(v[0], 25) and v[1] == 8 and hypot(8, 6) == 10 and hypot(12, 9) == 15
assert 20**2 + 15**2 == 400 + 225 == 625 == 25**2 and 8 * 3 == 6 * 4 and 20 * 3 == 15 * 4
# matching legs (solution 2) needs x = 6 AND 20 - x = 9: impossible, so that bound is never reached
assert 20 - 6 != 9 and (20 + 15) / sqrt(2) < 25

# script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 95 for l in lines), [l for l in lines if len(n["captions"].get(l, l)) > 95]
m = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(m["title"]) <= 60 and m["title"] == n["title"]
print("ok", len(lines), "lines; answer 12 root 2 at (3, 7); variant 25 at x = 8")
