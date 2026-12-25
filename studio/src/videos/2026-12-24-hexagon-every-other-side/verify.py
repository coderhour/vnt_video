"""Verify 2026-12-24-hexagon-every-other-side: triangle on alternate side midpoints of a hexagon of area 64 has area 24 (B). Variant 72."""
import json, subprocess, os, re
from fractions import Fraction as F
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
def bank(qid):
    return json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", qid],
                                     capture_output=True, text=True, cwd=ROOT, check=True).stdout)
q = bank("amc_practice_amc8_mixed_template:c1-715")
CH = [int(re.sub(r"\D", "", c)) for c in q["choices"]]
assert CH == [16, 24, 28, 32, 48] and q["correct_index"] == 1
# skew coordinates (u, v) on the triangular lattice, 1 = half a hexagon side; areas in little triangles (= 2 * skew area)
def cross(a, b, c): return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
def pieces(p): return abs(sum(a[0]*b[1]-b[0]*a[1] for a, b in zip(p, p[1:]+p[:1])))
H = [(2, 0), (0, 2), (-2, 2), (-2, 0), (0, -2), (2, -2)]           # corners in order, side 2
mid = [tuple(F(x+y, 2) for x, y in zip(H[i], H[(i+1) % 6])) for i in range(6)]
assert all(c.denominator == 1 for m in mid for c in m)             # midpoints are corners of little triangles
T = mid[1::2]
n2 = lambda a, b: (lambda x, y: x*x + x*y + y*y)(b[0]-a[0], b[1]-a[1])
assert all(n2(H[i], H[(i+1) % 6]) == 4 for i in range(6)) and [n2(T[i], T[(i+1) % 3]) for i in range(3)] == [9]*3   # sides 2 and 3
# sides of T run along lattice lines (step is +-3 times a lattice direction)
assert all((T[(i+1) % 3][0]-T[i][0], T[(i+1) % 3][1]-T[i][1]) in {(3*a, 3*b) for a, b in [(1,0),(0,1),(-1,1),(-1,0),(0,-1),(1,-1)]} for i in range(3))
# count little triangles one by one (centroid test), and by row
little = []
for u in range(-4, 5):
    for v in range(-4, 5):
        little += [((u,v),(u+1,v),(u,v+1)), ((u+1,v),(u+1,v+1),(u,v+1))]
cen = lambda t: (F(sum(p[0] for p in t), 3), F(sum(p[1] for p in t), 3))
def inside(p, poly):
    s = [cross(a, b, p) > 0 for a, b in zip(poly, poly[1:]+poly[:1])]; return all(s) or not any(s)
inH = [t for t in little if inside(cen(t), H)]; inT = [t for t in inH if inside(cen(t), T)]
assert len(inH) == 6*4 == 8*3 == pieces(H) and len(inT) == 9 == pieces(T)
rows = {}
for t in inT: rows[min(p[1] for p in t)] = rows.get(min(p[1] for p in t), 0) + 1
assert sorted(rows.values()) == [1, 3, 5]
white = len(inH) - len(inT); assert white == 3*5 == 5*3
for i in range(3):  # each white part: two hexagon corners between neighbouring midpoints
    k = 2*i + 1; assert pieces([mid[k], H[(k+1) % 6], H[(k+2) % 6], mid[(k+2) % 6]]) == 5
# solution 1
assert F(64, 8) == 8 and 3*8 == 24 == F(9, 24)*64 == CH[1]
# solution 2
assert F(3, 2)**2 == F(9, 4) and F(64, 6) == F(32, 3) and F(9, 4)*F(32, 3) == 24
# traps as spoken
corners = pieces(H[::2]); assert F(corners, 24)*64 == 32 == CH[3]
assert F(64, 4) == CH[0] == 2*8 and F(28, 8) == F(7, 2) and CH[4] == 2*24 == 6*8 and 8 - 6 == 2
# variant, recap
assert F(27, 3) == 9 and 8*9 == 72 == F(27) / F(9, 24) and F(9, 24) == F(3, 8)
print("ok: 24 (B); variant 72")
# solution 2 as spoken: each of the six big triangles has sides of 2 little sides, 4 pieces, area 64/6
for i in range(6):
    t = [(0, 0), H[i], H[(i+1) % 6]]
    assert [n2(t[j], t[(j+1) % 3]) for j in range(3)] == [4]*3 and pieces(t) == 4
assert F(pieces(T), 4) == F(9, 4) and F(9, 3) == 3
# the three colour groups: corner piece + next two along the edge, 3 pieces each, tile the triangle
grp = []
for i in range(3):
    a, b, c = T[i], T[(i+1) % 3], T[(i+2) % 3]
    on = lambda p, q, k: (p[0] + (q[0]-p[0])*F(k, 3), p[1] + (q[1]-p[1])*F(k, 3))
    z = [a, on(a, b, 2), tuple(on(a, c, 1)[j] + on(a, b, 1)[j] - a[j] for j in (0, 1)), on(a, c, 1)]
    grp.append({t for t in inT if inside(cen(t), z)}); assert pieces(z) == 3 == len(grp[-1])
assert set().union(*grp) == set(inT)
