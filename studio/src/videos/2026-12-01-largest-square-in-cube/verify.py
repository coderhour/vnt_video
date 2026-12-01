"""Verification for amc_practice_amc10_mixed_template:c2-029 (largest square in a unit cube).
Run: python3 verify.py  (asserts; prints a short summary)"""
import itertools, math
import numpy as np
import sympy as sp

R2 = math.sqrt(2)
choices = {"A": 1.0, "B": 3 * R2 / 4, "C": 9 / 8, "D": math.sqrt(6) / 2, "E": R2}
ANSWER = 3 * R2 / 4
assert abs(choices["B"] - ANSWER) < 1e-12  # correct_index = 1 -> B

# ---------- Solution 1: corners on four edges, a from the corners ----------
a = sp.symbols("a", real=True)
P1 = sp.Matrix([a, 0, 0])          # bottom front edge, a in from the left
P2 = sp.Matrix([0, a, 1])          # top left edge, a back from the front
P3 = sp.Matrix([1 - a, 1, 1])      # top back edge (mirror of P1 through centre)
P4 = sp.Matrix([1, 1 - a, 0])      # bottom right edge (mirror of P2)
C = sp.Matrix([sp.Rational(1, 2)] * 3)
assert sp.simplify(P1 + P3 - 2 * C) == sp.zeros(3, 1) and sp.simplify(P2 + P4 - 2 * C) == sp.zeros(3, 1)
d2 = lambda U, V: sp.expand((U - V).dot(U - V))
s12, s23 = d2(P1, P2), d2(P2, P3)
assert sp.expand(s12 - (2 * a**2 + 1)) == 0
assert sp.expand(s23 - 2 * (1 - a) ** 2) == 0
# for EVERY a the shape is a rectangle (parallelogram + right angle via Pythagoras)
assert sp.expand(s12 + s23 - d2(P1, P3)) == 0
assert sp.expand(d2(P1, P3) - d2(P2, P4)) == 0
sol = sp.solve(sp.Eq(s12, s23), a)
assert sol == [sp.Rational(1, 4)]
q = sp.Rational(1, 4)
side2 = s12.subs(a, q)
assert side2 == sp.Rational(9, 8)
assert d2(P1, P3).subs(a, q) == sp.Rational(9, 4)  # diagonal^2 = 9/4 = 9/8 + 9/8
assert sp.nsimplify(sp.sqrt(side2) - 3 * sp.sqrt(2) / 4) == 0
# corners lie in the cube; a square (convex) fits iff its corners do
for P in (P1, P2, P3, P4):
    for c in P.subs(a, q):
        assert 0 <= c <= 1
# sweep a: a=0 gives the 1 x root2 diagonal rectangle, a=1/2 gives root6/2 x root2/2
assert (s12.subs(a, 0), s23.subs(a, 0)) == (1, 2)
assert (s12.subs(a, sp.Rational(1, 2)), s23.subs(a, sp.Rational(1, 2))) == (sp.Rational(3, 2), sp.Rational(1, 2))

# ---------- Solution 2: reach (shadow) rule ----------
t, d, h = sp.symbols("t d h", positive=True)
flat = sp.Matrix([t, t, 0])        # flat side along the floor diagonal: reach t, t, 0; length t*root2
climb = sp.Matrix([-d, d, h])      # other side: d left, d back, h up
assert flat.dot(climb) == 0        # always perpendicular
# make every reach exactly one: t + d = 1, h = 1; equal lengths: 2d^2 + h^2 = 2t^2
solt = sp.solve(sp.Eq(2 * (1 - t) ** 2 + 1, 2 * t**2), t)
assert solt == [sp.Rational(3, 4)]
assert sp.expand(2 * (1 - t) ** 2 + 1 - 2 * t**2) == sp.expand(3 - 4 * t)
assert 1 - sp.Rational(3, 4) == q   # d = 1/4 = the a of Solution 1
assert sp.nsimplify(sp.Rational(3, 4) * sp.sqrt(2) - 3 * sp.sqrt(2) / 4) == 0
# the Solution 1 square has these exact side vectors
assert list((P4 - P1).subs(a, q)) == [sp.Rational(3, 4), sp.Rational(3, 4), 0]
assert list((P2 - P1).subs(a, q)) == [-q, q, 1]
# its reach in x, y, z is exactly 1 each (corners span 0..1 in every direction), touches all 6 faces
pts = np.array([[float(c) for c in P.subs(a, q)] for P in (P1, P2, P3, P4)])
assert np.allclose(pts.min(0), 0) and np.allclose(pts.max(0), 1)
# face square: reaches 1, 1, 0
face_u, face_v = np.array([1, 0, 0]), np.array([0, 1, 0])
assert list(np.abs(face_u) + np.abs(face_v)) == [1, 1, 0]

