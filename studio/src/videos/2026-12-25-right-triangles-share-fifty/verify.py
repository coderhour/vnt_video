"""Checks for 2026-12-25-right-triangles-share-fifty (amc_practice_amc10_mock_test_template:c3-011).
AC=50, AB=30, AD=14 -> area ABD = 168 (B). Variant 65, 39, 33 -> 594. Run from anywhere: python3 verify.py"""
import json, math
from fractions import Fraction as Fr
from pathlib import Path

HERE = Path(__file__).resolve().parent
QID = "amc_practice_amc10_mock_test_template:c3-011"
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
near = lambda a, b, e=1e-9: abs(a - b) < e
dist = math.dist


def area(*P):
    return abs(sum(a[0]*b[1] - b[0]*a[1] for a, b in zip(P, P[1:] + P[:1]))) / 2


def dot(V, P, Q):
    return (P[0]-V[0])*(Q[0]-V[0]) + (P[1]-V[1])*(Q[1]-V[1])


def blind(ac, ab, ad):
    """Straight from the prompt: A(0,0), C(ac,0), B above, D below the line AC. No theorem but Pythagoras."""
    def foot(leg):
        x = leg*leg/ac
        return x, math.sqrt(leg*leg - x*x)
    (bx, by), (dx, dy) = foot(ab), foot(ad)
    A, B, C, D = (0, 0), (bx, by), (ac, 0), (dx, -dy)
    assert near(dot(B, A, C), 0) and near(dot(D, A, C), 0)
    assert near(dist(A, B), ab) and near(dist(A, D), ad)
    return area(A, B, D), dist(B, D)


def box(ac, ab, ad):
    """Solution 1: AF=3x, BG=4x, FB=3y, GC=4y (AB:BC = 3:4)."""
    bc, cd = math.isqrt(ac*ac - ab*ab), math.isqrt(ac*ac - ad*ad)
    assert bc*bc == ac*ac - ab*ab and cd*cd == ac*ac - ad*ad and 4*ab == 3*bc
    x = Fr(4*cd - 3*ad, 25)          # 3(ad + 3x) + 16x = 4cd
    y = (ad + 3*x) / 4
    assert ad + 3*x == 4*y and 3*y + 4*x == cd and x > 0 and y > 0
    pts = dict(D=(0, 0), A=(ad, 0), F=(ad+3*x, 0), B=(ad+3*x, 3*y), G=(ad+3*x, cd), C=(0, cd))
    pts = {k: tuple(map(int, v)) for k, v in pts.items()}
    A, B, C, D = (pts[k] for k in "ABCD")
    assert dist(A, B) == ab and dist(B, C) == bc and dist(A, C) == ac
    assert dot(B, A, C) == 0 and dot(D, A, C) == 0
    side = lambda P: (C[0]-A[0])*(P[1]-A[1]) - (C[1]-A[1])*(P[0]-A[0])
    assert side(B)*side(D) < 0       # opposite sides of AC
    return bc, cd, x, y, pts


# main problem
q = next(q for r in [json.loads(BANK.read_text())] for q in
         (lambda f: f(f, r))(lambda f, o: ([o] if isinstance(o, dict) and o.get("id") == "c3-011" else []) +
         [z for v in (o.values() if isinstance(o, dict) else o if isinstance(o, list) else []) for z in f(f, v)]))
assert q["choices"][q["correct_index"]] == r"\(168\)" and "hypotenuse" in q["prompt"]
s, bd = blind(50, 30, 14)
assert near(s, 168) and near(bd, 40)
bc, cd, x, y, P = box(50, 30, 14)
assert (bc, cd, x, y) == (40, 48, 6, 8)
assert P == dict(D=(0, 0), A=(14, 0), F=(32, 0), B=(32, 24), G=(32, 48), C=(0, 48))
A, B, C, D, F, G = (P[k] for k in "ABCDFG")
assert Fr(14*24, 2) == 168 == area(A, B, D)
assert 50**2-30**2 == 1600 and 50**2-14**2 == 2304
# equations as spoken: 12y = 42 + 9x, 12y + 16x = 192, 42 + 25x = 192, 25x = 150, 4y = 14 + 18 = 32
assert 12*y == 42+9*x and 12*y+16*x == 192 and 42+25*x == 192 and 25*x == 150 and 4*y == 14+18 == 32
# solution 2
O = (7, 24)
assert all(dist(O, V) == 25 for V in (A, B, C, D))
assert 30*48 == 1440 and 40*14 == 560 and 1440+560 == 2000 == 50*40 and dist(B, D) == 40
assert (14+30+40)//2 == 42 and (42-14, 42-30, 42-40) == (28, 12, 2)
assert 42*28*12*2 == 6**2 * 7**2 * 4**2 == 168**2 and 42 == 6*7 and 28 == 4*7 and 12*2 == 6*4
# traps
assert Fr(14*30, 2) == 210 and dot(A, B, D) < 0 and 14**2+30**2 == 1096 != 40**2
assert area(A, D, C) == 336 == 14*48/2 == 2*168
assert area(A, B, C) == 600 and 600-336 == 264
assert Fr(14*18, 2) == 126 and F[0]-A[0] == 18

# variant
s, bd = blind(65, 39, 33)
assert near(s, 594) and near(bd, 60)
bc, cd, x, y, V = box(65, 39, 33)
assert (bc, cd, x, y) == (52, 56, 5, 12)
assert 99+25*x == 4*56 == 224 and 25*x == 125 and 4*y == 33+15
assert 3*y == 36 and Fr(33*36, 2) == 594 == area(V["A"], V["B"], V["D"])
assert 39*56+33*52 == 65*60

# script + meta
n = json.loads((HERE/"narration.json").read_text())
lines = [l for sc in n["scenes"] for l in sc["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
m = json.loads((HERE.parents[3]/"videos"/HERE.name/"meta.json").read_text())
assert m["question_id"] == QID and len(m["title"]) <= 60 and "0:00 The question" in m["description"] and "168" not in m["title"]

# pixels: screen = (ox + k*x, oy - k*y)
for name, pts, k, ox, oy in (("main", P, 12, 300, 770), ("variant", V, 10, 250, 770)):
    px = {a: (ox+k*u, oy-k*v) for a, (u, v) in pts.items()}
    assert all(80 <= u <= 900 and 120 <= v <= 800 for u, v in px.values())
    print(name, px)
print("circle center", (300+12*7, 770-12*24), "r", 12*25)
print("all checks pass:", len(lines), "lines")
