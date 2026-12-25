"""Checks every number in narration.json / brief.md. Runs from any directory."""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def circles(px, py):
    """All circles tangent at (px, py) to the line through the origin, and tangent to y = 0.
    Center = P + t*(py, -px) (perpendicular), radius = |t|*5; tangent to the axis: |center y| = radius."""
    assert px * px + py * py == 25
    out = set()
    for side in (1, -1):               # sign of t
        for up in (1, -1):             # center above / below the axis
            # up*(py - t*px) = side*5*t  ->  t = up*py / (side*5 + up*px)
            t = F(up * py, side * 5 + up * px)
            if t * side > 0:
                out.add((px + t * py, py - t * px, 5 * abs(t)))
    for h, k, r in out:
        assert abs(k) == r and (h - px) ** 2 + (k - py) ** 2 == r * r
        assert abs(py * h - px * k) == 5 * r        # really tangent to the slanted line
        assert abs(h) == 5                          # equal tangents: touches the axis 5 from the origin
    return sorted(out, key=lambda c: c[2])


def brute(px, py):
    """Independent check: scan the center height k = +-r on a fine grid for x = any h, both tangency distances."""
    hits = set()
    for n in range(1, 60 * 20 + 1):
        r = F(n, 60)
        for k in (r, -r):
            for s in (1, -1):          # |py*h - px*k| = 5r -> h
                h = F(px * k + s * 5 * r, py)
                if (h - px) ** 2 + (k - py) ** 2 == r * r:
                    hits.add((h, k, r))
    return sorted(hits, key=lambda c: c[2])


q = circles(4, 3)
assert q == brute(4, 3) == [(5, F(5, 3), F(5, 3)), (-5, 15, 15)]
total = sum(c[2] for c in q)
assert total == F(50, 3)

# the bank
bank = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json"))


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-998" and "prompt" in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((x for x in map(find, o) if x), None)


b = find(bank)
assert b["correct_index"] == 2 and "50" in b["choices"][2] and "(4,3)" in b["prompt"]

# solution 1
small, big = F(5, 3), F(15)
assert 3 - F(4, 5) * small == small and 3 == F(9, 5) * small and F(1, 5) * small == F(1, 3)
assert 3 + F(4, 5) * big == big and big / 5 == 3
assert big == F(45, 3) and big / small == 9
# solution 2
assert 1 + (3 - small) ** 2 == small ** 2 and 1 + 9 == 6 * small == 10
assert 81 + (big - 3) ** 2 == big ** 2 and 81 + 9 == 6 * big == 90
# traps
assert big - small == F(40, 3) and big + 2 * small == F(55, 3)
assert F(35, 3) < big and F(70, 3) - big == F(25, 3) == 5 * small
# variant
v = circles(3, 4)
assert v == brute(3, 4) == [(5, F(5, 2), F(5, 2)), (-5, 10, 10)]
assert sum(c[2] for c in v) == F(25, 2)
assert 4 + 16 == 8 * F(5, 2) and 64 + 16 == 8 * 10
assert 4 + (4 - F(5, 2)) ** 2 == F(5, 2) ** 2 and 64 + 36 == 100

# figure pixels in brief.md: (px per unit, O) -> (points, pixel answers)
views = {
    "N": (110, 150, 780, [(4, 3, 590, 450), (5, F(5, 3), 700, 597), (5, 0, 700, 780), (F(5, 1), 3, 700, 450),
                          (7, F(21, 4), 920, 202), (4, 0, 590, 780), (7, -1, 920, 890)]),
    "W": (22, 570, 800, [(4, 3, 658, 734), (5, F(5, 3), 680, 763), (5, 0, 680, 800), (-5, 15, 460, 470),
                         (-5, 0, 460, 800), (-5, 3, 460, 734), (14, F(21, 2), 878, 569)]),
    "V": (32, 570, 800, [(3, 4, 666, 672), (5, F(5, 2), 730, 720), (5, 0, 730, 800), (-5, 10, 410, 480),
                         (-5, 0, 410, 800), (8, F(32, 3), 826, 459)]),
    "T": (40, 760, 640, [(4, 3, 920, 520), (5, F(5, 3), 960, 573), (-5, 15, 560, 40)]),
}
for s, ox, oy, pts in views.values():
    for x, y, X, Y in pts:
        assert abs(ox + s * x - X) <= 1 and abs(oy - s * y - Y) <= 1, (x, y)

# files
n = json.load(open(HERE / "narration.json"))
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
m = json.load(open(ROOT / "videos" / HERE.name / "meta.json"))
assert m["title"] == n["title"] and len(m["title"]) <= 60 and "\n0:00 The question\n" in m["description"]
print("all checks pass:", total, "| variant", F(25, 2), "|", len(lines), "lines")
