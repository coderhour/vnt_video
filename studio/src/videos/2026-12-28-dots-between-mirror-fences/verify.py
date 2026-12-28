"""Checks for amc_practice_amc10_mock_test_template:c1-312 (run from anywhere)."""
import json
from math import gcd
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def solve(a, s):
    """Triangle bounded by y = a x, x = a y (that is y = x / a), x + y = s: every number both solutions use."""
    R = range(-5, s + 6)
    inside = sum(1 for x in R for y in R if y < a * x and x < a * y and x + y < s)
    big = [(x, y) for x in range(1, s) for y in range(1, s) if x + y < s]
    left = [p for p in big if p[1] >= a * p[0]]
    bottom = [p for p in big if p[0] >= a * p[1]]
    assert not set(left) & set(bottom)
    assert all(y > x for x, y in left) and all(x > y for x, y in bottom)
    assert {(y, x) for x, y in left} == set(bottom)  # mirror images
    cols = [[p[1] for p in left if p[0] == x] for x in range(1, s)]
    cols = [(min(c), max(c), len(c)) for c in cols if c]
    rows = [n for y in range(1, s) if (n := sum(p[1] == y for p in bottom))]
    assert rows == [c[2] for c in cols]
    P = [(0, 0), (s // (a + 1), a * s // (a + 1)), (a * s // (a + 1), s // (a + 1))]
    assert P[1][1] == a * P[1][0] and P[2][0] == a * P[2][1] and sum(P[1]) == sum(P[2]) == s
    edges = [gcd(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) for i in (1, 2, 0)]
    twice = abs(P[1][0] * P[2][1] - P[1][1] * P[2][0])
    slices = (s * s // 2, s * P[1][0] // 2, s * P[2][1] // 2)
    assert twice % 2 == 0 and slices[0] - slices[1] - slices[2] == twice // 2
    # every edge dot, counted straight from the three lines
    on = sum(1 for x in R for y in R if y <= a * x and x <= a * y and x + y <= s) - inside
    assert on == sum(edges)
    return dict(inside=inside, big=len(big), cols=cols, P=P, edges=edges, area=twice // 2, slices=slices)


m = solve(3, 24)
ans = m["inside"]
assert ans == 133
assert m["big"] == sum(range(1, 23)) == 22 * 23 // 2 == 253
assert m["cols"] == [(3, 22, 20), (6, 21, 16), (9, 20, 12), (12, 19, 8), (15, 18, 4)]  # start, end, dots; column 6 has none
assert 20 + 16 + 12 + 8 + 4 == 60 and 253 - 60 - 60 == ans
assert m["P"] == [(0, 0), (6, 18), (18, 6)] and m["edges"] == [6, 12, 6] and sum(m["edges"]) == 24
assert m["slices"] == (288, 72, 72) and m["area"] == 144
assert 144 - 24 // 2 == 132 and 132 + 1 == ans
# wrong choices: no plus one / all edge dots / no edge dots taken away / half added
assert 144 - 12 == 132 and 144 - 24 + 1 == 121 and 144 + 1 == 145 and 144 + 12 + 1 == 157
# the example dot (5, 6) is inside
assert 6 < 3 * 5 and 5 < 3 * 6 and 5 + 6 < 24

v = solve(2, 12)
assert v["inside"] == 19 == 55 - 18 - 18 == 24 - 12 // 2 + 1
assert v["big"] == sum(range(1, 11)) == 55
assert v["cols"] == [(2, 10, 9), (4, 9, 6), (6, 8, 3)] and 9 + 6 + 3 == 18
assert v["P"] == [(0, 0), (4, 8), (8, 4)] and v["edges"] == [4, 4, 4] and v["area"] == 24
assert v["slices"] == (72, 24, 24)

# script shape
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60

# the bank's own question (skipped where the vnt repo is missing)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    q = next(q for q in json.loads(bank.read_text())["questions"] if q["id"] == "c1-312")
    assert [int(c.strip("\\()")) for c in q["choices"]] == [121, 132, 133, 145, 157]
    assert str(ans) in q["choices"][q["correct_index"]]
print("ok:", ans, "variant:", v["inside"])
