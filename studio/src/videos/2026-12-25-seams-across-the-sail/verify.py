"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from pathlib import Path
from sympy import Rational as R, Point, sqrt, simplify, symbols, solve, expand

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")


def sides_sq(ma, mb, mc):
    """Solve the three median equations 4m_a^2 = 2b^2 + 2c^2 - a^2 for (a^2, b^2, c^2)."""
    x, y, z = symbols("x y z")
    s = solve([2*y + 2*z - x - 4*ma**2, 2*x + 2*z - y - 4*mb**2, 2*x + 2*y - z - 4*mc**2], [x, y, z])
    return s[x], s[y], s[z]


# --- the question
a2, b2, c2 = sides_sq(9, 12, 15)
assert (a2, b2, c2) == (292, 208, 100)
assert sqrt(a2) == 2*sqrt(73)

# --- the real figure, exact: G at the origin, GB and GA on the axes
A, B, C, G = Point(0, 6), Point(-8, 0), Point(8, -6), Point(0, 0)
Dm, E, F = B.midpoint(C), A.midpoint(C), A.midpoint(B)
assert (A.distance(Dm), B.distance(E), C.distance(F)) == (9, 12, 15)
assert B.distance(C) == 2*sqrt(73)
assert (A + B + C) == G
assert (G.distance(A), G.distance(Dm), G.distance(B), G.distance(C), G.distance(E)) == (6, 3, 8, 10, 4)
assert E - Dm == (A - B)/2                                  # DE parallel to AB and half as long
# solution 1: half turn about D
P = 2*Dm - G
assert 2*Dm - C == B and P == Point(0, -6)
assert (B.distance(P), G.distance(P), G.distance(B)) == (10, 6, 8) and 6**2 + 8**2 == 10**2
assert (B - G).dot(Dm - G) == 0 and B.distance(Dm) == sqrt(8**2 + 3**2) == sqrt(73)
# solution 2: parallelogram GBPC, and the rule in general
u, x, h = symbols("u x h")
assert expand((u+x)**2 + h**2 + (u-x)**2 + h**2 - 2*u**2 - 2*(x**2 + h**2)) == 0
assert 2*8**2 + 2*10**2 == 328 and 328 - 6**2 == 292 == 4*73
# generic drawing used in sol2-why: base 10, slide 6.4, height 4.8
b, s, t = 10, R(32, 5), R(24, 5)
assert s**2 + t**2 == 64 and (b-s)**2 + t**2 == 36 and (b+s)**2 + t**2 == 292

# --- wrong choices
assert 2*12**2 + 2*15**2 - 9**2 == 657 and sqrt(657) == 3*sqrt(73)   # E
assert 25.6 < float(3*sqrt(73)) < 25.7 and 3*sqrt(73) > 8 + 10
assert A.distance(E) == sqrt(6**2 + 4**2) == 2*sqrt(13) and A.distance(C) == 4*sqrt(13)  # A
assert 328 - 10**2 == 228 and sqrt(228) == 2*sqrt(57)                # C
assert R(657, 3) == 219 and R(4, 9)*657 == 292                       # B

# --- variant: medians 18, 15, 15
assert sides_sq(18, 15, 15)[0] == 256
assert (R(2, 3)*18, R(1, 3)*18, R(2, 3)*15) == (12, 6, 10) and 6**2 + 8**2 == 10**2
assert 2*10**2 + 2*10**2 - 12**2 == 16**2

# --- figure coordinates of the brief (B at the origin, BC horizontal)
fig = dict(A=(5.384, 8.427), B=(0, 0), C=(17.088, 0), D=(8.544, 0), E=(11.236, 4.213),
           F=(2.692, 4.213), G=(7.491, 2.809), P=(9.597, -2.809))
exact = dict(A=A, B=B, C=C, D=Dm, E=E, F=F, G=G, P=P)
for p in fig:
    for q in fig:
        d = ((fig[p][0]-fig[q][0])**2 + (fig[p][1]-fig[q][1])**2)**.5
        assert abs(d - float(exact[p].distance(exact[q]))) < .003, (p, q)


# --- bank
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-337":
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


q = find(json.loads(BANK.read_text()))
assert q["choices"][q["correct_index"]] == "\\(2\\sqrt{73}\\)"

# --- script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for sc in n["scenes"] for l in sc["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 105, max(lines, key=len)
print("all checks pass;", len(lines), "lines; longest", max(map(len, lines)))
