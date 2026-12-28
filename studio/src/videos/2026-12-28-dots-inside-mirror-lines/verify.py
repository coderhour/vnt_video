"""Checks for amc_practice_amc10_algebra_template:c1-294 (run from anywhere)."""
import json
from math import gcd
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def solve(a, s):
    """Triangle bounded by y = a x, x = a y, x + y = s: every number both solutions use."""
    R = range(-5, s + 6)
    inside = sum(1 for x in R for y in R if y < a * x and x < a * y and x + y < s)
    big = [(x, y) for x in range(1, s) for y in range(1, s) if x + y < s]
    left = [p for p in big if p[1] >= a * p[0]]
    right = [p for p in big if p[0] >= a * p[1]]
    assert all(y > x for x, y in left) and all(x > y for x, y in right)
    assert {(y, x) for x, y in left} == set(right)  # the mirror twin
    cols = [n for x in range(1, s) if (n := sum(p[0] == x for p in left))]
    rows = [n for y in range(1, s) if (n := sum(p[1] == y for p in right))]
    assert cols == rows and len(big) - 2 * sum(cols) == inside
    assert s % (a + 1) == 0
    k = s // (a + 1)
    P = [(0, 0), (k, a * k), (a * k, k)]
    edges = [gcd(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) for i in (1, 2, 0)]
    slices = (s * s / 2, s * k / 2)
    area = (a * a - 1) * k * k / 2  # shoelace
    assert slices[0] - 2 * slices[1] == area
    on = sum(1 for x in R for y in R if y <= a * x and x <= a * y and x + y <= s) - inside
    assert on == sum(edges) and area - on / 2 + 1 == inside
    ends = [(min(ys), max(ys)) for x in range(1, len(cols) + 1) if (ys := [q for p, q in left if p == x])]
    return dict(inside=inside, big=len(big), cols=cols, ends=ends, P=P, edges=edges, area=area, slices=slices)


m = solve(2, 30)
ans = m["inside"]
assert ans == 136 == 406 - 135 - 135
assert m["big"] == 28 * 29 // 2 == 406
assert m["cols"] == [3 * k for k in range(9, 0, -1)] and sum(m["cols"]) == 3 * 45 == 135
assert m["ends"][:2] == [(2, 28), (4, 27)] and len(m["cols"]) == 9
assert m["P"] == [(0, 0), (10, 20), (20, 10)] and m["edges"] == [10, 10, 10]
assert m["slices"] == (450, 150) and m["area"] == 150
# wrong choices A, B, D, E
wrong = {0: 150 - 30 + 1, 1: 150 - 10 - 10, 3: 150, 4: 150 + 15 + 1}
assert wrong == {0: 121, 1: 130, 3: 150, 4: 166}
# the example dot (5, 6) is inside
assert 6 < 2 * 5 and 5 < 2 * 6 and 5 + 6 < 30

v = solve(3, 16)
assert v["inside"] == 57 == 105 - 24 - 24 == 64 - 16 // 2 + 1
assert (v["big"], v["cols"]) == (105, [12, 8, 4])
assert v["ends"] == [(3, 14), (6, 13), (9, 12)]
assert v["P"] == [(0, 0), (4, 12), (12, 4)] and v["edges"] == [4, 8, 4] and v["area"] == 64
assert v["slices"] == (128, 32)

# script shape
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60

# the bank's own question (skipped where the vnt repo is missing)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")
if bank.exists():
    q = next(q for q in json.loads(bank.read_text())["questions"] if q["id"] == "c1-294")
    assert q["correct_index"] == 2 and str(ans) in q["choices"][2]
    assert all(str(w) in q["choices"][i] for i, w in wrong.items())
print("ok:", ans, "variant:", v["inside"])
