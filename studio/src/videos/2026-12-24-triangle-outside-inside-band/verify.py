"""Checks for triangle-outside-inside-band: main 5-12-13 (d=1), solution 2's corners, traps, variant 9-12-15 (d=1)."""
import json
import math
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent


def seg_dist(px, py, a, b):
    (ax, ay), (bx, by) = a, b
    dx, dy = bx - ax, by - ay
    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - ax - t * dx, py - ay - t * dy)


def brute(w, h, d=1.0, step=0.02):
    """Grid areas straight from the definition: (close outside, close inside). Right angle at (0,0), legs w and h."""
    T = [(0, 0), (w, 0), (0, h)]
    out = ins = 0
    for i in range(int((w + 2 * d) / step)):
        x = -d + (i + 0.5) * step
        for j in range(int((h + 2 * d) / step)):
            y = -d + (j + 0.5) * step
            if min(seg_dist(x, y, T[k], T[(k + 1) % 3]) for k in range(3)) <= d:
                if x > 0 and y > 0 and h * x + w * y < w * h:
                    ins += 1
                else:
                    out += 1
    return out * step * step, ins * step * step


def exact(w, h, hyp, d=1):
    """(rational part of the outside, inside strip, hole area, inradius, hole legs via h*x + w*y + hyp*dist = w*h)."""
    assert w * w + h * h == hyp * hyp
    area, per = F(w * h, 2), w + h + hyp
    r = 2 * area / per
    hole = area * ((r - d) / r) ** 2
    x = F(w * h - w * d - hyp * d, h)  # corner with y = dist = d
    y = F(w * h - h * d - hyp * d, w)  # corner with x = dist = d
    assert (x - d) * (y - d) / 2 == hole
    return F(per * d), area - hole, hole, r, (x - d, y - d), (x, y)


# main question
out, ins, hole, r, legs, corner = exact(12, 5, 13)
assert (out, ins, hole, r) == (30, F(45, 2), F(15, 2), 2)
assert corner == (7, F(7, 2)) and legs == (6, F(5, 2))
assert out + ins == F(105, 2)
bo, bi = brute(12, 5)
assert abs(bo - (30 + math.pi)) < 0.05 and abs(bi - 22.5) < 0.05, (bo, bi)
assert bo > bi  # hook: the outside strip is bigger

# corner slices: 360 - 90 - 90 - angle = turn angle; together one full turn
turns = [180 - a for a in (90, math.degrees(math.atan2(5, 12)), math.degrees(math.atan2(12, 5)))]
assert abs(sum(turns) - 360) < 1e-9

# bank answer (skipped where the vnt repo is absent)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-021" and "prompt" in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((q for v in o if (q := find(v))), None)
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 2 and "105" in q["choices"][2]

# traps (rational parts): A outside only, B hole = half, D no hole, E adds 15
assert (out, 60 - 15, out + 30, 60 + 15) == (30, 45, 60, 75)

# asked-scene dots: 0.5 from the long leg, outside and inside
S = [(0, 0), (12, 0), (0, 5)]
near = lambda x, y: min(seg_dist(x, y, S[k], S[(k + 1) % 3]) for k in range(3))
assert near(8, -0.5) == 0.5 and near(5, 0.5) == 0.5 and abs(near(2, 2) - 2) < 1e-9
# solution 2's sample point (4, 2): 5x + 12y + 13d = 60
assert abs(5 * 4 + 12 * 2 + 13 * seg_dist(4, 2, (12, 0), (0, 5)) - 60) < 1e-9

# variant 9-12-15
vo, vi, vh, vr, vlegs, _ = exact(12, 9, 15)
assert (vo, vi, vh, vr, vlegs) == (36, 30, 24, 3, (8, 6)) and vo + vi == 66
bo, bi = brute(12, 9)
assert abs(bo + bi - (66 + math.pi)) < 0.05, (bo, bi)

nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 105, [l for l in lines if len(l) > 105]
print("all checks pass;", len(lines), "lines")
