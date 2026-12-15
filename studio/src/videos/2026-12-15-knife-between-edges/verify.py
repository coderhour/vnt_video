"""verify.py for 2026-12-15-knife-between-edges
Bank: amc_practice_amc10_geometry_template:c5-085 (correct_index 2 = 2*sqrt(5)).
Regular tetrahedron ABCD, edge 6; plane parallel to AB and CD cuts it; section area 8; diagonal?
Run: python3 verify.py
"""
import itertools
import math

S6 = 6.0
CHOICES = [4, 3 * math.sqrt(2), 2 * math.sqrt(5), 2 * math.sqrt(6), 6]
CORRECT_INDEX = 2


def close(a, b, eps=1e-9):
    return abs(a - b) < eps


def tetra(edge):
    # Regular tetrahedron inside a cube: AB on top (z=+h), CD on bottom (z=-h).
    h = edge / (2 * math.sqrt(2))
    return {
        "A": (h, h, h), "B": (-h, -h, h),
        "C": (h, -h, -h), "D": (-h, h, -h),
    }, h


def sub(p, q):
    return tuple(a - b for a, b in zip(p, q))


def dot(p, q):
    return sum(a * b for a, b in zip(p, q))


def norm(p):
    return math.sqrt(dot(p, p))


def section(edge, z):
    """Brute force: intersect the plane z = const (parallel to AB and CD) with all 6 edges."""
    V, h = tetra(edge)
    pts = {}
    for a, b in itertools.combinations("ABCD", 2):
        p, q = V[a], V[b]
        if (p[2] - z) * (q[2] - z) < 0:
            t = (z - p[2]) / (q[2] - p[2])
            pts[a + b] = tuple(p[i] + t * (q[i] - p[i]) for i in range(3))
    return V, pts


def check_section(edge, z):
    V, pts = section(edge, z)
    assert sorted(pts) == ["AC", "AD", "BC", "BD"], pts
    P, Q, R, S = pts["AC"], pts["AD"], pts["BD"], pts["BC"]  # P on AC, Q on AD, R on BD, S on BC
    PQ, QR, RS, SP = sub(Q, P), sub(R, Q), sub(S, R), sub(P, S)
    AB, CD = sub(V["B"], V["A"]), sub(V["D"], V["C"])
    # PQ, RS parallel to CD; QR, SP parallel to AB
    cross = lambda u, v: (u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0])
    for u, w in [(PQ, CD), (RS, CD), (QR, AB), (SP, AB)]:
        assert norm(cross(u, w)) < 1e-9
    assert close(dot(AB, CD), 0)                     # opposite edges perpendicular
    assert close(dot(PQ, QR), 0) and close(dot(QR, RS), 0)  # rectangle
    a, b = norm(PQ), norm(SP)
    assert close(a + b, edge)                        # sides add to the edge
    # equilateral small triangles: CP = PS, AP = PQ
    CP, AP = norm(sub(P, V["C"])), norm(sub(P, V["A"]))
    assert close(CP, b) and close(AP, a)
    return a, b, a * b, norm(sub(R, P))


# regular check
V, h = tetra(S6)
for x, y in itertools.combinations("ABCD", 2):
    assert close(norm(sub(V[x], V[y])), S6)

# M midpoint of CD: AM ⟂ CD and BM ⟂ CD
M = tuple((V["C"][i] + V["D"][i]) / 2 for i in range(3))
CD = sub(V["D"], V["C"])
assert close(dot(sub(V["A"], M), CD), 0) and close(dot(sub(V["B"], M), CD), 0)

# Scan all heights; find sections of area 8
found = []
N = 200000
for k in range(1, N):
    z = -h + 2 * h * k / N
    a, b, area, diag = check_section(S6, z)
    if k % 1000 == 0:
        assert area <= 9 + 1e-9  # max area 9 (middle square)
    found.append((area, a, b, diag))
# area 8 exactly at side x = 2 or 4
for x in (2.0, 4.0):
    assert close(x * (6 - x), 8)
best = min(found, key=lambda t: abs(t[0] - 8))
assert abs(best[0] - 8) < 1e-3
assert {round(best[1], 2), round(best[2], 2)} == {2.0, 4.0}, best
diag = best[3]
assert abs(diag - math.sqrt(20)) < 1e-3
assert close(math.sqrt(20), 2 * math.sqrt(5))
ans = min(range(5), key=lambda i: abs(CHOICES[i] - diag))
assert ans == CORRECT_INDEX, ans
# max area: middle square 3 by 3
a, b, area, d = check_section(S6, 0.0)
assert close(a, 3) and close(b, 3) and close(area, 9) and close(d, 3 * math.sqrt(2))

