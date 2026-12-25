"""Checks every number in the script: python3 verify.py (any working directory)."""
import json
from itertools import product
from math import cos, hypot, isclose, pi, sin, sqrt, tan
from pathlib import Path

HERE = Path(__file__).resolve().parent
SLUG = HERE.name
r2, r3 = sqrt(2), sqrt(3)


def bisect(f, lo, hi):
    """Root of f on [lo, hi], f(lo) and f(hi) of opposite sign."""
    s = f(lo) > 0
    for _ in range(200):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if (f(m) > 0) == s else (lo, m)
    return lo


def solve(angle):
    """Radii and centers of A, B, C from distances only (no step rule). One side is the x-axis."""
    k = 1 / tan(angle / 2)  # a circle of radius r touching both sides has its center at (k r, r)
    a = (k, 1.0)
    b = bisect(lambda r: hypot(k - k * r, 1 - r) - (1 + r), 1e-9, 1 - 1e-9)
    B = (k * b, b)
    # circle on the x-axis at t touching A: r = (t-k)^2/4. Find every t where it also touches B, on a fine scan.
    rad = lambda t: (t - k) ** 2 / 4
    f = lambda t: hypot(t - B[0], rad(t) - b) - (b + rad(t))
    ts = [-20 + i * 0.001 + 1e-5 for i in range(40000)]
    roots = [bisect(f, u, v) for u, v in zip(ts, ts[1:]) if (f(u) > 0) != (f(v) > 0)]
    dist2 = lambda x, y: x * sin(angle) - y * cos(angle)  # signed distance to the other side, > 0 inside
    ok = [(t, rad(t)) for t in roots if 0 < rad(t) < b and t > 0 and dist2(t, rad(t)) > rad(t)]
    assert len(ok) == 1, ok  # exactly one circle C on this side
    return k, b, ok[0]


# the question
k, r, (t, x) = solve(pi / 2)
choices = [17 - 12 * r2, (3 - 2 * r2) / 2, (2 - r2) / 4, 3 - 2 * r2, (r2 - 1) / 2]
assert [i for i, c in enumerate(choices) if isclose(c, x, rel_tol=1e-9)] == [1]
assert isclose(k, 1) and isclose(r, 3 - 2 * r2) and isclose(x, r / 2) and isclose(t, r2 - 1)
# circles touching from inside: a circle on the floor can touch A (or B) internally only at that circle's own floor point, so C can't.

# solution 1
assert isclose(r2 * r + r + 1, r2) and isclose((r2 + 1) * r, r2 - 1) and isclose((r2 + 1) * (r2 - 1), 1)
assert isclose(sqrt(r), r2 - 1) and isclose(1 + sqrt(r), r2)
for p, q in product(range(1, 9), repeat=2):
    assert (p + q) ** 2 - (p - q) ** 2 == 4 * p * q
assert isclose(1 - t, 2 * sqrt(x)) and isclose(t - r, 2 * sqrt(x) * sqrt(r)) and isclose(1 - r, 2 * sqrt(r))
assert isclose(sqrt(x) * (1 + sqrt(r)), sqrt(r)) and isclose(sqrt(x), sqrt(r) / r2)

# solution 2
assert isclose(r + 2 * sqrt(r), 1) and isclose((1 + sqrt(r)) ** 2, 2)
assert isclose(1 / sqrt(r), r2 + 1) and isclose(1 / sqrt(x), 1 / sqrt(r) + 1) and isclose(1 / sqrt(x), 2 + r2)
assert isclose(1 / (2 + r2), (2 - r2) / 2) and isclose(((2 - r2) / 2) ** 2, (6 - 4 * r2) / 4) and isclose((6 - 4 * r2) / 4, x)

# traps
assert isclose(choices[0], r * r)  # A: next circle touching both sides (each is r times the one before)
assert not isclose(hypot(1 - r * r, 1 - r * r), 1 + r * r)  # ... and it does not touch circle A
assert isclose(1 / (1 / r + 1), choices[2])  # C: forgot the roots
assert isclose(1 / r + 1, 4 + 2 * r2)
assert isclose(choices[4], sqrt(r) / 2) and choices[4] > choices[3]  # E

# variant: 60 degrees
k3, rv, (tv, xv) = solve(pi / 3)
assert isclose(k3, r3) and isclose(hypot(k3, 1), 2) and isclose(rv, 1 / 3) and isclose(2 * rv + rv + 1, 2)
assert isclose(sqrt(xv) * (1 + sqrt(rv)), sqrt(rv)) and isclose((r3 + 1) * sqrt(xv), 1)
assert isclose(sqrt(xv), (r3 - 1) / 2) and isclose(xv, (2 - r3) / 2) and isclose(tv, 1)

# script limits and links
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
root = next(p for p in HERE.parents if (p / "videos").is_dir() and (p / "studio").is_dir())
m = json.loads((root / "videos" / SLUG / "meta.json").read_text())
assert len(m["title"]) <= 60 and m["question_id"].endswith("geometry_template:c2-062") and "\n0:00 The question" in m["description"]
print(f"ok: r={r:.5f} x={x:.5f} t={t:.5f}; variant x={xv:.5f}; {len(lines)} lines")
