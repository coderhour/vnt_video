"""Checks every number in narration.json / brief.md. Runs from any directory."""
import json
from fractions import Fraction as F
from math import hypot, isclose, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent


def radii(p, q, base, c, n=200):
    """Slanted road y = (p/q)x with p-q-base a right triangle; circles with center in 0 < y < (p/q)x touching
    y=0, the slanted road and x=c. Brute force: scan r, center height = r (touches y=0), solve for h from the street."""
    found = set()
    for k in range(1, 100 * n):                      # r = k/n, up to 100
        r = F(k, n)
        for h in (c - r, c + r):                     # touches x=c, from the left or the right
            if 0 < r < F(p, q) * h and abs(p * h - q * r) == base * r:
                found.add((h, r))
    return sorted(found)


# question
q = radii(4, 3, 5, 12)
assert q == [(8, 4), (24, 12)] and sum(r for _, r in q) == 16
# exact completeness: inside the region the distance to the slanted road is (4h - 3r)/5 = r -> h = 2r, so |2r - 12| = r
assert {F(12, 3), F(12, 1)} == {r for _, r in q}
bank = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json"))
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-714" and "prompt" in o:
            return o
        o = list(o.values())
    return next((x for v in o if (x := find(v))), None) if isinstance(o, list) else None
item = find(bank)
assert item["correct_index"] == 4 and item["choices"][4] == r"\(16\)"

# solution 1: five steps on each road, halfway point
assert hypot(3, 4) == 5 and (F(3 + 5, 2), F(4 + 0, 2)) == (4, 2)
# solution 2: triangle (0,0) (12,0) (12,16)
assert F(4, 3) * 12 == 16 and hypot(12, 16) == 20
assert (12 - 4) + (16 - 4) == 20 and 28 - 2 * 4 == 20
assert 12 + 12 == 20 + (16 - 12) == 36 - 12 == 24
# touch points on the slanted road (figure): distance 8 and 24 from the corner
for (h, r), t, pt in zip(q, (8, 24), ((4.8, 6.4), (14.4, 19.2))):
    assert isclose(hypot(*pt), t) and isclose(hypot(h - pt[0], r - pt[1]), r) and isclose(pt[1], 4 / 3 * pt[0])
# the two ponds don't overlap
assert hypot(24 - 8, 12 - 4) > 4 + 12
# traps: C = radius of the circle through the triangle's corners; B = average / 12 - 4 / center's x
assert hypot(6, 8) == hypot(12 - 6, 8) == hypot(12 - 6, 16 - 8) == 10
assert (4 + 12) / 2 == 12 - 4 == 8
# sol2-setup inset (screen px): both touch points lie on the circle, radius perpendicular to the tangent piece
px, cx0, cy0, r0 = 1010, 1350, 640, 100
for k in (-1, 1):
    tx, ty = 1320.6, cy0 + 95.6 * k
    assert isclose(hypot(tx - cx0, ty - cy0), r0, abs_tol=.1)
    assert abs((tx - cx0) * (tx - px) + (ty - cy0) * (ty - cy0)) < .002 * r0 * hypot(tx - px, ty - cy0)
# question/intro loose "?" pond touches no road (center (8.6, 5.4), r 2.4)
h, y, r = 8.6, 5.4, 2.4
assert y - r > .5 and 12 - h - r > .5 and (4 * h - 3 * y) / 5 - r > .5

# variant: y = 3x/4
v = radii(3, 4, 5, 12)
assert v == [(9, 3), (18, 6)] and sum(r for _, r in v) == 9
assert hypot(4, 3) == 5 and (F(4 + 5, 2), F(3, 2)) == (F(9, 2), F(3, 2)) and F(9, 2) == 3 * F(3, 2)
assert (12 + 9 - 15) / 2 == 3 and (12 + 9 + 15) / 2 - 12 == 6 and hypot(12, 9) == 15  # cross-check by tangent lengths
for (h, r), pt in zip(v, ((7.2, 5.4), (14.4, 10.8))):
    assert isclose(hypot(h - pt[0], r - pt[1]), r) and isclose(pt[1], 3 / 4 * pt[0])
# screen fit (maths unit -> px), views in brief.md
for s, (ox, oy), xm, ym in ((34, (90, 810), 13, 16.5), (22, (70, 810), 36, 24), (26, (70, 810), 28, 21), (110, (120, 810), 6.4, 4)):
    assert ox + s * xm <= 930 and oy - s * ym >= 180, (s, ox + s * xm, oy - s * ym)

# script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines)
assert set(n["captions"]) <= set(lines), set(n["captions"]) - set(lines)
assert all(len(n["captions"].get(l, l)) <= 115 for l in lines)  # spelled-out text; digit captions are shorter
print("ok", len(lines), "lines")
