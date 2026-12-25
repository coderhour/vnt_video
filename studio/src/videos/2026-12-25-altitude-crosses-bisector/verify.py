"""Exact + numeric checks for amc_practice_amc10_geometry_template:c5-130 and its variant."""
import json
from fractions import Fraction as F
from math import atan2, degrees, dist, hypot, isclose, isqrt
from pathlib import Path


def figure(ca, cb):
    """C(0,0), A(ca,0), B(0,cb). P, Q found only from the definitions (altitude, unit-vector bisector)."""
    A, B, C = (ca, 0), (0, cb), (0, 0)
    ab = hypot(ca, cb)
    H = (ca * cb * cb / ab**2, ca * ca * cb / ab**2)
    assert isclose(H[0] * -ca + H[1] * cb, 0, abs_tol=1e-7)  # CH perpendicular to AB
    assert isclose(H[0] / ca + H[1] / cb, 1)  # H on AB
    d = (-1 - ca / ab, cb / ab)  # unit(A->C) + unit(A->B)
    Q = (0, -ca / d[0] * d[1])
    t = ca / (H[0] / H[1] * d[1] - d[0])  # A + t d lies on line CH
    P = (ca + t * d[0], t * d[1])
    foot = (ca + ca * (-ca / ab), ca * (cb / ab))  # foot of Q on AB is ca away from A
    assert isclose(dist(Q, foot), Q[1])  # Q is equally far from CA and AB
    assert isclose((Q[0] - foot[0]) * -ca + (Q[1] - foot[1]) * cb, 0, abs_tol=1e-6)
    return dict(A=A, B=B, C=C, H=H, P=P, Q=Q, foot=foot)


def angle(x, v, y):
    a = degrees(atan2(x[1] - v[1], x[0] - v[0]) - atan2(y[1] - v[1], y[0] - v[0])) % 360
    return min(a, 360 - a)


def solve(ca, cb):
    ab = isqrt(ca * ca + cb * cb)
    assert ab * ab == ca * ca + cb * cb
    # Solution 1: doubled areas ca*x + ab*x = ca*cb
    x = F(ca * cb, ca + ab)
    # Solution 2: CP is ab parts of (ab + ca) of the altitude
    ch = F(ca * cb, ab)
    assert ch * F(ab, ab + ca) == x
    f = figure(ca, cb)
    C, P, Q, H, A = (f[k] for k in "CPQHA")
    assert isclose(dist(C, P), x) and isclose(dist(C, Q), x) and isclose(dist(C, H), ch)
    assert isclose(dist(C, P) / dist(P, H), ab / ca) and isclose(dist(A, C) / dist(A, H), ab / ca)
    half = angle(C, A, Q)
    assert isclose(half, angle(Q, A, f["B"]))
    for a in (angle(C, Q, A), angle(A, P, H), angle(C, P, Q)):
        assert isclose(a, 90 - half)
    return x, ch


x, ch = solve(7, 24)
assert (7**2, 24**2, 7**2 + 24**2, 7 * 24, 7 + 25) == (49, 576, 625, 168, 32)
assert x == F(168, 32) == F(21, 4) and ch == F(168, 25) < 7
choices = [F(21, 4), F(168, 31), F(168, 25), F(7), F(75, 4)]
assert choices.index(x) == 0
assert F(7, 7 + 24) * 24 == choices[1]  # legs' ratio
assert 24 - x == choices[4]  # QB

v, _ = solve(8, 15)
assert 64 + 225 == 289 == 17**2 and 8 * 15 == 120 and 8 + 17 == 25 and v == F(120, 25) == F(24, 5)

# Drawn figure (not to scale, px, y up): the equal pair stays equal, other pairs look different
d = figure(320, 760)
cp, cq = dist(d["C"], d["P"]), dist(d["C"], d["Q"])
assert isclose(cp, cq)
assert dist(d["P"], d["Q"]) / cp > 1.1 and dist(d["A"], d["P"]) / cp < 0.75 and 320 / cp > 1.4

n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60
assert set(n.get("captions", {})) <= set(lines)

if __name__ == "__main__":
    print({k: tuple(round(c, 1) for c in p) for k, p in d.items()}, "CP", round(cp, 1),
          "PQ", round(dist(d["P"], d["Q"]), 1), "AP", round(dist(d["A"], d["P"]), 1), "CH", round(dist(d["C"], d["H"]), 1))
    print("ok:", x, v, "lines:", len(lines), "long:", [l for l in lines if len(n.get("captions", {}).get(l, l)) > 100])
