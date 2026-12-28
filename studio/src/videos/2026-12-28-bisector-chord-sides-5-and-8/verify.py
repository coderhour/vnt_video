"""Checks for amc_practice_amc10_geometry_template:c1-623: angle A = 60, AB = 5, AC = 8; the bisector of A meets
the circumcircle again at M; AM = ? Run: python3 verify.py (asserts everything, prints the screen coordinates)."""
import json
from math import sqrt, isclose, cos, sin, radians, acos, degrees, atan2, pi
from pathlib import Path

S3 = sqrt(3)
CHOICES = [7 * S3 / 3, 40 * S3 / 13, 13 * S3 / 3, 13 * S3 / 2, 13 * S3]
CORRECT_INDEX = 2


def sub(p, q): return (p[0] - q[0], p[1] - q[1])
def dot(p, q): return p[0] * q[0] + p[1] * q[1]
def dist(p, q): return sqrt(dot(sub(p, q), sub(p, q)))
def along(p, q, t): return (p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1]))
def foot(p, a, b): return along(a, b, dot(sub(p, a), sub(b, a)) / dot(sub(b, a), sub(b, a)))
def angle(v, p, q): return degrees(acos(dot(sub(p, v), sub(q, v)) / (dist(p, v) * dist(q, v))))


def solve(AB, AC, deg):
    """A at the origin, B on the +x axis; M = second intersection of the bisector with the circumcircle."""
    A, B = (0.0, 0.0), (float(AB), 0.0)
    C = (AC * cos(radians(deg)), AC * sin(radians(deg)))
    ox = AB / 2                                      # circumcentre: O.B = AB^2/2, O.C = AC^2/2
    oy = (AC * AC / 2 - ox * C[0]) / C[1]
    O = (ox, oy)
    u = (cos(radians(deg / 2)), sin(radians(deg / 2)))
    t = 2 * dot(u, O)
    M = (t * u[0], t * u[1])
    for p in (B, C, M): assert isclose(dist(O, p), dist(O, A))
    s = (B[0] * (C[1] - B[1]) - B[1] * (C[0] - B[0])) / (u[0] * (C[1] - B[1]) - u[1] * (C[0] - B[0]))
    K = (s * u[0], s * u[1])                         # bisector meets BC
    return dict(A=A, B=B, C=C, O=O, M=M, K=K, P=foot(M, A, B), Q=foot(M, A, C), H=foot(C, A, B), N=along(B, C, .5))


# ---- main question ----
F = solve(5, 8, 60)
A, B, C, M, K, P, Q, H, N = (F[k] for k in "ABCMKPQHN")
AM = dist(A, M)
assert [i for i, c in enumerate(CHOICES) if isclose(c, AM)] == [CORRECT_INDEX]
# hook and payoff: AC is a little longer than AM, about seven and a half
assert AM < 8 and abs(AM - 7.5) < .01

# ---- solution 1 ----
MB, MC = dist(M, B), dist(M, C)
assert isclose(angle(A, B, M), 30) and isclose(angle(A, C, M), 30) and isclose(MB, MC)
assert isclose(dist(M, P), dist(M, Q)) and isclose(dist(A, P), dist(A, Q))
assert isclose(dist(B, P), 1.5) and isclose(dist(C, Q), 1.5) and 5 + 1.5 == 8 - 1.5 == 13 / 2
assert isclose(dist(A, P), 6.5) and isclose(dist(A, Q), 6.5)   # P past B (6.5 > 5), Q before C (6.5 < 8)
assert isclose(dist(P, M), 6.5 / S3) and isclose(AM, 2 * 6.5 / S3) and isclose(AM, 13 / S3)

# ---- solution 2 ----
assert isclose(dist(A, H), 4) and isclose(dist(C, H), 4 * S3) and isclose(dist(H, B), 1) and isclose((4 * S3) ** 2, 48)
assert isclose(dist(B, C), 7) and 48 + 1 == 49
assert isclose(angle(B, M, C), 30) and isclose(angle(A, M, C), 30) and isclose(angle(N, M, B), 90)
assert isclose(dist(B, N), 3.5) and isclose(MB, 2 * 3.5 / S3) and isclose(MB, 7 / S3)
assert isclose(AM * 7, 5 * MC + 8 * MB) and isclose(7 * AM, 13 * 7 / S3)

