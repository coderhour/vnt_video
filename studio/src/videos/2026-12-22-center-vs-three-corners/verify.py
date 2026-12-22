"""Verify amc_practice_amc10_geometry_template:c5-141 (center vs three corners) and its variant.
Run: python3 verify.py"""
import math, json, subprocess, os

R = 2.0  # radius used in the video (the answer does not depend on it)

def regular(n, r, start_deg=90):
    return [(r*math.cos(math.radians(start_deg + 360*k/n)), r*math.sin(math.radians(start_deg + 360*k/n))) for k in range(n)]

def grid_prob(corners, r=R, N=1200, rivals_only=None):
    """Brute force: fraction of grid points in the disk closer to O than to every corner."""
    inside = win = 0
    h = 2*r/N
    for i in range(N):
        x = -r + (i+0.5)*h
        for j in range(N):
            y = -r + (j+0.5)*h
            d0 = x*x + y*y
            if d0 > r*r: continue
            inside += 1
            if all(d0 < (x-a)**2 + (y-b)**2 for a, b in corners):
                win += 1
    return win/inside

# ---- main question: equilateral triangle, corners on the circle (A on top)
A, B, C = regular(3, R)
ans = 3*math.sqrt(3)/(4*math.pi)
choices = [3*math.sqrt(3)/(16*math.pi), 0.25, ans, 1-ans, 2/3 + math.sqrt(3)/(4*math.pi)]
p = grid_prob([A, B, C])
print("grid probability", p, "exact", ans)
assert abs(p - ans) < 2e-3
assert min(range(5), key=lambda k: abs(choices[k]-p)) == 2  # correct_index 2
assert all(abs(choices[k]-ans) > 0.05 for k in (0, 1, 3, 4))

# Solution 1: the bisector of OA is 1 from O (half of OA); three lines bound a triangle
# with inradius 1 -> circumradius 2 = R, corners at -A, -B, -C (the flipped triangle)
inr = R/2
circ = 2*inr
assert circ == R
flipped = [(-x, -y) for x, y in (A, B, C)]
# the flipped triangle's vertices lie on two bisectors each: check equal distances
def eqdist(P, Q):
    return abs(math.hypot(*P) - math.hypot(P[0]-Q[0], P[1]-Q[1])) < 1e-12
Ap, Bp, Cp = flipped  # Ap = (0,-2) is opposite A
assert eqdist(Ap, B) and eqdist(Ap, C)   # bottom corner lies on bisectors of OB and OC
assert eqdist(Bp, A) and eqdist(Bp, C)
assert eqdist(Cp, A) and eqdist(Cp, B)
# height 1 + 2 = 3, half-side sqrt(2^2-1^2) = sqrt3, side 2sqrt3, area 3sqrt3
half = math.sqrt(R**2 - inr**2)
assert abs(half - math.sqrt(3)) < 1e-12
side = 2*half
assert abs(math.dist(Bp, Cp) - side) < 1e-12 and abs(math.dist(Ap, Bp) - side) < 1e-12
height = inr + circ
area_tri = 0.5*side*height
assert abs(area_tri - 3*math.sqrt(3)) < 1e-12
assert abs(area_tri/(math.pi*R**2) - ans) < 1e-12
print("about", round(100*ans, 2), "percent; corners' share", round(100*(1-ans), 2))
assert 0.41 < ans < 0.42 and 1 - ans > 0.5   # hook: corners win more than half

# Solution 2: side BC is 1 from O and perpendicular to OA; half-turn puts it through the
# midpoint of OA at a right angle -> the bisector of OA. Area via 3 slim triangles OBC.
assert abs(B[1] - (-1)) < 1e-12 and abs(C[1] - (-1)) < 1e-12   # BC is the line y = -1, A on the y-axis
slim = 0.5*side*1
assert abs(3*slim - area_tri) < 1e-12

# Traps
# A: triangle with CORNERS 1 from O: area 3sqrt3/4, over 4pi
assert abs((3*math.sqrt(3)/4)/(4*math.pi) - choices[0]) < 1e-12
assert abs(choices[0]*4 - ans) < 1e-12  # a quarter of the answer
# B: closer to O than to the circle's edge: disk radius 1 -> 1/4
assert abs((math.pi*1**2)/(math.pi*R**2) - 0.25) < 1e-12
# D: closer to SOME corner = the complement of the answer
def grid_some(corners, r=R, N=600):
    inside = win = 0; h = 2*r/N
    for i in range(N):
        x = -r + (i+0.5)*h
        for j in range(N):
            y = -r + (j+0.5)*h
            d0 = x*x + y*y
            if d0 > r*r: continue
            inside += 1
            win += any(d0 > (x-a)**2 + (y-b)**2 for a, b in corners)
    return win/inside
assert abs(grid_some([A, B, C]) - choices[3]) < 3e-3
# E: only corner A: chord y = 1 cuts a cap; cap = 1/3 of circle minus a triangle
cap = (math.pi*R**2)/3 - 0.5*side*1
assert abs(cap - (4*math.pi/3 - math.sqrt(3))) < 1e-12
e_exact = (math.pi*R**2 - cap)/(math.pi*R**2)
assert abs(e_exact - choices[4]) < 1e-12
pE = grid_prob([A])
assert abs(pE - choices[4]) < 2e-3
print("trap E grid", pE, "exact", choices[4])

# ---- variant: square with corners on the circle -> 1/pi
sq = regular(4, R, 0)   # corners (2,0),(0,2),(-2,0),(0,-2): bisectors x=±1, y=±1
pv = grid_prob(sq)
print("variant grid", pv, "exact", 1/math.pi)
assert abs(pv - 1/math.pi) < 2e-3
for X, Y in [(1, 1), (1, -1), (-1, 1), (-1, -1)]:   # zone corners lie on two bisectors each
    assert sum(abs(math.hypot(X, Y) - math.dist((X, Y), q)) < 1e-12 for q in sq) == 2
# bisectors 1 from O -> square of side 2, area 4; its corners sqrt2 from O, inside the circle
assert math.sqrt(2) < R
assert abs(4/(math.pi*R**2) - 1/math.pi) < 1e-12
print("about", round(100/math.pi, 1), "percent")
print("ALL CHECKS PASSED")