# ---------- numeric search over tilts: nothing beats 3 root2 / 4 ----------
# centred square with orthonormal side directions u, v fits iff s(|u_i|+|v_i|) <= 1 for each axis
# (centring loses nothing: point-reflecting a fitting square through its own centre and the cube's
#  centre shows its centred translate also fits, by convexity)
from scipy.optimize import minimize
rng = np.random.default_rng(2026)
def rot(p):
    a_, b_, c_ = p
    ca, sa, cb, sb, cc, sc = np.cos(a_), np.sin(a_), np.cos(b_), np.sin(b_), np.cos(c_), np.sin(c_)
    Rz = np.array([[ca, -sa, 0], [sa, ca, 0], [0, 0, 1]])
    Ry = np.array([[cb, 0, sb], [0, 1, 0], [-sb, 0, cb]])
    Rx = np.array([[1, 0, 0], [0, cc, -sc], [0, sc, cc]])
    return Rz @ Ry @ Rx
def side_for(p, L=np.ones(3)):
    R = rot(p)
    return np.min(L / (np.abs(R[:, 0]) + np.abs(R[:, 1])))
# raw random tilts ("thousands of tilts")
raw = max(side_for(rng.uniform(0, 2 * np.pi, 3)) for _ in range(20000))
assert raw <= ANSWER + 1e-9
best = 0
for _ in range(300):
    r = minimize(lambda p: -side_for(p), rng.uniform(0, 2 * np.pi, 3), method="Nelder-Mead",
                 options={"xatol": 1e-10, "fatol": 1e-12})
    best = max(best, -r.fun)
assert abs(best - ANSWER) < 1e-7, best

# ---------- traps ----------
# E: root2 square has diagonal 2 > root3 (longest segment in the cube)
assert choices["E"] * R2 > math.sqrt(3)
# D: root6/2 square has diagonal exactly root3 -> both diagonals are space diagonals, which must be perpendicular
assert abs(choices["D"] * R2 - math.sqrt(3)) < 1e-12
diags = [np.array(v) for v in [(1, 1, 1), (1, 1, -1), (1, -1, 1), (-1, 1, 1)]]
for u, v in itertools.combinations(diags, 2):
    ang = math.degrees(math.acos(abs(u @ v) / 3))
    assert abs(ang - 70.5288) < 1e-3          # about 71 degrees, never 90
# only space diagonals have length root3 among segments in the cube: max distance attained only at opposite vertices
verts = list(itertools.product([0, 1], repeat=3))
far = [(p, q_) for p, q_ in itertools.combinations(verts, 2) if abs(np.linalg.norm(np.subtract(p, q_)) - math.sqrt(3)) < 1e-12]
assert len(far) == 4
# C: 9/8 is side squared; bigger than the true side
assert choices["C"] == float(side2) and choices["C"] > ANSWER
# A: face fits but loses
assert choices["A"] < ANSWER
# order on screen: 1 < 1.06 < 1.125 < 1.22 < 1.41
assert sorted(choices.values()) == [choices[k] for k in "ABCDE"]

# ---------- variant: cube of edge 4 ----------
E4 = 4
Q1, Q2, Q3 = sp.Matrix([a, 0, 0]), sp.Matrix([0, a, E4]), sp.Matrix([E4 - a, E4, E4])
v12, v23 = d2(Q1, Q2), d2(Q2, Q3)
assert sp.expand(v12 - (2 * a**2 + 16)) == 0 and sp.expand(v23 - 2 * (4 - a) ** 2) == 0
assert sp.expand(v23) == sp.expand(32 - 16 * a + 2 * a**2)
assert sp.solve(sp.Eq(v12, v23), a) == [1]
assert v12.subs(a, 1) == 18
assert abs(math.sqrt(18) - 3 * R2) < 1e-12 and abs(3 * R2 - 0.75 * 4 * R2) < 1e-12
# numeric search for the edge-4 cube agrees
bv = max(-minimize(lambda p: -side_for(p, 4 * np.ones(3)), rng.uniform(0, 2 * np.pi, 3), method="Nelder-Mead",
                   options={"xatol": 1e-10, "fatol": 1e-12}).fun for _ in range(100))
assert abs(bv - 3 * R2) < 1e-6

print("answer B = 3*sqrt(2)/4 =", ANSWER, "| numeric best:", best, "| raw random best:", raw)
print("all checks passed")
