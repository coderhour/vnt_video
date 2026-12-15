"""Verify amc_practice_amc10_geometry_template:c2-039 (excenter triangle of 13-20-21) and its variant (10-17-21).

Math frame (y up): A = (0, 0), C = (21, 0), B = (5, 12).
P = centre of the excircle across from A (touches BC), Q = across from B (touches CA), R = across from C (touches AB).
"""
from fractions import Fraction as F
from math import sqrt, isclose, atan2, degrees, acos
import itertools

def dist(p, q):
    return sqrt((p[0]-q[0])**2 + (p[1]-q[1])**2)

def area(p, q, r):
    return abs((q[0]-p[0])*(r[1]-p[1]) - (r[0]-p[0])*(q[1]-p[1])) / 2

def line_dist(pt, p, q):
    # distance from pt to the infinite line pq
    return 2*area(pt, p, q) / dist(p, q)

def foot(pt, p, q):
    dx, dy = q[0]-p[0], q[1]-p[1]
    t = ((pt[0]-p[0])*dx + (pt[1]-p[1])*dy) / (dx*dx+dy*dy)
    return (p[0]+t*dx, p[1]+t*dy), t

def excenters(A, B, C):
    a, b, c = dist(B, C), dist(C, A), dist(A, B)
    def comb(wa, wb, wc):
        s = wa+wb+wc
        return ((wa*A[0]+wb*B[0]+wc*C[0])/s, (wa*A[1]+wb*B[1]+wc*C[1])/s)
    return comb(-a, b, c), comb(a, -b, c), comb(a, b, -c)   # opposite A, B, C

def brute_excenter(A, B, C, opp):
    """Search a fine grid then refine: the point at equal distance r from all three side lines, on the far side of side `opp`."""
    pts = {'A': A, 'B': B, 'C': C}
    others = [k for k in 'ABC' if k != opp]
    side = (pts[others[0]], pts[others[1]])
    best = None
    for X in range(-100, 101):
        for Y in range(-100, 101):
            pt = (X*0.5, Y*0.5)
            d1 = line_dist(pt, A, B); d2 = line_dist(pt, B, C); d3 = line_dist(pt, C, A)
            # opposite side of `side` line from vertex opp
            def sgn(p):
                return (side[1][0]-side[0][0])*(p[1]-side[0][1]) - (side[1][1]-side[0][1])*(p[0]-side[0][0])
            if sgn(pt) * sgn(pts[opp]) >= 0:
                continue
            err = abs(d1-d2) + abs(d2-d3)
            if best is None or err < best[0]:
                best = (err, pt)
    return best[1]

# ---------------- main question ----------------
A, B, C = (0.0, 0.0), (5.0, 12.0), (21.0, 0.0)
assert isclose(dist(A, B), 13) and isclose(dist(B, C), 20) and isclose(dist(C, A), 21)
P, Q, R = excenters(A, B, C)
print("P (opp A) =", P, " Q (opp B) =", Q, " R (opp C) =", R)
assert all(isclose(u, v, abs_tol=1e-9) for u, v in zip(P, (27, 18)))
assert all(isclose(u, v, abs_tol=1e-9) for u, v in zip(Q, (14, -21)))
assert all(isclose(u, v, abs_tol=1e-9) for u, v in zip(R, (-6, 9)))
# independent brute force: grid search for equidistant points (half-unit grid hits them exactly)
assert brute_excenter(A, B, C, 'A') == (27.0, 18.0)
assert brute_excenter(A, B, C, 'B') == (14.0, -21.0)
assert brute_excenter(A, B, C, 'C') == (-6.0, 9.0)

big = area(P, Q, R)
print("area PQR =", big)
assert isclose(big, 585)
choices = [126, 252, 585, 1170, 1365]
assert choices.index(585) == 2   # bank correct_index 2

# area of ABC: height from B onto CA is 12, foot (5,0): 5-12-13 and 16-12-20
assert 5**2 + 12**2 == 13**2 and 16**2 + 12**2 == 20**2 and 5 + 16 == 21
s = F(13 + 20 + 21, 2)
heron = s*(s-13)*(s-20)*(s-21)
assert heron == 126**2 and F(21*12, 2) == 126 and isclose(area(A, B, C), 126)