# ---- wrong choices ----
assert isclose(CHOICES[0], MB)                                 # the chord MB
assert isclose(CHOICES[1], dist(A, K))                         # stops at side BC
assert isclose(dist(K, foot(K, A, B)), dist(A, K) / 2) and isclose(dist(K, foot(K, A, C)), dist(A, K) / 2)
assert isclose(.5 * 5 * 4 * S3, 10 * S3) and isclose(13 / 4 * dist(A, K), 10 * S3)
assert isclose(CHOICES[3], 13 / 2 * S3)                        # AP taken as the short leg: the other leg
assert isclose(CHOICES[4], 2 * CHOICES[3])                     # ... then doubled

# ---- the figure before the pause is off-scale: using 5 or 8 as a ruler for AM never lands nearest the answer ----
PRE = dict(A=(528.6, 151.6), B=(278.1, 552.6), C=(841.9, 552.6), M=(560, 750), O=(560, 450))
assert all(abs(dist(PRE["O"], PRE[p]) - 300) < .1 for p in "ABCM")
assert abs(angle(PRE["A"], PRE["B"], PRE["M"]) - angle(PRE["A"], PRE["C"], PRE["M"])) < .1   # still a true bisector
for p, n in (("B", 5), ("C", 8)):
    read = n * dist(PRE["A"], PRE["M"]) / dist(PRE["A"], PRE[p])
    assert min(CHOICES, key=lambda c: abs(c - read)) != CHOICES[CORRECT_INDEX], (p, read)

# ---- variant: right angle, 6 and 8 ----
V = solve(6, 8, 90)
assert isclose(dist(V["M"], V["B"]), dist(V["M"], V["C"]))
assert isclose(dist(V["B"], V["P"]), 1) and isclose(dist(V["C"], V["Q"]), 1) and isclose(dist(V["A"], V["P"]), 7)
assert isclose(dist(V["P"], V["M"]), 7) and isclose(angle(V["A"], V["B"], V["M"]), 45)
assert isclose(dist(V["A"], V["M"]), 7 * sqrt(2))

# ---- recap: M equally far from B and C, AP = the average of AB and AC, on many triangles ----
for b in range(2, 15):
    for c in range(2, 15):
        for deg in range(10, 180, 10):
            T = solve(b, c, deg)
            assert isclose(dist(T["M"], T["B"]), dist(T["M"], T["C"]))
            assert isclose(dist(T["A"], T["P"]), (b + c) / 2, abs_tol=1e-9)

# ---- narration shape ----
nar = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(nar["captions"]) <= set(lines)
assert all(len(nar["captions"].get(l, l)) <= 95 for l in lines)


# ---- screen coordinates (px, y down): circle centre (560, 450), radius 300, M at the bottom, B left ----
def screen(T):
    k = 300 / dist(T["O"], T["A"])
    rot = pi / 2 - atan2(T["M"][1] - T["O"][1], T["M"][0] - T["O"][0])
    out = {}
    for n, p in T.items():
        x, y = sub(p, T["O"])
        out[n] = (560 + k * (x * cos(rot) - y * sin(rot)), 450 + k * (x * sin(rot) + y * cos(rot)))
    if out["B"][0] > out["C"][0]: out = {n: (1120 - x, y) for n, (x, y) in out.items()}
    return out, k


for name, T in (("main", F), ("variant", V)):
    pts, k = screen(T)
    print(f"{name}: {k:.3f} px per unit", {n: (round(x, 1), round(y, 1)) for n, (x, y) in pts.items()})
    assert max(y for _, y in pts.values()) <= 750.001
    print("   angles A B C:", *(round(angle(T[v], T[p], T[q]), 1) for v, p, q in ("ABC", "BAC", "CAB")))
print("all checks passed; AM =", AM, "lines:", len(lines))
