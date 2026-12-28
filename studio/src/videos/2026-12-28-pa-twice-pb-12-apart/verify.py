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


area, t = brute(12, 2)
assert abs(area - 48) < 1e-6 and abs(t * t - 80) < 1e-2
bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json").read_text())


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c4-118": return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (r := find(v)): return r


q = find(bank)
assert q["correct_index"] == 2 and [c.strip("\\()") for c in q["choices"]] == ["24", "36", "48", "96", "192"]

# Coordinates: B = (0, 0), A = (-12, 0). Every direction from B gives exactly one P.
A, B, D, E, M = (-12, 0), (0, 0), (-4, 0), (12, 0), (4, 0)
for i in range(1, 360):
    if i == 180: continue
    a = math.radians(i)
    P = (4 + 8 * math.cos(a), 8 * math.sin(a)); x, h = P
    PA, PB = math.dist(P, A), math.dist(P, B)
    assert abs(PA - 2 * PB) < 1e-9
    assert abs((12 + x) ** 2 + h * h - 4 * x * x - 4 * h * h) < 1e-9
    assert abs(48 + 8 * x - x * x - h * h) < 1e-9 and abs(64 - (x - 4) ** 2 - h * h) < 1e-9
    ang = lambda u, v: math.degrees(math.acos(max(-1, min(1, ((u[0]-x)*(v[0]-x) + (u[1]-h)*(v[1]-h)) / math.dist(P, u) / math.dist(P, v)))))
    ext = (2 * x + 12, 2 * h)  # A P stretched past P
    assert abs(ang(A, D) - ang(D, B)) < 1e-5 and abs(ang(B, E) - ang(E, ext)) < 1e-5 and abs(ang(D, E) - 90) < 1e-5
# and nothing off the circle works
for i in range(-160, 170, 3):
    for j in range(1, 120, 3):
        x, h = i / 10, j / 10
        on = abs(math.hypot(x - 4, h) - 8) < 1e-9
        assert (abs(math.dist((x, h), A) - 2 * math.dist((x, h), B)) < 1e-9) == on

assert math.dist(D, A) == 8 and math.dist(D, B) == 4 and math.dist(E, A) == 24 and math.dist(E, B) == 12 and math.dist(D, E) == 16
assert 4**2 + 64 == 80 and 16**2 + 64 == 320 == 4 * 80 and 12 * 8 / 2 == 48
# traps
assert math.dist(M, B) == 4 and 12 * 4 / 2 == 24                      # A: center to B as the height
assert 12 / 2 == 6 and 12 * 6 / 2 == 36                               # B: circle with diameter AB ...
top = (-6, 6)
assert math.dist(top, A) == math.dist(top, B) and math.dist(top, (-6, 0)) == 6   # ... its top has PA = PB
assert 12 * 8 == 96 and 12 * 16 == 192                                # D: no half; E: diameter and no half

# variant: AB = 24, PA = 3 PB
area, t = brute(24, 3)
assert abs(area - 108) < 1e-5 and area != 48
assert 18 + 6 == 24 and 18 == 3 * 6 and 24 + 12 == 36 == 3 * 12 and 6 + 12 == 18 and 18 / 2 == 9 and 24 * 9 / 2 == 108
for i in range(1, 180):   # variant plane: B = (0, 0), A = (-24, 0), center (3, 0), radius 9
    a = math.radians(i); p = (3 + 9 * math.cos(a), 9 * math.sin(a))
    assert abs(math.dist(p, (-24, 0)) - 3 * math.dist(p, B)) < 1e-9

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
m = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(m["title"]) <= 60 and m["question_id"].endswith(":c4-118") and ("CHAPTERS" in m["description"] or "0:00 The question" in m["description"])
for name, d in {"P1": 130, "P2": 45, "P3": 90}.items():
    x, h = 4 + 8 * math.cos(math.radians(d)), 8 * math.sin(math.radians(d))
    print(name, d, round(x, 3), round(h, 3), "PA", round(math.dist((x, h), A), 3), "PB", round(math.dist((x, h), B), 3))
print("all checks pass,", len(lines), "lines")