# radii: 2*Area = r*(near + near - far)
ra, rb, rc = F(252, 13+21-20), F(252, 13+20-21), F(252, 20+21-13)
assert (ra, rb, rc) == (18, 21, 9)
assert isclose(line_dist(P, B, C), 18) and isclose(line_dist(P, A, B), 18) and isclose(line_dist(P, A, C), 18)
assert isclose(line_dist(Q, C, A), 21) and isclose(line_dist(Q, A, B), 21) and isclose(line_dist(Q, B, C), 21)
assert isclose(line_dist(R, A, B), 9) and isclose(line_dist(R, B, C), 9) and isclose(line_dist(R, C, A), 9)
# area(PAB) + area(PAC) - area(PBC) = area(ABC)
assert isclose(area(P, A, B) + area(P, A, C) - area(P, B, C), 126)
assert isclose(area(Q, A, B) + area(Q, B, C) - area(Q, C, A), 126)
assert isclose(area(R, B, C) + area(R, C, A) - area(R, A, B), 126)

# A, B, C lie ON the sides of PQR (A on QR, B on RP, C on PQ), strictly between
def on_segment(X, U, V):
    return isclose(area(X, U, V), 0, abs_tol=1e-9) and min(U[0], V[0]) - 1e-9 <= X[0] <= max(U[0], V[0]) + 1e-9 \
        and min(U[1], V[1]) - 1e-9 <= X[1] <= max(U[1], V[1]) + 1e-9
assert on_segment(A, Q, R) and on_segment(B, R, P) and on_segment(C, P, Q)
# four pieces tile PQR: ABC + PBC + QCA + RAB
pieces = [area(A, B, C), area(P, B, C), area(Q, C, A), area(R, A, B)]
print("pieces", pieces)
assert [2*x for x in pieces] == [252, 360, 441, 117]
assert isclose(sum(pieces), big) and 252 + 360 + 441 + 117 == 1170 and 1170 // 2 == 585
assert 20*18 == 360 and 21*21 == 441 and 13*9 == 117
# hook: bigger than four copies of ABC
assert 4*126 == 504 < 585 and 585 - 504 == 81

# ---------------- solution 2: base QR, height AP ----------------
# AP is perpendicular to QR
v1 = (P[0]-A[0], P[1]-A[1]); v2 = (Q[0]-R[0], Q[1]-R[1])
assert isclose(v1[0]*v2[0] + v1[1]*v2[1], 0, abs_tol=1e-9)
# AP bisects angle BAC; QR bisects the outside angle at A
angBAC = degrees(acos((13**2 + 21**2 - 20**2) / (2*13*21)))
angAP = degrees(atan2(P[1], P[0]))
assert isclose(angAP, angBAC/2)
# tangent lengths: from A to circle P = s = 27, from B to circle Q = 27, from C to circle R = 27
tP, tQ, tR = sqrt(dist(A, P)**2 - 18**2), sqrt(dist(A, Q)**2 - 21**2), sqrt(dist(A, R)**2 - 9**2)
assert isclose(tP, 27) and isclose(tQ, 14) and isclose(tR, 6)
assert 27 - 13 == 14 and 27 - 21 == 6 and (13 + 20 + 21) / 2 == 27
assert isclose(sqrt(dist(B, Q)**2 - 21**2), 27) and isclose(sqrt(dist(C, R)**2 - 9**2), 27)
# touch points on line AC (y = 0): P at x = 27 (past C), Q at x = 14 (on AC), R at x = -6 (past A)
assert foot(P, A, C)[0] == (27, 0) or isclose(foot(P, A, C)[0][0], 27)
assert isclose(foot(Q, A, C)[0][0], 14) and isclose(foot(R, A, C)[0][0], -6)
# Pythagoras: AP = 9 root 13, AQ = 7 root 13, AR = 3 root 13
assert 27**2 + 18**2 == 1053 == 81*13 and 14**2 + 21**2 == 637 == 49*13 and 6**2 + 9**2 == 117 == 9*13
assert isclose(dist(A, P), 9*sqrt(13)) and isclose(dist(A, Q), 7*sqrt(13)) and isclose(dist(A, R), 3*sqrt(13))
assert isclose(dist(Q, R), 10*sqrt(13))
assert F(1, 2) * 10 * 9 * 13 == 585 and 45 * 13 == 585

