"""Checks for 2026-12-25-one-fraction-beats-two. Run from anywhere."""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def f(x):
    return F(1, x - 10) + F(1, x - 20) + F(1, x - 30)


POSTS = (10, 20, 30)
ok = [x for x in range(1, 101) if x not in POSTS and f(x) < 0]
assert ok == [*range(1, 10), *range(15, 20), *range(26, 30)] and len(ok) == 18

# Solution 1: the test values, and who gets stronger in each middle zone
assert f(15) == F(1, 5) - F(1, 5) - F(1, 15) == -F(1, 15)
assert f(14) == F(1, 4) - F(1, 6) - F(1, 16) > 0
assert F(1, 6) + F(1, 12) == F(1, 4) and F(1, 16) < F(1, 12)
assert f(25) == F(1, 15) + F(1, 5) - F(1, 5) == F(1, 15)
assert f(26) == F(1, 16) + F(1, 6) - F(1, 4) < 0
for a in (11, 21):  # stepping right: every one of the three terms goes down
    for x in range(a, a + 8):
        assert all(F(1, x + 1 - p) < F(1, x - p) for p in POSTS)
assert all(f(x) > 0 for x in range(31, 101))

# Solution 2: t = x - 20
for x in range(1, 101):
    t = x - 20
    if x in POSTS:
        continue
    assert t in (10, -10) or F(1, t + 10) + F(1, t - 10) == F(2 * t, t * t - 100)
    assert f(x) == F(3 * t * t - 100, t * (t * t - 100))
assert 25 < F(100, 3) < 36
# one sample per zone, left to right: signs take turns; exactly one piece flips each time
pts = [F(-15), F(-8), F(-3), F(3), F(8), F(15)]
sg = lambda v: 1 if v > 0 else -1
parts = [(sg(3 * t * t - 100), sg(t), sg(t * t - 100)) for t in pts]
assert [a * b * c for a, b, c in parts] == [-1, 1, -1, 1, -1, 1]
assert all(sum(p != q for p, q in zip(u, v)) == 1 for u, v in zip(parts, parts[1:]))

# Traps
assert [9, 9 + 5, 9 + 4 + 4, 9 + 5 + 4, 9 + 5 + 4 + 1] == [9, 14, 17, 18, 19]

# Variant
g = lambda x: F(1, x - 10) + F(2, x - 40)
var = [x for x in range(1, 61) if x not in (10, 40) and g(x) > 0]
assert var == [*range(11, 20), *range(41, 61)] and len(var) == 29
assert g(20) == 0 and F(1, 10) == F(2, 20)
assert all(g(x) < 0 for x in [*range(1, 10), *range(21, 40)])

# Bank
bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json").read_text())


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-656":
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


q = find(bank)
assert q["choices"][q["correct_index"]] == r"\(18\)"

# Script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60, len(meta["title"])
print("all checks pass,", len(lines), "lines")
