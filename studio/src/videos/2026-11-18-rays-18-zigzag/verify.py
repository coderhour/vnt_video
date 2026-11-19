"""Verify 2026-11-18-rays-18-zigzag (amc_practice_amc8_geometry_template:c1-075).

Two rays from O at 18 deg; A, C on one ray, B, D on the other; OA = AB = BC = CD.
Find angle BCD.  Expected 72 (choice C, correct_index 2).
Built by coordinates (no angle-chasing), then every number the script says is checked.
"""
import math

CHOICES = [36, 54, 72, 90, 108]
CORRECT_INDEX = 2


def chain(theta_deg, n_sticks, L=1.0):
    """Points O, P1, P2, ... : P1 on the lower ray at distance L from O, then each next
    point on the OTHER ray, at distance L from the previous one, farther from O."""
    t = math.radians(theta_deg)
    rays = [(1.0, 0.0), (math.cos(t), math.sin(t))]
    pts = [(0.0, 0.0), (L, 0.0)]
    for k in range(2, n_sticks + 1):
        ux, uy = rays[(k + 1) % 2]
        px, py = pts[-1]
        # |s*u - P| = L  ->  s^2 - 2 s (u.P) + |P|^2 - L^2 = 0
        b = ux * px + uy * py
        disc = b * b - (px * px + py * py - L * L)
        assert disc > 1e-12, f"chain breaks at stick {k}"
        s = b + math.sqrt(disc)               # farther root
        s_near = b - math.sqrt(disc)
        prev_s = math.hypot(*pts[-2])
        assert abs(s_near - prev_s) < 1e-9 or s_near < prev_s + 1e-9
        assert s > prev_s + 1e-9, "next point must be farther out than the previous one on that ray"
        pts.append((s * ux, s * uy))
    return pts


def ang(P, Q, R):
    """angle PQR in degrees"""
    v = (P[0] - Q[0], P[1] - Q[1]); w = (R[0] - Q[0], R[1] - Q[1])
    c = (v[0] * w[0] + v[1] * w[1]) / (math.hypot(*v) * math.hypot(*w))
    return math.degrees(math.acos(max(-1, min(1, c))))


def close(a, b):
    return abs(a - b) < 1e-6


# ---- main question ----
O, A, B, C, D = chain(18, 4)
for P, Q in [(O, A), (A, B), (B, C), (C, D)]:
    assert close(math.dist(P, Q), 1)
assert close(math.degrees(math.atan2(B[1], B[0])), 18) and close(math.degrees(math.atan2(D[1], D[0])), 18)
assert abs(C[1]) < 1e-12 and C[0] > A[0]

BCD = ang(B, C, D)
print("angle BCD =", round(BCD, 6))
assert close(BCD, 72) and CHOICES[CORRECT_INDEX] == 72

# Solution 1 numbers
assert close(ang(A, B, O), 18)          # triangle OAB: angle at B = angle at O
assert close(ang(O, A, B), 144)         # 180 - 18 - 18
assert close(ang(B, A, C), 36)          # straight line O-A-C: 180 - 144
assert close(ang(B, C, A), 36)          # triangle ABC: matches BAC
assert close(ang(A, B, C), 108)         # 180 - 36 - 36
assert close(ang(O, B, A) + ang(A, B, C) + ang(C, B, D), 180)   # angles at B along O-B-D
assert close(18 + 108, 126) and close(ang(C, B, D), 54)        # 180 - 126
assert close(ang(C, D, B), 54)          # triangle BCD: matches CBD
assert close(180 - 54 - 54, BCD)

# Solution 2: outside (exterior) angle = sum of the two far inside angles
assert close(ang(B, A, C), ang(A, O, B) + ang(O, B, A))       # 18 + 18 = 36
assert close(ang(O, C, B), 36)                                # angle at C of big triangle OBC
assert close(ang(C, B, D), ang(B, O, C) + ang(O, C, B))       # 18 + 36 = 54
# hook / pattern: angle each stick makes with the ray it lands on (O side): 0, 18, 36, 54
landing = [0.0, ang(O, B, A), ang(O, C, B), ang(O, D, C)]
assert all(close(x, 18 * k) for k, x in enumerate(landing)), landing
assert close(180 - 6 * 18, BCD)        # two base angles of three 18s each