# ---------------- traps ----------------
assert 126 == area(A, B, C)                 # A: area of ABC itself
assert 252 == 21*12                         # B: base x height of ABC without halving
assert 1170 == 2*585                        # D: four-piece sum before halving
box_w, box_h = 27 - (-6), 18 - (-21)        # E: too big for its box
assert (box_w, box_h) == (33, 39) and box_w*box_h == 1287 < 1365
xs, ys = [P[0], Q[0], R[0]], [P[1], Q[1], R[1]]
assert (min(xs), max(xs), min(ys), max(ys)) == (-6, 27, -21, 18)

# no accidental right angles in the figures
def angles(U, V, W):
    a_, b_, c_ = dist(V, W), dist(W, U), dist(U, V)
    return [degrees(acos((b_*b_+c_*c_-a_*a_)/(2*b_*c_))), degrees(acos((a_*a_+c_*c_-b_*b_)/(2*a_*c_))),
            degrees(acos((a_*a_+b_*b_-c_*c_)/(2*a_*b_)))]
print("angles ABC (A,B,C):", [round(x, 2) for x in angles(A, B, C)])
print("angles PQR (P,Q,R):", [round(x, 2) for x in angles(P, Q, R)])
assert all(abs(x - 90) > 5 for x in angles(A, B, C) + angles(P, Q, R))

# circle touch points (for the figure)
for name, O, r in (("P", P, 18), ("Q", Q, 21), ("R", R, 9)):
    for lab, (U, V) in (("AB", (A, B)), ("BC", (B, C)), ("CA", (C, A))):
        f, t = foot(O, U, V)
        print(f"  circle {name} touches line {lab} at ({f[0]:.3f}, {f[1]:.3f})  t={t:.3f}")

# ---------------- variant: sides 10, 17, 21 ----------------
A2, B2, C2 = (0.0, 0.0), (6.0, 8.0), (21.0, 0.0)     # AB = 10, BC = 17, CA = 21
assert isclose(dist(A2, B2), 10) and isclose(dist(B2, C2), 17) and isclose(dist(C2, A2), 21)
assert 6**2 + 8**2 == 10**2 and 15**2 + 8**2 == 17**2 and 6 + 15 == 21 and 21*8 == 168
P2, Q2, R2 = excenters(A2, B2, C2)
v_area = area(P2, Q2, R2)
print("variant P, Q, R:", P2, Q2, R2, "area", v_area)
assert isclose(v_area, 510)
assert brute_excenter(A2, B2, C2, 'A') == tuple(round(x*2)/2 for x in P2)
r_10, r_17, r_21 = F(168, 17+21-10), F(168, 10+21-17), F(168, 10+17-21)
assert (r_10, r_17, r_21) == (6, 12, 28) and (28, 14, 6) == (17+21-10, 10+21-17, 10+17-21)
assert 10*6 == 60 and 17*12 == 204 and 21*28 == 588 and 168 + 60 + 204 + 588 == 1020 and 1020 // 2 == 510
# radius of the circle touching side 10 (across from C) is 6, side 17 (across from A) is 12, side 21 (across from B) is 28
assert isclose(line_dist(R2, A2, B2), 6) and isclose(line_dist(P2, B2, C2), 12) and isclose(line_dist(Q2, C2, A2), 28)

# ---------------- screen layouts ----------------
def scr(pt, k, X0, Y0):
    return (round(X0 + k*pt[0]), round(Y0 - k*pt[1]))
L = {"F (full, circles) k=10": (10, 310, 400), "Z (centres) k=19": (19, 260, 420), "T (ABC only) k=30": (30, 160, 620)}
for nm, (k, X0, Y0) in L.items():
    print(nm, {n: scr(p, k, X0, Y0) for n, p in (("A", A), ("B", B), ("C", C), ("P", P), ("Q", Q), ("R", R), ("H", (5, 0)))})
print("ALL CHECKS PASSED")
