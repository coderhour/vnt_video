"""Checks for amc_practice_amc10_geometry_template:c1-960 (run from anywhere)."""
import json
from math import gcd
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def solve(a, b, s):
    """Triangle bounded by y = a x, x = b y, x + y = s: every number both solutions use."""
    R = range(-5, s + 6)
    inside = sum(1 for x in R for y in R if y < a * x and x < b * y and x + y < s)
    big = [(x, y) for x in range(1, s) for y in range(1, s) if x + y < s]
    left = [p for p in big if p[1] >= a * p[0]]
    right = [p for p in big if p[0] >= b * p[1]]
    assert not set(left) & set(right)
    assert all(y > x for x, y in left) and all(x > y for x, y in right)
    cols = [n for x in range(1, s) if (n := sum(p[0] == x for p in left))]
    rows = [n for y in range(1, s) if (n := sum(p[1] == y for p in right))]
    P = [(0, 0), (s // (a + 1), a * s // (a + 1)), (b * s // (b + 1), s // (b + 1))]
    assert P[1][1] == a * P[1][0] and P[2][0] == b * P[2][1] and sum(P[1]) == sum(P[2]) == s
    edges = [gcd(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) for i in (1, 2, 0)]
    twice = abs(P[1][0] * P[2][1] - P[1][1] * P[2][0])
    slices = (s * s // 2, s * P[1][0] // 2, s * P[2][1] // 2)
    assert twice % 2 == 0 and slices[0] - slices[1] - slices[2] == twice // 2
    # every edge dot, counted straight from the three lines
    on = sum(1 for x in R for y in R if y <= a * x and x <= b * y and x + y <= s) - inside
    assert on == sum(edges)
    return dict(inside=inside, big=len(big), cols=cols, rows=rows, P=P, edges=edges, area=twice // 2, slices=slices)


m = solve(2, 3, 36)
ans = m["inside"]
assert ans == 253
assert m["big"] == 34 * 35 // 2 == 595
assert m["cols"] == [3 * k for k in range(11, 0, -1)] and sum(m["cols"]) == 3 * 66 == 198
assert m["rows"] == [4 * k for k in range(8, 0, -1)] and sum(m["rows"]) == 4 * 36 == 144
assert 595 - 198 == 397 and 397 - 144 == ans
assert m["P"] == [(0, 0), (12, 24), (27, 9)] and m["edges"] == [12, 15, 9]
assert m["slices"] == (648, 216, 162) and m["area"] == 270
assert 270 - 36 // 2 + 1 == ans
# wrong choices
assert 270 - 18 == 252 and 270 - 36 + 1 == 235 and 270 - 36 == 234
# the example dot (5, 6) is inside
assert 6 < 2 * 5 and 5 < 3 * 6 and 5 + 6 < 36

v = solve(3, 2, 12)
assert v["inside"] == 25 == 55 - 12 - 18 == 30 - 12 // 2 + 1
assert (v["big"], v["cols"], v["rows"]) == (55, [8, 4], [9, 6, 3])
assert v["P"] == [(0, 0), (3, 9), (8, 4)] and v["edges"] == [3, 5, 4] and v["area"] == 30

# script shape
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60

# the bank's own answer (skipped where the vnt repo is missing)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    q = next(q for q in json.loads(bank.read_text())["questions"] if q["id"] == "c1-960")
    assert str(ans) in q["choices"][q["correct_index"]]
print("ok:", ans, "variant:", v["inside"])