# Narration numbers
assert 2 + 4 == 6 and 2 * 4 == 8
assert 2**2 + 4**2 == 4 + 16 == 20
assert 6**2 - 2 * 8 == 36 - 16 == 20          # solution 2
# Traps (as spoken)
assert close(math.sqrt(2 * 8), 4)              # A: square of area 8 -> side sqrt8, diagonal 4
assert close(math.sqrt(8) * math.sqrt(2), 4)
assert close(math.sqrt(9) * math.sqrt(2), 3 * math.sqrt(2))   # B: middle square 3x3 area 9
height = S6 * math.sqrt(2 / 3)                 # D: tetrahedron height
assert close(height, 2 * math.sqrt(6))
# height check by coordinates: distance from A to plane BCD
n = (lambda u, v: (u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]))(sub(V["C"], V["B"]), sub(V["D"], V["B"]))
assert close(abs(dot(sub(V["A"], V["B"]), n)) / norm(n), 2 * math.sqrt(6))
assert 2 + 4 == 6                              # E: adding the sides
assert math.sqrt(20) < 6

# Variant: edge 8, area 15 -> sides 3 and 5, diagonal sqrt(34)
assert 3 + 5 == 8 and 3 * 5 == 15
assert 3**2 + 5**2 == 9 + 25 == 34
assert 8**2 - 2 * 15 == 64 - 30 == 34
Vv, hv = tetra(8.0)
fv = []
for k in range(1, N):
    z = -hv + 2 * hv * k / N
    fv.append(check_section(8.0, z))
bv = min(fv, key=lambda t: abs(t[2] - 15))
assert abs(bv[2] - 15) < 1e-3 and abs(bv[3] - math.sqrt(34)) < 1e-3
assert 15 <= 16  # area 15 possible (max 4x4 = 16)

# ---- Off-scale check for the pre-pause figure (brief.md projection) ----
TH, PHI = math.radians(15), math.radians(30)
SCALE = 70.0  # px per unit


def proj(p):
    x, y, z = p
    xr = x * math.cos(TH) - y * math.sin(TH)
    yr = x * math.sin(TH) + y * math.cos(TH)
    return (960 + SCALE * xr, 520 - SCALE * (z * math.cos(PHI) + yr * math.sin(PHI)))


def d2(p, q):
    return math.hypot(p[0] - q[0], p[1] - q[1])


Vs = {k: proj(v) for k, v in V.items()}
ruler = d2(Vs["A"], Vs["B"])  # the "6" label sits on AB
# Pre-pause slice: CP = 0.7 (near CD; sides 0.7 and 5.3), off-scale
X_PRE = 0.7
zpre = -h + 2 * h * (X_PRE / 6)  # sides vary linearly with z
a, b, area, d = check_section(S6, zpre)
assert close(b, X_PRE) and close(a, 6 - X_PRE)
_, pts = section(S6, zpre)
ps = {k: proj(v) for k, v in pts.items()}
# every edge is "6" (the card says so), so every edge is a ruler. Only diagonal PR is ever drawn before the pause.
for e1, e2 in itertools.combinations("ABCD", 2):
    ruler = d2(Vs[e1], Vs[e2])
    for nm, (u, w) in {"PR": ("AC", "BD")}.items():
        scr = d2(ps[u], ps[w]) / ruler * 6
        near = min(range(5), key=lambda i: abs(CHOICES[i] - scr))
        print(f"ruler {e1}{e2}: pre-pause diagonal {nm} reads {scr:.2f} -> nearest {'ABCDE'[near]}")
        assert near != CORRECT_INDEX
print("screen coords (A,B,C,D):", {k: (round(v[0]), round(v[1])) for k, v in Vs.items()})
print("pre-pause slice pts:", {k: (round(v[0]), round(v[1])) for k, v in ps.items()})
# answer-slice (CP = 2) coordinates for after the pause
zans = -h + 2 * h * (2 / 6)
_, pa = section(S6, zans)
print("answer slice pts (CP=2):", {k: (round(proj(v)[0]), round(proj(v)[1])) for k, v in pa.items()})
_, pm = section(S6, 0.0)
print("middle square pts:", {k: (round(proj(v)[0]), round(proj(v)[1])) for k, v in pm.items()})
def depth(p):
    x, y, z = p
    yr = x * math.sin(TH) + y * math.cos(TH)
    return yr * math.cos(PHI) - z * math.sin(PHI)  # larger = farther from the viewer
print("depths (larger = farther):", {k: round(depth(v), 2) for k, v in V.items()})
G = tuple(sum(V[k][i] for k in "BCD") / 3 for i in range(3))  # foot of the height from A
assert close(norm(sub(V["A"], G)), 2 * math.sqrt(6))
print("foot of height from A (centroid of BCD):", tuple(round(c) for c in proj(G)))
print("ALL CHECKS PASS: answer C = 2*sqrt(5); variant sqrt(34)")
