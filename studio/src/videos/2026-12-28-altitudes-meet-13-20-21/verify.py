"""Verify amc_practice_amc10_geometry_template:c1-430 (AH, sides AB 13, AC 20, BC 21), its traps, figures and the variant."""
import json, math, sys
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
sys.path.insert(0, str(ROOT / '.claude/skills/math-explainer/scripts'))
from tts import caption

def root(q):
    n, m = math.isqrt(q.numerator), math.isqrt(q.denominator)
    assert F(n, m) ** 2 == q
    return F(n, m)
dot = lambda P, Q, R, S: (Q[0]-P[0])*(S[0]-R[0]) + (Q[1]-P[1])*(S[1]-R[1])
dist = lambda P, Q: root(F((P[0]-Q[0])**2 + (P[1]-Q[1])**2))

def solve(AB, AC, BC):
    """Exact, D (foot from A on BC) at the origin, BC on the x-axis."""
    bd = F(AB**2 - AC**2 + BC**2, 2*BC)
    ad = root(AB**2 - bd**2)
    A, B, C, D = (F(0), ad), (-bd, F(0)), (BC - bd, F(0)), (F(0), F(0))
    assert (dist(A, B), dist(A, C), dist(B, C)) == (AB, AC, BC)
    assert max(AB, AC, BC)**2 * 2 < AB**2 + AC**2 + BC**2          # acute: H is inside
    H = (F(0), bd * (BC - bd) / ad)
    assert dot(A, H, B, C) == dot(B, H, A, C) == dot(C, H, A, B) == 0  # on all three altitudes
    x = (B[0] + C[0]) / 2                                            # circumcenter: OA = OB
    O = (x, (ad**2 - B[0]**2 + 2*x*B[0]) / (2*ad))
    assert dist(O, A) == dist(O, B) == dist(O, C)
    return dict(A=A, B=B, C=C, D=D, H=H, O=O, M=(x, F(0)))

def float_AH(AB, AC, BC):
    """Independent: A at the origin, AB on the x-axis, H by Cramer's rule."""
    cx = (AB**2 + AC**2 - BC**2) / (2*AB); cy = math.sqrt(AC**2 - cx**2)
    hx = cx; hy = cx * (AB - cx) / cy                                 # altitude from C is x = cx
    assert abs(hx*(cx-AB) + hy*cy) < 1e-9
    return math.hypot(hx, hy)

# ---- the question
q = next(x for x in json.loads((ROOT/'videos'/HERE.name/'meta.json').read_text())['question_id'].split(':')[1:])
assert q == 'c1-430'
s = solve(13, 20, 21); A, B, C, D, H, O, M = (s[k] for k in 'ABCDHOM')
choices = [F(8, 3), F(16, 3), F(20, 3), F(65, 6), F(65, 3)]
AH = dist(A, H)
assert AH == F(16, 3) == choices[1] and abs(float_AH(13, 20, 21) - 16/3) < 1e-9

# ---- solution 1
assert (A, B, C) == ((0, 12), (-5, 0), (16, 0)) and 5 + 16 == 21
assert 5**2 + 12**2 == 13**2 and 12**2 + 16**2 == 20**2
assert F(-12, 16) == F(-3, 4) and F(-3, 4) * F(4, 3) == -1            # slope of AC, altitude from B
assert 5 * F(4, 3) == F(20, 3) == H[1]
assert 16 * F(5, 12) == F(20, 3)                                       # altitude from C: same spot
assert F(36, 3) == 12 and F(36 - 20, 3) == AH

# ---- solution 2: medial copy, O its orthocenter, AH = 2 OM
G = tuple((A[i]+B[i]+C[i])/3 for i in (0, 1))
img = lambda P: tuple(G[i] - (P[i]-G[i])/2 for i in (0, 1))           # half-turn + half size
assert img(A) == M and img(H) == O
N, P = img(B), img(C)
assert N == (8, 6) and P == (F(-5, 2), 6) and M == (F(11, 2), 0) and O == (F(11, 2), F(8, 3))
area = F(1, 2) * 21 * 12; assert area == 126
R = F(13*20*21) / (4*area); assert R == F(65, 6) == dist(O, A)
assert F(21, 2) == F(63, 6) == dist(M, B) and 65**2 - 63**2 == 16**2
OM = dist(O, M); assert OM == F(16, 6) == F(8, 3) and 2*OM == F(32, 6) == AH

# ---- traps
assert dist(D, H) == choices[2] and OM == choices[0] and R == choices[3] and 2*R == choices[4]

# ---- variant: AB 25, AC 17, BC 28
v = solve(25, 17, 28)
assert (v['A'], v['B'], v['C']) == ((0, 15), (-20, 0), (8, 0)) and 20 + 8 == 28
assert 15**2 + 20**2 == 25**2 and 8**2 + 15**2 == 17**2
assert F(-15, 8) * F(8, 15) == -1 and 20 * F(8, 15) == F(160, 15) == F(32, 3) == v['H'][1]
assert F(45, 3) == 15 and dist(v['A'], v['H']) == F(45 - 32, 3) == F(13, 3)
assert abs(float_AH(25, 17, 28) - 13/3) < 1e-9 and F(13, 3) not in choices

# ---- figure before the pause (px, y down): off scale, H true, no label used as a ruler lands on the answer
a, b, c, h = (526, 282), (250, 780), (850, 780), (526, 600)
d = math.dist
assert d(a, b) < d(a, c) < d(b, c)                                     # same order as 13 < 20 < 21
hy = 780 - (526-250)*(850-526)/(780-282); assert abs(hy - h[1]) < 1
for side, label in ((d(a, b), 13), (d(a, c), 20), (d(b, c), 21)):
    est = d(a, h) / side * label
    assert min(choices, key=lambda x: abs(x - est)) != AH, est
    print(f'ruler {label}: {est:.2f}')

# ---- narration and meta limits
n = json.loads((HERE/'narration.json').read_text())
lines = [l for sc in n['scenes'] for l in sc['lines']]
assert len(lines) <= 58
caps = [n['captions'].get(l) or caption(l, True) for l in lines]
assert set(n['captions']) <= set(lines)
if '-v' in sys.argv: print('\n'.join(f'{len(x):3} {x}' for x in caps))
assert max(map(len, caps)) <= 97, max(caps, key=len)
assert len(json.loads((ROOT/'videos'/HERE.name/'meta.json').read_text())['title']) <= 60
foot = lambda P, Q, R: tuple(float(Q[i] + (R[i]-Q[i])*F(dot(Q, P, Q, R), dot(Q, R, Q, R))) for i in (0, 1))
print('foot from B on AC', foot(B, A, C), '| foot from C on AB', foot(C, A, B))
print('answer 16/3 (B), variant 13/3, lines', len(lines), '- all checks passed')
