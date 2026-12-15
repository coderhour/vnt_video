"""Verify c1-941: cube edge 4, a plane contains the space diagonal AG. Smallest cut area = 8*sqrt(6)
(choice B). Labels: A(0,0,0) B(4,0,0) C(4,4,0) D(0,4,0) E(0,0,4) F(4,0,4) G(4,4,4) H(0,4,4).
Checks: brute force over every plane through AG (cross-section polygon area), the sliding point
P = (4,0,t) on edge BF, the look-down-the-diagonal hexagon, the rhombus, every wrong choice, the variant."""
import itertools, math

R2, R3, R6 = math.sqrt(2), math.sqrt(3), math.sqrt(6)

def sub(a, b): return tuple(x - y for x, y in zip(a, b))
def dot(a, b): return sum(x * y for x, y in zip(a, b))
def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def norm(a): return math.sqrt(dot(a, a))

def section(e, n):
    """Polygon where the plane through the origin with normal n meets the cube [0,e]^3, and its area."""
    V = list(itertools.product([0, e], repeat=3))
    pts = []
    for a, b in itertools.combinations(V, 2):
        if sum(x != y for x, y in zip(a, b)) != 1:
            continue
        sa, sb = dot(n, a), dot(n, b)
        if abs(sa) < 1e-12: pts.append(tuple(map(float, a)))
        if abs(sb) < 1e-12: pts.append(tuple(map(float, b)))
        if sa * sb < -1e-24:
            t = sa / (sa - sb)
            pts.append(tuple(a[i] + t * (b[i] - a[i]) for i in range(3)))
    uniq = []
    for p in pts:
        if all(norm(sub(p, q)) > 1e-9 for q in uniq): uniq.append(p)
    c = tuple(sum(p[i] for p in uniq) / len(uniq) for i in range(3))
    nn = norm(n); nh = tuple(x / nn for x in n)
    u = sub(uniq[0], c); u = tuple(x / norm(u) for x in u); w = cross(nh, u)
    q = sorted(uniq, key=lambda p: math.atan2(dot(sub(p, c), w), dot(sub(p, c), u)))
    area = 0.0
    for i in range(len(q)):
        area += dot(cross(q[i], q[(i + 1) % len(q)]), nh)
    return abs(area) / 2, q

# --- 1. brute force: every plane containing AG (normal perpendicular to (1,1,1))
e = 4
p1 = (1 / R2, -1 / R2, 0); p2 = (1 / R6, 1 / R6, -2 / R6)
areas = []
N = 20000
for k in range(N):
    th = math.pi * k / N
    n = tuple(math.cos(th) * p1[i] + math.sin(th) * p2[i] for i in range(3))
    a, poly = section(e, n)
    assert len(poly) == 4, poly          # always a 4-sided cut (parallelogram)
    areas.append(a)
amin, amax = min(areas), max(areas)
assert abs(amin - 8 * R6) < 1e-6, amin
assert abs(amax - 16 * R2) < 1e-6, amax
print(f"brute force: smallest {amin:.6f} = 8*sqrt6 {8*R6:.6f}; largest {amax:.6f} = 16*sqrt2 {16*R2:.6f}")

choices = {"A": 16, "B": 8 * R6, "C": 12 * R3, "D": 16 * R2, "E": 16 * R3}
assert min(choices, key=lambda c: abs(choices[c] - amin)) == "B"   # correct_index 1

# --- 2. sliding point P = (4,0,t) on BF, Q = (0,4,4-t) on DH: A P G Q is a parallelogram
A, G = (0, 0, 0), (4, 4, 4)
AG = norm(G); assert abs(AG - 4 * R3) < 1e-12
def h(t):   # distance from P to line AG
    P = (4, 0, t); u = tuple(x / AG for x in G)
    return math.sqrt(dot(P, P) - dot(P, u) ** 2)
for t in [i / 100 for i in range(401)]:
    P, Q = (4, 0, t), (0, 4, 4 - t)
    assert all(abs(P[i] + Q[i] - G[i]) < 1e-12 for i in range(3))        # midpoints of AG and PQ agree
    area = norm(cross(P, G))                                              # = 2 * triangle APG
    assert abs(area - AG * h(t)) < 1e-9                                   # area = AG x height
    assert abs(h(t) ** 2 - (2 * (t - 2) ** 2 + 24) / 3) < 1e-9            # smallest at t = 2
    nrm = cross(P, G)
    if norm(nrm) > 0: assert abs(section(4, nrm)[0] - area) < 1e-9
assert abs(h(2) - 2 * R2) < 1e-12 and abs(AG * h(2) - 8 * R6) < 1e-12
assert abs(h(0) - 4 * R2 / R3) < 1e-12 and abs(AG * h(0) - 16 * R2) < 1e-9    # t=0: rectangle ABGH
print("slide: h(t)^2 = (2(t-2)^2+24)/3, min 2*sqrt2 at t=2; t=0 gives 16*sqrt2")

