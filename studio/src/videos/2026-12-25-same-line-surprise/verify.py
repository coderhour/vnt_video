"""Checks every number in narration.json / brief.md for amc10 algebra c6-138 and the variant."""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
SLUG = HERE.name
ROOT = HERE.parents[3]


def works(k, a, d, c, xmin):
    """x + k y = a, k x + d y = c: is there a solution with x > xmin, y > 0? Exact, from scratch."""
    det = d - k * k
    if det:
        x, y = F(a * d - k * c, det), F(c - k * a, det)
        assert x + k * y == a and k * x + d * y == c
        return x > xmin and y > 0
    if k * a != c:
        return False  # parallel lines
    # same line x = a - k y: need 0 < y with a - k y > xmin; an interval near y = 0 exists iff a > xmin (or k < 0)
    return a > xmin or k < 0


def sol(k, a, d, c):
    det = d - k * k
    return F(a * d - k * c, det), F(c - k * a, det)


R = range(-1000, 1001)
main = [k for k in R if works(k, 3, 4, 6, 1)]
assert main == [-1, 0, 1, 2, 3]
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c6-138":
                return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                if (r := find(v)):
                    return r
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(5\)"

# Formulas, the slanted line x = 2y, and the points table in the brief
for k in R:
    if abs(k) != 2:
        x, y = sol(k, 3, 4, 6)
        assert (x, y) == (F(6, k + 2), F(3, k + 2)) and x == 2 * y
    for x in range(-4, 5):  # identities behind both solutions, any x, y
        for y in range(-4, 5):
            if abs(k) < 9:
                assert k * (3 - k * y) + 4 * y == 3 * k - k * k * y + 4 * y
                assert (4 - k * k) * y == (2 - k) * (2 + k) * y and 6 - 3 * k == 3 * (2 - k)
                assert (2 * x + 2 * k * y) - (k * x + 4 * y) == (2 - k) * (x - 2 * y)
                assert (3 * x + 3 * k * y) - (k * x + 9 * y) == (3 - k) * (x - 3 * y)
table = {-1: (6, 3), 0: (3, F(3, 2)), 1: (2, 1), 3: (F(6, 5), F(3, 5)), 4: (1, F(1, 2)), 6: (F(3, 4), F(3, 8)), -5: (-2, -1)}
assert all(sol(k, 3, 4, 6) == p for k, p in table.items())
assert 2 + 2 * F(1, 2) == 3 and 2 * 2 + 4 * F(1, 2) == 6       # good point for k = 2
assert not works(-2, 3, 4, 6, 1)                               # x-2y=3 and x-2y=-3
# fixed pivots: (3,0) and (0,3/2) for every k
assert all(3 + k * 0 == 3 and k * 0 + 4 * F(3, 2) == 6 for k in R)

# Wrong choices 4, 6, 7, 9
assert len([k for k in main if k != 2]) == 4
assert len(range(-1, 5)) == 6 and len(range(-2, 5)) == 7
nine = [n - 2 for n in range(-5, 6) if n - 2 not in (2, -2)]
assert len(range(-5, 6)) == 11 and nine == [-7, -6, -5, -4, -3, -1, 0, 1, 3]
assert all(sol(k, 3, 4, 6)[1] < 0 for k in nine if k + 2 < 0)

# Variant: x + ky = 4, kx + 9y = 12, x > 2, y > 0
var = [k for k in R if works(k, 4, 9, 12, 2)]
assert var == [-2, -1, 0, 1, 2, 3] and len(var) == 6
for k in R:
    if abs(k) != 3:
        assert sol(k, 4, 9, 12) == (F(12, k + 3), F(4, k + 3))
assert F(12, 3 + 3) == 2                                       # formula alone rejects k = 3 (x = 2, not > 2)
assert F(5, 2) + 3 * F(1, 2) == 4 and 3 * F(5, 2) + 9 * F(1, 2) == 12
vt = {-1: (6, 2), 0: (4, F(4, 3)), 1: (3, 1), 2: (F(12, 5), F(4, 5)), -2: (12, 4)}
assert all(sol(k, 4, 9, 12) == p for k, p in vt.items())

# Script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 100 for l in lines), [l for l in lines if len(n["captions"].get(l, l)) > 100]
meta = json.loads((ROOT / "videos" / SLUG / "meta.json").read_text())
assert len(meta["title"]) <= 60 and meta["title"] == n["title"] and "0:00 The question" in meta["description"]
print("ok", len(lines), "lines; answer", len(main), "variant", len(var))
