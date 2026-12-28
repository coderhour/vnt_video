"""Checks every number in the script and brief. Run: python3 verify.py"""
import json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def brute(ab, k):
    """Largest area over all valid triangles, from side lengths only (Heron; no circle, no coordinates)."""
    lo, hi, n = ab / (k + 1), ab / (k - 1), 400000   # triangle inequality for PB = t, PA = k t
    best = (0, 0)
    for i in range(1, n):
        t = lo + (hi - lo) * i / n
        s = (ab + t + k * t) / 2
        best = max(best, (math.sqrt(max(0, s * (s - ab) * (s - t) * (s - k * t))), t))
    return best


area, t = brute(6, 2)
assert abs(area - 12) < 1e-6 and abs(t * t - 20) < 1e-2


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c5-104": return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (r := find(v)): return r


q = find(json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json").read_text()))
assert q["correct_index"] == 1 and [c.strip("\\()") for c in q["choices"]] == ["6", "12", "16", "18", "24"]


def ang(p, u, v):
    a, b = math.atan2(u[1] - p[1], u[0] - p[0]), math.atan2(v[1] - p[1], v[0] - p[0])
    d = abs(math.degrees(a - b)) % 360
    return min(d, 360 - d)


def plane(ab, k, c, r):
    """B = (0, 0), A = (-ab, 0): the circle (center c past B, radius r) is exactly where PA = k PB, and D, E bisect."""
    A, B, D, E = (-ab, 0), (0, 0), (c - r, 0), (c + r, 0)
    for i in range(1, 360):
        if i == 180: continue
        a = math.radians(i)
        P = (c + r * math.cos(a), r * math.sin(a))
        assert abs(math.dist(P, A) - k * math.dist(P, B)) < 1e-9
        ext = (2 * P[0] + ab, 2 * P[1])  # A P stretched past P
        assert abs(ang(P, A, D) - ang(P, D, B)) < 1e-6 and abs(ang(P, B, E) - ang(P, E, ext)) < 1e-6
        assert abs(ang(P, D, E) - 90) < 1e-6 and abs(math.dist(P, (c, 0)) - r) < 1e-9
    for i in range(-300, 300, 3):    # nothing off the circle works
        for j in range(1, 150, 3):
            P = (i / 10, j / 10)
            on = abs(math.hypot(P[0] - c, P[1]) - r) < 1e-9
            assert (abs(math.dist(P, A) - k * math.dist(P, B)) < 1e-9) == on


plane(6, 2, 2, 4)
# Solution 1: each algebra row, for any x and h (not only on the circle)
for x in range(-9, 10):
    assert (6 + x) ** 2 == 36 + 12 * x + x * x and (x - 2) ** 2 == x * x - 4 * x + 4
    assert 12 + 4 * x - x * x == 16 - (x - 2) ** 2 <= 16
    for h in range(10):
        assert (6 + x) ** 2 + h * h - 4 * x * x - 4 * h * h == 3 * (12 + 4 * x - x * x - h * h)
assert 2**2 + 4**2 == 4 + 16 == 20 and (6 + 2) ** 2 + 4**2 == 64 + 16 == 80 == 4 * 20 and 6 * 4 / 2 == 12
# Solution 2: spots D(-2) and E(6)
assert 4 + 2 == 6 and 4 == 2 * 2 and 6 + 6 == 12 == 2 * 6 and 2 + 6 == 8 == 2 * 4
# traps: heights BD, BE, DE; no half; base DE instead of AB
assert [6 * h // 2 for h in (2, 6, 8)] == [6, 18, 24] and 6 * 4 == 24 and 8 * 4 // 2 == 16
assert abs(max(8 * 4 * math.sin(math.radians(i)) / 2 for i in range(181)) - 16) < 1e-9  # largest triangle DPE

# variant: AB = 24, PA = 5 PB
area, t = brute(24, 5)
assert abs(area - 60) < 1e-6
plane(24, 5, 1, 5)
assert 20 + 4 == 24 and 20 == 5 * 4 and 24 + 6 == 30 == 5 * 6 and 4 + 6 == 10 == 2 * 5 and 24 * 5 / 2 == 60

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
m = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(m["title"]) <= 60 and m["question_id"].endswith(":c5-104")
for name, ab, c, r, d in [("P1", 6, 2, 4, 130), ("P2", 6, 2, 4, 45), ("P3", 6, 2, 4, 90), ("variant P", 24, 1, 5, 130)]:
    P = (c + r * math.cos(math.radians(d)), r * math.sin(math.radians(d)))
    print(name, d, [round(v, 3) for v in P], "PA", round(math.dist(P, (-ab, 0)), 3), "PB", round(math.dist(P, (0, 0)), 3))
print("all checks pass,", len(lines), "lines")