# --- 3. look down AG: the cube's shadow is a regular hexagon; edge BF's shadow is one side
u = tuple(x / AG for x in G)
def shadow(p):
    d = sub(p, (2, 2, 2)); return sub(d, tuple(dot(d, u) * x for x in u))
hexv = [shadow(p) for p in [(4,0,0),(4,4,0),(0,4,0),(0,4,4),(0,0,4),(4,0,4)]]
R = 4 * R2 / R3
assert all(abs(norm(v) - R) < 1e-12 for v in hexv)                        # corners at circumradius
for i in range(6):
    assert abs(norm(sub(hexv[i], hexv[(i+1) % 6])) - R) < 1e-12           # regular: side = circumradius
mid = shadow((4, 0, 2)); assert abs(norm(mid) - 2 * R2) < 1e-12             # side midpoint at 2*sqrt2
# shadow of BF = segment from shadow(B) to shadow(F); distance from center along it = h(t)
for t in [0, 1, 2, 3, 4]:
    assert abs(norm(shadow((4, 0, t))) - h(t)) < 1e-12
print("hexagon: circumradius 4*sqrt2/sqrt3, side midpoint 2*sqrt2 from centre")

# --- 4. the midpoint cut: N = (4,0,2), Q = (0,4,2), centre O = (2,2,2)
Nm, Qm, O = (4, 0, 2), (0, 4, 2), (2, 2, 2)
ON = sub(Nm, O); assert ON == (2, -2, 0) and abs(norm(ON) - 2 * R2) < 1e-12   # level, legs 2 and 2
assert dot(ON, G) == 0 and dot(ON, (0, 0, 1)) == 0                           # perpendicular to AG and to BF
sides = [norm(sub(Nm, A)), norm(sub(G, Nm)), norm(sub(Qm, G)), norm(sub(A, Qm))]
assert all(abs(s - 2 * math.sqrt(5)) < 1e-12 for s in sides)                # rhombus, side sqrt20 = 2*sqrt5
assert dot(Nm, Nm) == 16 + 4 and dot(sub(G, Nm), sub(G, Nm)) == 0 + 16 + 4
NQ = norm(sub(Nm, Qm)); assert abs(NQ - 4 * R2) < 1e-12                      # a face diagonal
assert abs(0.5 * AG * NQ - 8 * R6) < 1e-12
assert abs((2*R3)**2 + (2*R2)**2 - 20) < 1e-12                               # half-diagonals 12 + 8 = 20
assert abs(4 * R3 * 2 * R2 - 8 * R6) < 1e-12                                 # 4√3 × 2√2 = 8√6
print(f"rhombus: side 2*sqrt5, diagonals 4*sqrt3 and 4*sqrt2, area 8*sqrt6 = {8*R6:.3f}")

# --- 5. wrong choices
assert choices["A"] == 16 and abs(section(4, (0, 0, 1))[0]) >= 0   # a face (z=0 plane) has area 16 ...
assert dot((0, 0, 1), G) != 0                                       # ... but it does not contain AG
assert abs(choices["C"] - 20.7846) < 1e-3 and choices["C"] > amin   # about 20.8 > 19.6
tC = 2 - R6 / 2                                                     # a real slanted cut has area 12√3
assert abs(AG * h(tC) - 12 * R3) < 1e-9
assert abs(choices["D"] - amax) < 1e-9                              # the rectangle = the LARGEST cut
assert choices["E"] == 4 * R3 * 4 and choices["E"] > amax           # bigger than any cut at all
assert abs(8 * R6 - 19.596) < 1e-3 and abs(16 * R2 - 22.627) < 1e-3 and abs(16 * R3 - 27.713) < 1e-3
print("traps: 16 face (no AG), 12√3≈20.8 > 19.6, 16√2≈22.6 largest, 16√3≈27.7 > every cut")

# --- 6. variant: edge 6 -> smallest cut 18*sqrt6 (≈ 44.1); rhombus diagonals 6√3 and 6√2
best = min(section(6, tuple(math.cos(math.pi*k/4000)*p1[i] + math.sin(math.pi*k/4000)*p2[i] for i in range(3)))[0]
           for k in range(4000))
assert abs(best - 18 * R6) < 1e-6, best
assert abs(0.5 * 6 * R3 * 6 * R2 - 18 * R6) < 1e-12 and abs(6 * R3 * 3 * R2 - 18 * R6) < 1e-12
assert abs(norm((3, -3, 0)) - 3 * R2) < 1e-12
print(f"variant: edge 6 -> 18*sqrt6 = {18*R6:.3f}")
print("ALL CHECKS PASS")
