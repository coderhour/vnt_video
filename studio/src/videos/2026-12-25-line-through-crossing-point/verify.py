"""Checks for amc_practice_amc10_mock_test_template:c2-028 and every number in narration.json / brief.md."""
import json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
sub = lambda u, v: (u[0] - v[0], u[1] - v[1])
near = lambda a, b, e=1e-9: abs(a - b) < e


def setup(r1, r2, c):
    x = (r1 * r1 + c * c - r2 * r2) / (2 * c)
    h = math.sqrt(r1 * r1 - x * x)
    return (0.0, 0.0), (float(c), 0.0), (x, h), (x, -h)


def again(A, center, r, d):
    """Second hit of the line A + t d (|d| = 1) with a circle, by solving the quadratic (no midpoint idea used)."""
    w = sub(A, center)
    b, c = 2 * dot(w, d), dot(w, w) - r * r
    s = math.sqrt(max(0.0, b * b - 4 * c))
    t = max(((-b + s) / 2, (-b - s) / 2), key=abs)
    return (A[0] + t * d[0], A[1] + t * d[1]), t


def angle(at, u, v):
    a, b = sub(u, at), sub(v, at)
    return math.degrees(math.acos(max(-1, min(1, dot(a, b) / math.hypot(*a) / math.hypot(*b)))))


def config(r1, r2, c, deg):
    O1, O2, A, B = setup(r1, r2, c)
    d = (math.cos(math.radians(deg)), math.sin(math.radians(deg)))
    P, tp = again(A, O1, r1, d)
    Q, tq = again(A, O2, r2, d)
    return O1, O2, A, B, d, P, Q, tp, tq


def greatest(r1, r2, c):
    best = (0, None)
    for i in range(18000):                       # every direction, 0.01 degree steps
        deg = i / 100 - 90
        O1, O2, A, B, d, P, Q, tp, tq = config(r1, r2, c, deg)
        L = math.dist(P, Q)
        if L > best[0]:
            best = (L, deg)
        M = ((A[0] + P[0]) / 2, (A[1] + P[1]) / 2)
        N = ((A[0] + Q[0]) / 2, (A[1] + Q[1]) / 2)
        assert near(dot(sub(M, O1), d), 0, 1e-6) and near(dot(sub(N, O2), d), 0, 1e-6)
        gap = math.dist(M, N)
        assert near(L, 2 * gap, 1e-6) and gap <= c + 1e-9
        K = (O1[0] + N[0] - M[0], O1[1] + N[1] - M[1])     # gap slid to the first center
        assert near(dot(sub(K, O1), sub(K, O2)), 0, 1e-6)  # right angle at K, hypotenuse O1O2
        if tp * tq > 0:                                    # same side: part of one chord
            assert L <= max(abs(tp), abs(tq)) <= 2 * max(r1, r2) + 1e-9
        if min(abs(tp), abs(tq), L) > 0.05:                # solution 2: fixed angles at P and Q
            assert near(angle(P, B, Q), angle(O1, B, O2), 1e-4)
            assert near(angle(Q, B, P), angle(O2, B, O1), 1e-4)
    return best


L, deg = greatest(7, 9, 10)
assert near(L, 20, 1e-6) and near(deg, 0)
choices = [10, 14, 16, 20, 32]
assert choices.index(round(L)) == 3
assert (10, 2 * 7, 7 + 9, 2 * 7 + 2 * 9) == (choices[0], choices[1], choices[2], choices[4])
assert 9 - 7 < 10 < 9 + 7

# the longest position: BP and BQ are diameters, both angles at A are right angles
O1, O2, A, B, d, P, Q, tp, tq = config(7, 9, 10, 0)
assert near(math.dist(B, P), 14) and near(math.dist(B, Q), 18) and tp < 0 < tq
assert near(angle(A, B, P), 90, 1e-4) and near(angle(A, B, Q), 90, 1e-4)

# variant
assert 8 ** 2 + 15 ** 2 == 64 + 225 == 289 == 17 ** 2
L, deg = greatest(8, 15, 17)
assert near(L, 34, 1e-6) and near(deg, 0)
O1, O2, A, B = setup(8, 15, 17)
assert near(angle(A, O1, O2), 90, 1e-4)

# figure coordinates in brief.md
def at(r1, r2, c, deg, **pts):
    O1, O2, A, B, d, P, Q, tp, tq = config(r1, r2, c, deg)
    M, N = [((A[0] + Z[0]) / 2, (A[1] + Z[1]) / 2) for Z in (P, Q)]
    K = (N[0] - M[0], N[1] - M[1])
    have = dict(A=A, B=B, P=P, Q=Q, M=M, N=N, K=K)
    for k, v in pts.items():
        assert math.dist(have[k], v) < 0.011, (k, have[k], v)
    return tp, tq

tp, tq = at(7, 9, 10, 25, A=(3.4, 6.119), B=(3.4, -6.119), P=(-6.87, 1.33), Q=(9.56, 8.99), M=(-1.74, 3.72), N=(6.48, 7.55), K=(8.21, 3.83))
assert tp < 0 < tq
at(7, 9, 10, 0, P=(-3.4, 6.119), Q=(16.6, 6.119), M=(0, 6.119), N=(10, 6.119))
tp, tq = at(7, 9, 10, -60, P=(7.0, -0.11), Q=(12.0, -8.78), M=(5.2, 3.0), N=(7.7, -1.33))
assert 0 < tp < tq
for deg in range(-20, 43):                       # sweep range: A stays between P and Q
    tp, tq = at(7, 9, 10, deg)
    assert tp < 0 < tq
at(8, 15, 17, 20, A=(3.765, 7.059), P=(-7.42, 2.99), Q=(22.60, 13.92))
at(8, 15, 17, 0, P=(-3.765, 7.059), Q=(30.235, 7.059))

# script and packaging
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines) and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 108 for l in lines), [l for l in lines if len(n["captions"].get(l, l)) > 108]
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert meta["title"] == n["title"] and len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"]
print("ok:", len(lines), "lines, answer 20 (D), variant 34")
