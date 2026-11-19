"""Verify 2026-11-18-dodecagon-diagonals (amc_practice_amc8_geometry_template:c1-125).

Regular 12-gon ABCDEFGHIJKL, diagonals AE and BH cross at P. Find angle APB.
Answer 60 degrees = choice index 1 (B). Variant: regular 10-gon ABCDEFGHIJ, same diagonals AE, BH -> 72.
"""
import math

CHOICES = [45, 60, 75, 90, 105]
CORRECT_INDEX = 1


def polygon(n, cx=0.0, cy=0.0, r=1.0, start=-90 - 180 / 12):
    # A at bottom-left, then counterclockwise in maths coords; orientation does not matter for angles
    return [(cx + r * math.cos(math.radians(start + 360 * k / n)),
             cy + r * math.sin(math.radians(start + 360 * k / n))) for k in range(n)]


def angle(at, p, q):
    v1 = (p[0] - at[0], p[1] - at[1])
    v2 = (q[0] - at[0], q[1] - at[1])
    c = (v1[0] * v2[0] + v1[1] * v2[1]) / (math.hypot(*v1) * math.hypot(*v2))
    return math.degrees(math.acos(max(-1, min(1, c))))


def cross(p1, p2, p3, p4):
    # intersection of line p1p2 and line p3p4
    x1, y1 = p1; x2, y2 = p2; x3, y3 = p3; x4, y4 = p4
    d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d
    u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / d
    assert 0 < t < 1 and 0 < u < 1, "diagonals must cross inside"
    return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))


def close(a, b, tol=1e-9):
    return abs(a - b) < tol


def solve(n, a, e, b, h):
    V = polygon(n)
    P = cross(V[a], V[e], V[b], V[h])
    return V, P, angle(P, V[a], V[b])


# ---------- main question ----------
n = 12
A, B, C, D, E, F, G, H, I, J, K, L = range(12)
V, P, apb = solve(n, A, E, B, H)
O = (0.0, 0.0)
print(f"angle APB = {apb:.6f}")
assert close(apb, 60) and CHOICES[CORRECT_INDEX] == 60

# ---------- Solution 1: centre O and isosceles triangles ----------
assert close(360 / n, 30)                                   # 30 degrees per side at O
assert (H - B) % n == 6 and (B - H) % n == 6                # B to H: six sides either way
assert close(angle(O, V[B], V[H]), 180)                     # BH is a diameter, passes through O
assert close(math.dist(V[B], O) + math.dist(O, V[H]), math.dist(V[B], V[H]))
assert close(angle(O, V[A], V[B]), 30)                      # top angle of triangle AOB
assert close(angle(V[B], V[A], O), 75) and close(angle(V[A], V[B], O), 75)   # (180-30)/2
assert close((180 - 30) / 2, 75)
assert close(angle(V[B], V[A], P), 75)                      # ABP = ABO = 75
assert (E - A) % n == 4 and close(angle(O, V[A], V[E]), 120)  # A to E four sides: 4*30
assert close(angle(V[A], V[E], O), 30) and close((180 - 120) / 2, 30)
assert close(angle(V[A], V[B], O), 75) and close(angle(V[A], O, V[E]), 30)  # BAO, OAE
assert close(angle(V[A], V[B], V[E]), 75 - 30)              # BAE = BAO - EAO = 45
assert close(angle(V[A], V[B], P), 45)
assert close(180 - 45 - 75, apb)

# ---------- Solution 2: fifteen degrees per side from a corner ----------
assert close(angle(V[B], V[A], V[C]), 150) and close(75 + 75, 150)  # each corner 150 (two base angles at B)
assert close(150 / 10, 15)                                  # ten slices at A (lines to C..K split LAB)
step = 180 / n
assert close(step, 15)
# fan rule: from any corner X, angle YXZ = 15 * (sides on the arc Y..Z not containing X), all triples
for x in range(n):
    for y in range(n):
        for z in range(n):
            if len({x, y, z}) < 3:
                continue
            k = (z - y) % n          # arc from y to z going forward
            if (x - y) % n < k:      # x lies on that arc -> use the other arc
                k = n - k
            assert close(angle(V[x], V[y], V[z]), step * k), (x, y, z)
# slices at A all 15
for t in range(B, L):
    assert close(angle(V[A], V[t], V[t + 1]), 15)
assert close(angle(V[A], V[B], O), 15 * 5) and close(angle(V[A], V[E], O), 15 * 2)  # check vs solution 1
assert (E - B) % n == 3 and close(angle(V[A], V[B], V[E]), 3 * 15)     # B,C,D,E: three sides -> 45
assert (A - H) % n == 5 and close(angle(V[B], V[A], V[H]), 5 * 15)     # A,L,K,J,I,H: five sides -> 75
# crossing shortcut via triangle BPE: outside angle at P = PEB + PBE
assert close(angle(V[E], V[A], V[B]), 15)                    # PEB looks across AB: one side
assert close(angle(V[B], V[E], V[H]), 45)                    # PBE looks across E..H: three sides
assert close(angle(P, V[B], V[E]), 180 - apb)                # BPE is the supplement of APB
assert close(15 + 45, apb) and close(15 * (1 + 3), apb)      # four sides * 15

# ---------- traps (each wrong choice reproduced from its story) ----------
traps = {
    0: angle(V[A], V[B], V[E]),          # 45: angle at A, BAE
    2: angle(V[B], V[A], P),             # 75: angle at B, ABP
    3: 90,                               # 90: guessing the diagonals cross at a right angle
    4: 180 - angle(V[B], V[A], P),       # 105: 180 - 75, forgetting the 45 at A
}
for i, val in traps.items():
    assert close(val, CHOICES[i]), (i, val)
    assert not close(val, apb)
assert not close(apb, 90)                # the diagonals are NOT perpendicular
print("traps:", {CHOICES[i]: round(v, 6) for i, v in traps.items()})

# ---------- figure check: bank SVG coordinates ----------
svg = [(107.2, 246), (164.2, 246), (213.5, 217.5), (242, 168.2), (242, 111.2), (213.5, 61.9),
       (164.2, 33.5), (107.2, 33.5), (57.9, 61.9), (29.5, 111.2), (29.5, 168.2), (57.9, 217.5)]
Ps = cross(svg[A], svg[E], svg[B], svg[H])
print(f"SVG: P = ({Ps[0]:.1f}, {Ps[1]:.1f}), angle APB = {angle(Ps, svg[A], svg[B]):.2f}, "
      f"centre = {((svg[B][0] + svg[H][0]) / 2, (svg[B][1] + svg[H][1]) / 2)}")
assert abs(angle(Ps, svg[A], svg[B]) - 60) < 0.3

# ---------- variant: regular 10-gon, diagonals AE and BH ----------
m = 10
Vv, Pv, var = solve(m, 0, 4, 1, 7)
vstep = 180 / m
assert close(360 / m, 36) and close(vstep, 18)
assert close(angle(Vv[0], Vv[1], Vv[4]), 3 * 18)   # BAE: B,C,D,E three sides -> 54
assert (0 - 7) % m == 3 and close(angle(Vv[1], Vv[0], Vv[7]), 3 * 18)  # ABH: A,J,I,H three sides -> 54
assert close(180 - 54 - 54, var) and close(18 * (1 + 3), var)
assert close(var, 72)
print(f"variant (10-gon) angle APB = {var:.6f}")
print("all checks pass")