# general claim (recap): each stick lands one wedge angle steeper than the one before,
# while the chain exists; last top angle = 180 - 2 * (its base angle)
for th in [5, 8, 10, 12, 15, 17, 18, 20, 22]:
    n = 1
    while (n + 1) * th < 90 and n < 6:
        n += 1
    pts = chain(th, n)
    for k in range(2, n + 1):
        assert close(ang(pts[0], pts[k], pts[k - 1]), (k - 1) * th), (th, k)

# Traps (each story -> its choice value)
assert close(ang(B, C, A), 36) and CHOICES[0] == 36             # A: angle BCA (= BAC), wrong angle at C
assert close(ang(C, B, D), 54) and CHOICES[1] == 54             # B: a base angle of BCD
assert close(ang(B, C, A) + ang(C, B, D), 90) and CHOICES[3] == 90   # D: added 36 + 54
assert close(ang(C, B, D) + ang(C, D, B), 108) and CHOICES[4] == 108 # E: added 54 + 54, no subtraction
print("solutions and traps OK")

# ---- variant: 12 deg wedge, five sticks OA=AB=BC=CD=DE, find angle CDE ----
O2, A2, B2, C2, D2, E2 = chain(12, 5)
assert abs(E2[1]) < 1e-12 and E2[0] > C2[0]                    # E on the bottom ray, past C
landing2 = [ang(O2, B2, A2), ang(O2, C2, B2), ang(O2, D2, C2), ang(O2, E2, D2)]
assert all(close(x, v) for x, v in zip(landing2, [12, 24, 36, 48])), landing2
assert close(ang(D2, C2, E2), 48)                               # base angle at C of triangle CDE
assert close(48 + 48, 96)
CDE = ang(C2, D2, E2)
print("variant angle CDE =", round(CDE, 6))
assert close(CDE, 84)

# ---- figure coordinates for brief.md (bank SVG units: O=(30,118), stick 84.1, y down) ----
def fig(theta, n, L=84.1, ox=30, oy=118):
    return [(round(ox + x * L, 1), round(oy - y * L, 1)) for x, y in chain(theta, n)]

bank = fig(18, 4)
print("true-scale 18 deg (bank figure):", bank)
assert all(abs(p[0] - q[0]) < 0.8 and abs(p[1] - q[1]) < 0.8 for p, q in
           zip(bank, [(30, 118), (114.1, 118), (182, 68.6), (250, 118), (276, 38.1)]))
off = fig(15, 4)
print("OFF-scale (drawn 15 deg, labelled 18):", off)
assert all(abs(p[0] - q[0]) < 0.2 and abs(p[1] - q[1]) < 0.2 for p, q in
           zip(off, [(30, 118), (114.1, 118), (186.9, 76.0), (259.8, 118), (301.8, 45.2)]))
o2 = chain(15, 4)
drawn = [round(ang(o2[2], o2[3], o2[4]), 1), round(ang(o2[3], o2[2], o2[4]), 1), round(ang(o2[2], o2[3], o2[1]), 1),
         round(ang(o2[1], o2[2], o2[3]), 1), round(180 - ang(o2[2], o2[3], o2[1]), 1)]
print("  drawn BCD, CBD, BCA, ABC, ext C =", drawn)
# every drawn angle must be far from the correct choice 72 (and not nearest to it among the choices)
assert all(min(CHOICES, key=lambda c: abs(c - d)) != 72 for d in drawn), drawn
assert all(abs(d - 72) > 5 for d in drawn)
print("OFF-scale variant (drawn 15 deg, labelled 12):", fig(15, 5, L=60))
v = chain(15, 5)
print("  drawn CDE =", round(ang(v[3], v[4], v[5]), 1))
print("all checks passed")

# ---- hook: only five equal sticks fit in an 18 deg wedge ----
P = chain(18, 5)                                   # O A B C D E: five sticks
assert close(ang(P[0], P[5], P[4]), 72)            # fifth stick DE meets the bottom ray at 72
try:
    chain(18, 6)
    raise SystemExit("a sixth stick fit?!")
except AssertionError:
    pass                                           # sixth would need base angles 90 + 90
assert close(180 - ang(P[0], P[4], P[5]), 18 + 72) and close(18 + 72, 90)  # outside angle at D of ODE = 90
print("hook OK: five sticks fit, a sixth cannot")
