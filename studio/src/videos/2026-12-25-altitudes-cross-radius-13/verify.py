"""Checks every number in narration.json / brief.md. Runs from any directory."""
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
near = lambda a, b: abs(a - b) < 1e-9
dist = math.dist


def dot(p, q, r, s):
    return (q[0] - p[0]) * (s[0] - r[0]) + (q[1] - p[1]) * (s[1] - r[1])


def ortho(a, b, c):
    """Intersection of the altitudes from A and B, from the definition (no shortcut)."""
    u, v = (c[0] - b[0], c[1] - b[1]), (c[0] - a[0], c[1] - a[1])
    p, q = u[0] * a[0] + u[1] * a[1], v[0] * b[0] + v[1] * b[1]
    d = u[0] * v[1] - u[1] * v[0]
    return ((p * v[1] - q * u[1]) / d, (u[0] * q - v[0] * p) / d)


def acute(a, b, c):
    return min(dot(a, b, a, c), dot(b, a, b, c), dot(c, a, c, b)) > 1e-9


def scan(half, r, ah):
    """BC = 2*half on a circle of radius r: every acute A gives AH = ah, and AHCK is a parallelogram."""
    b, c, h0 = (-half, 0), (half, 0), math.sqrt(r * r - half * half)
    k, n = (half, 2 * h0), 0
    for i in range(3600):
        t = math.radians(i / 10 + 0.05)
        a = (r * math.cos(t), h0 + r * math.sin(t))
        if not acute(a, b, c):
            continue
        n += 1
        h = ortho(a, b, c)
        assert near(dist(a, h), ah) and near(dist(k, c), ah) and near(h[0], a[0])
        assert near(a[0] + c[0], h[0] + k[0]) and near(a[1] + c[1], h[1] + k[1])
        assert abs(dot(b, a, a, k)) < 1e-9 and abs(dot(c, h, a, b)) < 1e-9
    assert n > 100


scan(12, 13, 10)   # the question
scan(8, 10, 12)    # the variant

# Solution 1 and 2 arithmetic
assert 26**2 == 676 and 24**2 == 576 and 676 - 576 == 100
A, B, C, M, O = (0, 18), (-12, 0), (12, 0), (0, 0), (0, 5)
assert dist(O, A) == dist(O, B) == dist(O, C) == 13 and acute(A, B, C)
H = ortho(A, B, C)
assert near(H[0], 0) and near(H[1], 8) and near(dist(A, H), 10)
assert near(math.atan2(H[1], 12), math.atan2(12, 18))  # angle HBM = angle CAM

# Variant arithmetic
assert 20**2 - 12**2 == 400 - 144 == 256 == 16**2

# Figure coordinates in brief.md
A = (-6.6, 16.2)
assert near(dist(A, O), 13) and acute(A, B, C)
H = ortho(A, B, C)
assert near(H[0], -6.6) and near(H[1], 6.2)
foot = lambda p, q, r: (lambda t: (q[0] + t * (r[0] - q[0]), q[1] + t * (r[1] - q[1])))(dot(q, r, q, p) / dot(q, r, q, r))
E, F = foot(B, A, C), foot(C, A, B)
print("main E, F:", [tuple(round(v, 2) for v in p) for p in (E, F)])
assert dist(E, (-1.65, 11.89)) < .01 and dist(F, (-9.6, 7.2)) < .01
E = foot(B, (0, 18), C)
assert dist(E, (4.62, 11.08)) < .01
A = (-4, 6 + math.sqrt(84))
assert near(dist(A, (0, 6)), 10) and acute(A, (-8, 0), (8, 0))
assert round(A[1], 3) == 15.165 and round(ortho(A, (-8, 0), (8, 0))[1], 3) == 3.165
for x in range(-9, 7):  # glide range in sol1-slide
    assert acute((x, 5 + math.sqrt(169 - x * x)), B, C)


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-418" and "prompt" in o:
            return o
        o = list(o.values())
    return next((r for r in map(find, o) if r), None) if isinstance(o, list) else None


q = find(json.loads((ROOT.parent / "vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json").read_text()))
assert q["correct_index"] == 1 and q["choices"][1] == r"\(10\)"
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("lines:", len(lines), "longest:", max(map(len, lines)))
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"]
print("all checks pass")
