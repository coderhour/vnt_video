"""Verify amc_practice_amc8_mixed_template:c1-633 (exterior-angle bisectors form a larger triangle).

Run: python3 studio/src/videos/2026-11-29-exterior-half-lines/verify.py
Checks the answer by coordinates (construct the triangle, draw the three exterior bisectors, intersect them,
measure the angles), every number the narration says, the trap stories as spoken, the variant, and the
off-scale drawing proportions + screen coordinates for the brief.
"""
import math

CHOICES = [60, 70, 80, 100, 110]
CORRECT_INDEX = 1


def tri(a, b, c):
    """Triangle with angles a at A, b at B, c at C (degrees). B=(0,0), C=(1,0), A above."""
    assert abs(a + b + c - 180) < 1e-9
    B, C = (0.0, 0.0), (1.0, 0.0)
    # law of sines: AB = sin c / sin a (BC = 1)
    ab = math.sin(math.radians(c)) / math.sin(math.radians(a))
    A = (ab * math.cos(math.radians(b)), ab * math.sin(math.radians(b)))
    return A, B, C


def sub(p, q): return (p[0] - q[0], p[1] - q[1])
def add(p, q): return (p[0] + q[0], p[1] + q[1])
def mul(p, k): return (p[0] * k, p[1] * k)
def unit(v):
    n = math.hypot(*v)
    return (v[0] / n, v[1] / n)


def ext_bisector_dir(V, P, Q):
    """Direction of the exterior-angle bisector at V (perpendicular to the interior bisector)."""
    u, w = unit(sub(P, V)), unit(sub(Q, V))
    d = unit(sub(u, w))  # u - w is perpendicular to u + w (interior bisector)
    return d


def intersect(P, d, Q, e):
    # P + t d = Q + s e
    den = d[0] * (-e[1]) - d[1] * (-e[0])
    rx, ry = Q[0] - P[0], Q[1] - P[1]
    t = (rx * (-e[1]) - ry * (-e[0])) / den
    return add(P, mul(d, t))


def angle_at(V, P, Q):
    u, w = unit(sub(P, V)), unit(sub(Q, V))
    return math.degrees(math.acos(max(-1, min(1, u[0] * w[0] + u[1] * w[1]))))


def outer_triangle(a, b, c):
    """Return (A,B,C), (P,Q,R) with P across from A (meets the bisectors at B and C), Q across from B, R across from C,
    and the angles at P, Q, R."""
    A, B, C = tri(a, b, c)
    dA, dB, dC = ext_bisector_dir(A, B, C), ext_bisector_dir(B, A, C), ext_bisector_dir(C, A, B)
    P = intersect(B, dB, C, dC)
    Q = intersect(A, dA, C, dC)
    R = intersect(A, dA, B, dB)
    return (A, B, C), (P, Q, R), (angle_at(P, Q, R), angle_at(Q, P, R), angle_at(R, P, Q))


def close(x, y, eps=1e-6): return abs(x - y) < eps


# ---------- main question: 40 / 60 / 80 ----------
(A, B, C), (P, Q, R), (aP, aQ, aR) = outer_triangle(40, 60, 80)
print("new corners (across from 40, 60, 80):", round(aP, 6), round(aQ, 6), round(aR, 6))
assert close(aP, 70) and close(aQ, 60) and close(aR, 50)
ans = max(aP, aQ, aR)
assert close(ans, CHOICES[CORRECT_INDEX]) and close(ans, 70)
# the original corners lie ON the big triangle's sides (it "wraps" the triangle)
def on_segment(X, U, W):
    cross = (W[0] - U[0]) * (X[1] - U[1]) - (W[1] - U[1]) * (X[0] - U[0])
    dot = (X[0] - U[0]) * (W[0] - U[0]) + (X[1] - U[1]) * (W[1] - U[1])
    return abs(cross) < 1e-9 and 0 < dot < (W[0] - U[0]) ** 2 + (W[1] - U[1]) ** 2
assert on_segment(A, Q, R) and on_segment(B, P, R) and on_segment(C, P, Q)

# ---------- narration numbers ----------
# asked: exterior = 180 - inside; at the 40 corner that's 140
assert 180 - 40 == 140
# sol1-outside: 140, 120, 100; halves 70, 60, 50
ext = {40: 140, 60: 120, 80: 100}
for k, v in ext.items():
    assert 180 - k == v
