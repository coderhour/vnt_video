"""Verify c1-089: lines l and m cross at O at 40 deg; P on l; count Q on m with OPQ isosceles.

Run: python3 verify.py
"""
import math

CORRECT_INDEX = 2
CHOICES = [2, 3, 4, 5, 6]
EPS = 1e-9


def setup(deg):
    a = math.radians(deg)
    O = (0.0, 0.0)
    P = (1.0, 0.0)          # OP = 1 along l
    u = (math.cos(a), math.sin(a))  # unit vector along m
    return O, P, u


def dist(A, B):
    return math.hypot(A[0] - B[0], A[1] - B[1])


def on_m(u, t):
    return (t * u[0], t * u[1])


def angle_at(V, A, B):
    v1 = (A[0] - V[0], A[1] - V[1])
    v2 = (B[0] - V[0], B[1] - V[1])
    c = (v1[0] * v2[0] + v1[1] * v2[1]) / (math.hypot(*v1) * math.hypot(*v2))
    return math.degrees(math.acos(max(-1, min(1, c))))


def brute_points(deg):
    """Independent numeric search: scan t on m, find roots of each 'two sides equal' condition."""
    O, P, u = setup(deg)
    conds = {
        "OQ=OP": lambda t: dist(O, on_m(u, t)) - dist(O, P),
        "PQ=PO": lambda t: dist(P, on_m(u, t)) - dist(P, O),
        "QO=QP": lambda t: dist(on_m(u, t), O) - dist(on_m(u, t), P),
    }
    found = {}
    N = 400000
    lo, hi = -10.0, 10.0
    for name, f in conds.items():
        roots = []
        prev_t, prev_v = lo, f(lo)
        for i in range(1, N + 1):
            t = lo + (hi - lo) * i / N
            v = f(t)
            if abs(v) < 1e-12 or prev_v * v < 0 or (abs(v) < 1e-6 and abs(prev_v) < 1e-6):
                a, b = prev_t, t
                for _ in range(80):
                    m = (a + b) / 2
                    if f(a) * f(m) <= 0:
                        b = m
                    else:
                        a = m
                r = (a + b) / 2
                if abs(f(r)) < 1e-7 and not any(abs(r - x) < 1e-5 for x in roots):
                    roots.append(r)
            prev_t, prev_v = t, v
        found[name] = roots
    return found


def count(deg, include_O=False, verbose=False):
    found = brute_points(deg)
    pts = []
    for name, roots in found.items():
        for r in roots:
            if not include_O and abs(r) < 1e-6:
                continue  # Q at O: no triangle
            if not any(abs(r - x) < 1e-6 for x in pts):
                pts.append(r)
    if verbose:
        print(f"  angle {deg}: roots per case (t = signed OQ, OP = 1):")
        for name, roots in found.items():
            print(f"    {name}: {[round(r, 4) for r in roots]}")
        print(f"  distinct valid Q: {sorted(round(p, 4) for p in pts)}")
    return len(pts), found


# ---- main question ----
print("Main question (40 degrees):")
n, found = count(40, verbose=True)
assert n == 4, n
assert CHOICES[CORRECT_INDEX] == n
c40 = math.cos(math.radians(40))
# case 1: t = +1 and -1
assert sorted(round(r, 6) for r in found["OQ=OP"]) == [-1.0, 1.0]
# case 2: O itself (t=0) plus t = 2cos40
assert sorted(round(r, 6) for r in found["PQ=PO"]) == [0.0, round(2 * c40, 6)]
# case 3: one point, t = 1/(2cos40)
assert [round(r, 6) for r in found["QO=QP"]] == [round(1 / (2 * c40), 6)]
print("  case counts: 2, 1 (O excluded), 1 -> 4 = choice C OK")

# ---- Solution 2: angles of each triangle ----
O, P, u = setup(40)
print("Solution 2 (angles at O, P, Q):")
angP = []
for t in [-1, 1, 2 * c40, 1 / (2 * c40)]:
    Q = on_m(u, t)
    angs = (angle_at(O, P, Q), angle_at(P, O, Q), angle_at(Q, O, P))
    print(f"  t={t:+.4f}: O={angs[0]:.1f}, P={angs[1]:.1f}, Q={angs[2]:.1f}, sum={sum(angs):.1f}")
    angP.append(round(angs[1], 6))
expected = [(140, 20, 20), (40, 70, 70), (40, 100, 40), (40, 40, 100)]
for t, e in zip([-1, 1, 2 * c40, 1 / (2 * c40)], expected):
    Q = on_m(u, t)
    got = (angle_at(O, P, Q), angle_at(P, O, Q), angle_at(Q, O, P))
    assert all(abs(g - x) < 1e-6 for g, x in zip(got, e)), (got, e)
assert 180 - 40 == 140 and (180 - 140) / 2 == 20 and (180 - 40) / 2 == 70 and 180 - 2 * 40 == 100
assert 2 * 140 > 180  # 140 can't be a base angle
assert len(set(angP)) == 4, angP  # angle at P: 20, 70, 40, 100 -> four different spots
print("  angles at P all different:", sorted(angP), "OK")

# ---- Traps ----
print("Traps:")
case1 = len(found["OQ=OP"])
assert case1 == 2 == CHOICES[0]                     # A: only compass on O
assert case1 - 1 + 1 + 1 == 3 == CHOICES[1]         # B: miss the far (140 deg) spot
n_with_O, _ = count(40, include_O=True)
assert n_with_O == 5 == CHOICES[3]                  # D: count O itself in case 2
assert 3 * 2 == 6 == CHOICES[4]                     # E: two points per case
print("  A=2, B=3, D=5, E=6 reproduced OK")

# ---- Variant: 60 degrees ----
print("Variant (60 degrees):")
nv, fv = count(60, verbose=True)
assert nv == 2, nv
assert (180 - 60) / 2 == 60  # equilateral: case 2 and case 3 land on the case-1 point
assert all(abs(r - 1) < 1e-6 or abs(r) < 1e-6 for r in fv["PQ=PO"])
assert all(abs(r - 1) < 1e-6 for r in fv["QO=QP"])
print("  variant answer 2 OK")

# ---- Sanity: other angles ----
for d in [20, 50, 75, 85]:
    assert count(d)[0] == 4, d
print("Sanity (20,50,75,85 -> 4) OK")
print("ALL CHECKS PASSED")
