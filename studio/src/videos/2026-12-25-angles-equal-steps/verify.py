"""Checks every number in narration.json / brief.md. Run from anywhere; `verify.py --coords` prints the figures."""
import json, math, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent


def least(n, d, a=1):
    """Smallest total of n turns with step d, starting at a."""
    return sum(a + d * i for i in range(n))


# --- main question: brute force over the interior angles (whole, each 1..179, step d >= 1); order around the shape is free
def shapes(ok=lambda a, d: True):
    out = {}
    for n in range(3, 180):
        for d in range(1, 180):
            for a in range(1, 180 - d * (n - 1)):
                if ok(a, d) and n * (2 * a + d * (n - 1)) == 360 * (n - 2):
                    out.setdefault(n, []).append((a, d))
    return out


main = shapes()
choices = [16, 18, 20, 24, 26]
assert max(main) == 18 == choices[1]  # correct_index 1
assert main[18] == [(143, 2)] and main[16] == [(150, 1)] and 17 not in main
assert max(n for n, v in main.items() if any(d == 1 for _, d in v)) == 16  # trap A

# hexagon example
hexa = [95, 105, 115, 125, 135, 145]
assert sum(hexa) == 720 and sum(180 - a for a in hexa) == 360

# solution 1
assert least(26, 1) == 13 * 27 == 351 and least(27, 1) == 378 > 360
assert least(18, 2) == 9 * 36 == 324 and least(19, 2) == 324 + 37 == 361
assert least(15, 3) == 330 and least(16, 3) == 8 * 47 == 376 and 1 + 15 * 3 == 46
assert all(least(16, d) > 360 for d in range(3, 360))
left = {n: 360 - least(n, 1) for n in range(26, 16, -1)}
assert left == {26: 9, 25: 35, 24: 60, 23: 84, 22: 107, 21: 129, 20: 150, 19: 170, 18: 189, 17: 207}
assert {n: v % n for n, v in left.items()} == {26: 9, 25: 10, 24: 12, 23: 15, 22: 19, 21: 3, 20: 10, 19: 18, 18: 9, 17: 3}
assert 360 - 324 == 36 == 18 * 2
turns = list(range(3, 38, 2))
assert len(turns) == 18 and sum(turns) == 360 == 9 * 40 and 180 - 3 == 177 and 180 - 37 == 143

# solution 2
assert [n for n in range(17, 27) if 720 % n == 0] == [18, 20, 24]
assert (360 / 24, 360 / 20, 360 / 18) == (15, 18, 20)
assert 23 * 2 == 46 and 19 * 2 == 38 and 17 * 2 == 34 and 15 - 23 == -8 and 18 - 19 == -1 and 20 - 17 == 3

# traps
assert sum(range(15, 31)) == 360 and len(range(15, 31)) == 16
assert sum(-1 + 2 * i for i in range(20)) == 360 and -1 + 2 * 19 == 37 and 180 + 1 == 181
assert sum(3.5 + i for i in range(24)) == 360 and 3.5 + 23 == 26.5

# --- variant: every interior angle a multiple of 5
var = shapes(lambda a, d: a % 5 == 0 and d % 5 == 0)
assert max(var) == 9 and var[9] == [(120, 5)]
assert least(11, 5, 5) == 330 and 330 + 60 == 390 > 360 and 30 < 11 * 5
assert least(10, 5, 5) == 275 and 360 - 275 == 85 and 85 % 50 != 0
assert least(9, 5, 5) == 225 and 360 - 225 == 135 == 9 * 15
assert sum(range(20, 61, 5)) == 360 and len(range(20, 61, 5)) == 9
assert least(8, 10, 5) == 320 and least(9, 10, 5) == 405 and all(least(9, d, 5) > 360 for d in range(10, 360, 5))


# --- figures: sides tangent to one circle, so any list of turns adding to 360 closes exactly
def polygon(ts, r):
    """Corners (x, y) with y DOWN, clockwise; the turn at corner i is ts[i]."""
    pts, side = [], 0
    for t in ts:
        mid = math.radians(side + t / 2 - 90)
        k = r / math.cos(math.radians(t / 2))
        pts.append((round(k * math.cos(mid)), round(k * math.sin(mid))))
        side += t
    return pts


def measured(pts):
    out = []
    for i in range(len(pts)):
        (ax, ay), (bx, by), (cx, cy) = pts[i - 1], pts[i], pts[(i + 1) % len(pts)]
        out.append(math.degrees(math.atan2(cy - by, cx - bx) - math.atan2(by - ay, bx - ax)))
    return [(t + 360) % 360 for t in out]


figs = {
    "hexagon": ([85, 45, 65, 55, 35, 75], 220),
    "18-gon": ([37, 3, 35, 7, 31, 11, 27, 15, 23, 19, 21, 17, 25, 13, 29, 9, 33, 5], 260),
    "nonagon": ([60, 25, 50, 35, 40, 45, 30, 55, 20], 230),
}
for name, (ts, r) in figs.items():
    p = polygon(ts, r)
    assert sum(ts) == 360 and all(abs(m - t) < 1 for m, t in zip(measured(p), ts)), name
    if "--coords" in sys.argv:
        side = [round(math.dist(p[i], p[(i + 1) % len(p)])) for i in range(len(p))]
        print(name, "; ".join(f"{q} {t}/{180 - t}" for q, t in zip(p, ts)), "| sides", side)
assert sorted(figs["18-gon"][0]) == turns and sorted(180 - t for t in figs["hexagon"][0]) == hexa
assert sorted(figs["nonagon"][0]) == list(range(20, 61, 5))

# --- script format
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n.get("captions", {})) <= set(lines)
assert [l for l in lines if "Vantee" in l] == ["Hi, I'm Vantee."]
assert not any(ch.isdigit() for l in lines for ch in l)
print("all checks pass:", len(lines), "lines")