half = {k: v / 2 for k, v in ext.items()}
assert half == {40: 70, 60: 60, 80: 50}
# the small triangle angles really are the half exterior angles (measured from the figure)
assert close(angle_at(A, R, B), 70) and close(angle_at(B, R, A), 60)   # corner across from 80: small triangle R-A-B
assert close(angle_at(A, Q, C), 70) and close(angle_at(C, Q, A), 50)   # across from 60: Q-A-C
assert close(angle_at(B, P, C), 60) and close(angle_at(C, P, B), 50)   # across from 40: P-B-C
# sol1 spoken order: halve only 120 and 100 -> 60, 50; corner across from 40: 180 - 60 - 50 = 70 (reveal);
# then halve 140 -> 70; across from 80: 180 - 70 - 60 = 50; across from 60: 180 - 70 - 50 = 60; 70 is the largest
assert 120 / 2 == 60 and 100 / 2 == 50 and 180 - 60 - 50 == 70
assert 140 / 2 == 70 and 180 - 70 - 60 == 50 and 180 - 70 - 50 == 60 and max(70, 50, 60) == 70
# check: 50 + 60 + 70 = 180
assert 50 + 60 + 70 == 180
# sol2: 60 = 90 - 30 (30 = half of 60), 50 = 90 - 40 (40 = half of 80); 180 - (90-30) - (90-40) = 30 + 40
assert 120 / 2 == 90 - 60 / 2 == 60 and 100 / 2 == 90 - 80 / 2 == 50
assert 180 - (90 - 30) - (90 - 40) == 30 + 40 == 70
# "half of sixty plus eighty", and sixty plus eighty is 180 - 40 = 140
assert (60 + 80) / 2 == 70 and 60 + 80 == 180 - 40 == 140 and 30 + 40 == 140 / 2 and 100 / 2 == 90 - 40
# general rule: corner = 90 - half the angle across from it (random triangles)
import random
random.seed(1)
for _ in range(200):
    a = random.uniform(5, 150); b = random.uniform(5, 175 - a); c = 180 - a - b
    _, _, (p, q, r) = outer_triangle(a, b, c)
    assert close(p, 90 - a / 2, 1e-6) and close(q, 90 - b / 2, 1e-6) and close(r, 90 - c / 2, 1e-6)
    assert max(p, q, r) < 90   # traps L7: all corners smaller than 90
assert 90 - 40 / 2 == 70 and 40 / 2 == 20
# smallest angle -> largest corner
assert min([40, 60, 80]) == 40 and close(max(aP, aQ, aR), aP)

# ---------- traps (as spoken) ----------
# 80: the original triangle's largest angle (bank choice_notes)
assert max(40, 60, 80) == 80 == CHOICES[2]
assert 80 not in {round(aP), round(aQ), round(aR)}
# 60: a real corner of the big triangle (across from 60), the middle one, not the largest
assert close(aQ, 60) and sorted([aP, aQ, aR])[1] == aQ and CHOICES[0] == 60
# 100: "what you'd get if you used the whole exterior angle at the eighty corner, without halving it"
assert 180 - 80 == 100 == CHOICES[3]
# 110: "what you'd get if you cut the INSIDE angles in half instead: at the 60 and 80 corners, 30 and 40; 180-30-40"
assert 60 / 2 == 30 and 80 / 2 == 40 and 180 - 30 - 40 == 110 == CHOICES[4]
# and that really is the angle where the two inside bisectors (from 60 and 80) meet
def int_bisector_dir(V, P_, Q_):
    return unit(add(unit(sub(P_, V)), unit(sub(Q_, V))))
I = intersect(B, int_bisector_dir(B, A, C), C, int_bisector_dir(C, A, B))
assert close(angle_at(I, B, C), 110)

# ---------- variant: 30 / 50 / 100 ----------
_, _, (vP, vQ, vR) = outer_triangle(30, 50, 100)
print("variant corners (across from 30, 50, 100):", round(vP, 6), round(vQ, 6), round(vR, 6))
vans = max(vP, vQ, vR)
assert close(vans, 75) and close(vP, 75) and close(vQ, 65) and close(vR, 40)
# variant-answer lines: half of (180-50) = 65, half of (180-100) = 40, 180-65-40 = 75, 90 - half of 30 = 75
assert (180 - 50) / 2 == 65 and (180 - 100) / 2 == 40 and 180 - 65 - 40 == 75 and 90 - 30 / 2 == 75 and 30 / 2 == 15
assert vans not in CHOICES  # variant answer isn't one of the original choices (no accidental echo)

