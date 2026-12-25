"""Verify 2026-12-24-midpoints-shaded-inside-abcd: midpoint quadrilateral has area 10 (A). Variant 17."""
import json, subprocess, os, re, random
from fractions import Fraction as F
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
def bank(qid):
    return json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", qid],
                                     capture_output=True, text=True, cwd=ROOT, check=True).stdout)
q = bank("amc_practice_amc8_geometry_template:c1-390")
CH = [int(re.sub(r"\D", "", c)) for c in q["choices"]]
assert CH == [10, 12, 15, 20, 40] and q["correct_index"] == 0
# corners read from the bank figure itself (34 px per unit, origin (30, 234))
P = [[tuple(map(int, p.split(","))) for p in m.split()] for m in re.findall(r'points="([^"]+)"', q["figure"])]
unit = lambda p: (F(p[0] - 30, 34), F(234 - p[1], 34))
SH, ABCD = [unit(p) for p in P[0]], [unit(p) for p in P[2]]
assert ABCD == [(0, 0), (6, 2), (5, 6), (1, 4)]
def area(p): return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / F(2)
def mids(p): return [((a[0] + b[0]) / F(2), (a[1] + b[1]) / F(2)) for a, b in zip(p, p[1:] + p[:1])]
M = mids(ABCD)
assert M == SH == [(3, 1), (F(11, 2), 4), (3, 5), (F(1, 2), 2)]
assert area(ABCD) == 20 and area(M) == 10 == CH[0]
A, B, C, D = ABCD
# solution 1: pieces outside, as spoken (in order)
tri = lambda *p: area(list(p))
out = [tri(A, (6, 0), B), tri(B, (6, 6), C), tri(C, (1, 6), D), tri(A, (0, 4), D), area([(0, 4), (1, 4), (1, 6), (0, 6)])]
assert out == [6, 2, 4, 2, 2] and sum(out) == 16 and 36 - sum(out) == 20
assert [F(6 * 2, 2), F(1 * 4, 2), F(4 * 2, 2), F(1 * 4, 2), 1 * 2] == out
# corners are quarters
ab, bc, cd, da = M
assert tri(ab, B, bc) == tri(A, B, C) / 4 and tri(cd, D, da) == tri(A, C, D) / 4
assert tri(ab, B, bc) + tri(cd, D, da) == 5 == F(20, 4) == tri(da, A, ab) + tri(bc, C, cd)
assert tri(A, B, C) + tri(A, C, D) == 20 == tri(A, B, D) + tri(B, C, D)
# solution 2
assert ab[0] == cd[0] == 3 and (ab[1], cd[1]) == (1, 5) and cd[1] - ab[1] == 4
assert (da[0], bc[0]) == (F(1, 2), F(11, 2)) and (3 - da[0]) + (bc[0] - 3) == 5 and F(4 * 5, 2) == 10
# traps as spoken
assert CH[3] == area(ABCD) and CH[4] == 2 * 20 > 36 and CH[1] == F(4 * 6, 2)
assert CH[2] == 20 - tri(ab, B, bc) - tri(cd, D, da) == 20 - tri(da, A, ab) - tri(bc, C, cd)
# variant
V = [(4, 0), (8, 4), (2, 8), (0, 2)]
out = [tri((0, 0), V[0], V[3]), tri(V[0], (8, 0), V[1]), tri(V[1], (8, 8), V[2]), tri(V[2], (0, 8), V[3])]
assert out == [4, 8, 12, 6] and sum(out) == 30 and 64 - 30 == 34 == area(V) and area(mids(V)) == 17
# recap rule: half for every simple four-sided shape, dented ones too
def cross(a, b, c): return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
def hit(a, b, c, d): return cross(a, b, c) * cross(a, b, d) <= 0 and cross(c, d, a) * cross(c, d, b) <= 0
random.seed(1); n = 0
while n < 2000:
    p = [(random.randint(0, 9), random.randint(0, 9)) for _ in range(4)]
    if any(cross(p[i], p[(i+1) % 4], p[(i+2) % 4]) == 0 for i in range(4)) or hit(p[0], p[1], p[2], p[3]) or hit(p[1], p[2], p[3], p[0]): continue
    assert area(mids(p)) * 2 == area(p); n += 1
print("ok: 10 (A); variant 17")
# choice C needs OPPOSITE corners: no two neighbouring corners give 15
cor = [tri(da, A, ab), tri(ab, B, bc), tri(bc, C, cd), tri(cd, D, da)]
assert all((20 - cor[i] - cor[j] == 15) == (j - i == 2) for i in range(4) for j in range(i + 1, 4))
# variant triangles as spoken: half of leg times leg
assert [F(4 * 2, 2), F(4 * 4, 2), F(6 * 4, 2), F(2 * 6, 2)] == out