# ---------- off-scale drawing ----------
# Labels say 40/60/80 but the figure is DRAWN with angles 50/58/72 (same order: smallest at the 40 label),
# so a protractor on the drawn big triangle reads ~65/61/54: the drawn largest corner sits exactly between the
# choices 60 and 70, and no corner measures 70.
DRAWN = (52, 58, 70)  # deliberate: the 80-labelled corner is drawn at 70 (label contradicts it; not a ruler)
(dA, dB, dC), (dP, dQ, dR), (mP, mQ, mR) = outer_triangle(*DRAWN)
print("drawn big-triangle corners:", round(mP, 2), round(mQ, 2), round(mR, 2))
for m in (mP, mQ, mR):
    assert min(CHOICES, key=lambda ch: abs(ch - m)) != 70 and abs(m - 70) > 5.5   # survives rounding
# the drawn original triangle: no right angles / near-equal angles that mislead
assert all(abs(x - 90) > 15 for x in DRAWN) and min(abs(DRAWN[i] - DRAWN[j]) for i in range(3) for j in range(i + 1, 3)) >= 6

# screen coordinates: rotate so the big triangle's side Q-R is horizontal at the top (P points down),
# flip y, fit into the left figure box x 90..960, y 70..840
pts = {"A": dA, "B": dB, "C": dC, "P": dP, "Q": dQ, "R": dR}
ang = math.atan2(dR[1] - dQ[1], dR[0] - dQ[0])
def rot(p):
    x, y = p[0] - dQ[0], p[1] - dQ[1]
    ca, sa = math.cos(-ang), math.sin(-ang)
    return (x * ca - y * sa, x * sa + y * ca)
rp = {k: rot(v) for k, v in pts.items()}
# P should be on the opposite side of QR from A,B,C... in math coords P is below QR (negative y) -> flip so it is down on screen
xs = [rp[k][0] for k in "PQR"]; ys = [rp[k][1] for k in "PQR"]
box = (90, 210, 960, 840)
s = min((box[2] - box[0]) / (max(xs) - min(xs)), (box[3] - box[1]) / (max(ys) - min(ys)))
cx = (box[0] + box[2]) / 2 - s * (max(xs) + min(xs)) / 2
top_is_maxy = rp["P"][1] < rp["Q"][1]   # P below QR in math coords -> QR at the top of the screen
def scr(p):
    x = cx + s * p[0]
    y = box[1] + s * (max(ys) - p[1]) if top_is_maxy else box[1] + s * (p[1] - min(ys))
    return (round(x), round(y))
print("screen coords (1920x1080, y down):")
for k in "ABCPQR":
    print(f"  {k}: {scr(rp[k])}")
assert max(scr(rp[k])[1] for k in 'ABCQR') < scr(rp['P'])[1]  # P is the lowest point: QR on top

print("ALL CHECKS PASS: answer 70 (choice B, index 1); variant 75")

# side extensions (dashed, 150 px) used to show the exterior angles, and which bisector ray each one brackets
S = {k: scr(rp[k]) for k in "ABCPQR"}
def ext_end(frm, to, L=150):
    d = unit(sub(S[to], S[frm])); return tuple(round(v) for v in add(S[to], mul(d, L)))
def between(V, u_end, w_end, X):
    """Is ray V->X strictly inside the angle u_end-V-w_end?"""
    a1, a2, ax = angle_at(V, u_end, w_end), angle_at(V, u_end, X), angle_at(V, w_end, X)
    return abs(a2 + ax - a1) < 1e-6
E = {"AB beyond B": ext_end("A", "B"), "AC beyond C": ext_end("A", "C"), "CA beyond A": ext_end("C", "A")}
print("extensions:", E)
assert between(S["B"], S["C"], E["AB beyond B"], S["P"])   # 120 at the 60 corner brackets ray B->P
assert between(S["C"], S["B"], E["AC beyond C"], S["P"])   # 100 at the 80 corner brackets ray C->P
assert between(S["A"], S["B"], E["CA beyond A"], S["R"])   # 140 at the 40 corner brackets ray A->R
assert all(0 <= v[1] and v[0] <= 1880 for v in E.values())
print("figure checks pass")
