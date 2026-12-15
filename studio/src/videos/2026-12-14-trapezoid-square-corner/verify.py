"""verify.py for 2026-12-14-trapezoid-square-corner
Question amc_practice_amc8_geometry_template:c1-363.
Right trapezoid ABCD: right angles at A and D, AB || DC, AB = 4, DC = 9, AD = 12.
P on AD with angle BPC = 90 deg. Area of triangle BPC?  Choices 27, 36, 39, 42, 78; correct_index 2.
Coordinates (math, y down like the figure): A(0,0) B(4,0) D(0,12) C(9,12), P(0,x).
"""
from fractions import Fraction as F
import math

CHOICES = [27, 36, 39, 42, 78]
CORRECT_INDEX = 2


def tri_area(p, q, r):
    return abs((q[0]-p[0])*(r[1]-p[1]) - (r[0]-p[0])*(q[1]-p[1])) / F(2)


def solve(ab, dc, ad):
    """All P = (0, x) on segment AD with angle BPC = 90 (dot product 0), by fine exact scan + algebra."""
    A, B, D, C = (0, 0), (ab, 0), (0, ad), (dc, ad)
    # PB . PC = (ab)(dc) + (-x)(ad - x) = 0  ->  x(ad-x) = ab*dc ; solve exactly
    disc = ad*ad - 4*ab*dc
    assert disc >= 0
    r = math.isqrt(disc)
    assert r*r == disc
    xs = sorted({F(ad - r, 2), F(ad + r, 2)})
    out = []
    for x in xs:
        P = (0, x)
        dot = (B[0]-P[0])*(C[0]-P[0]) + (B[1]-P[1])*(C[1]-P[1])
        assert dot == 0 and 0 <= x <= ad
        out.append((x, tri_area(B, P, C), tri_area(P, A, B), tri_area(C, D, P)))
    # brute: scan x in 1/1000 steps, sign changes of the dot product only near the roots
    near = [k/1000 for k in range(0, ad*1000+1)
            if abs(ab*dc - (k/1000)*(ad - k/1000)) < 1e-9]
    assert all(any(abs(n - float(x)) < 1e-6 for x, *_ in out) for n in near)
    return out


# ---- main question ----
sols = solve(4, 9, 12)
assert len(sols) == 1, sols          # P is unique (double root) -> not ambiguous
x, bpc, pab, cdp = sols[0]
assert x == 6
assert (pab, cdp) == (12, 27)
trap = F(4+9, 2)*12
assert trap == 78
assert bpc == 39 == trap - pab - cdp
assert CHOICES[CORRECT_INDEX] == bpc
# hook: middle vs both corners -> a tie
assert pab + cdp == bpc == 39

# narration numbers, sol1
assert 4*9 == 36                     # AP*PD = 4*9 = 36
assert 5*7 == 35 and 4*8 == 32 and 6*6 == 36   # guess and check
assert max(F(k, 100)*(12 - F(k, 100)) for k in range(0, 1201)) == 36   # product of two numbers adding to 12 is at most 36
assert F(1, 2)*4*6 == 12 and F(1, 2)*6*9 == 27
assert 4+9 == 13 and F(13, 2)*12 == 78
assert 78 - 12 - 27 == 39 and 12 + 27 == 39
# similarity line: AB/PD = AP/DC
assert F(4, 6) == F(6, 9)
# angles: APB + DPC = 90 and ABP = DPC
ang = lambda u, v: math.degrees(math.acos((u[0]*v[0]+u[1]*v[1])/math.hypot(*u)/math.hypot(*v)))
P = (0, 6); A = (0, 0); B = (4, 0); C = (9, 12); D = (0, 12)
apb = ang((A[0]-P[0], A[1]-P[1]), (B[0]-P[0], B[1]-P[1]))
dpc = ang((D[0]-P[0], D[1]-P[1]), (C[0]-P[0], C[1]-P[1]))
bpc_ang = ang((B[0]-P[0], B[1]-P[1]), (C[0]-P[0], C[1]-P[1]))
abp = ang((A[0]-B[0], A[1]-B[1]), (P[0]-B[0], P[1]-B[1]))
assert abs(apb + bpc_ang + dpc - 180) < 1e-9 and abs(bpc_ang - 90) < 1e-9
assert abs(apb + dpc - 90) < 1e-9 and abs(abp - dpc) < 1e-9

# sol2: midline P(0,6) to M = midpoint of BC
M = (F(4+9, 2), F(0+12, 2))
assert M == (F(13, 2), 6) and M[1] == P[1]     # level line, length 13/2
pm = M[0]
assert pm == F(4+9, 2) == F(13, 2)
piece_top = F(1, 2)*pm*6     # base PM, height 6 (B is 6 above)
piece_bot = F(1, 2)*pm*6     # C is 6 below
assert tri_area(B, P, M) == piece_top and tri_area(M, P, C) == piece_bot
assert piece_top + piece_bot == 39
# "midpoint of a leg -> always half the trapezoid": random right trapezoids + slanted ones
import random
rnd = random.Random(1)
for _ in range(200):
    a, c, h, s = (F(rnd.randint(1, 40)) for _ in range(4))
    A2, B2, D2, C2 = (F(0), F(0)), (a, F(0)), (s, h), (s + c, h)   # leg AD may be slanted
    P2 = ((A2[0]+D2[0])/2, (A2[1]+D2[1])/2)
    assert tri_area(B2, P2, C2) == F(1, 2) * (a + c)/2 * h

# traps (choice stories)
assert cdp == 27                     # 27: triangle CDP
assert 4*9 == 36                     # 36: product of the parallel sides
assert 78 - 36 == 42                 # 42: "what you'd get if you took 36 from 78"
assert trap == 78                    # 78: whole trapezoid
for v in (27, 36, 42, 78):
    assert v != bpc

# ---- variant: AB = 2, DC = 8, AD = 8 ----
vs = solve(2, 8, 8)
assert len(vs) == 1
vx, vbpc, vpab, vcdp = vs[0]
assert vx == 4 and 2*8 == 16 and 4*4 == 16 and 4+4 == 8
assert F(2+8, 2) == 5 and F(1, 2)*5*4 == 10 and 10*2 == 20
assert vbpc == 20
vtrap = F(2+8, 2)*8
assert vtrap == 40 == 5*8 and vbpc == vtrap/2 and (vpab, vcdp) == (4, 16) and 40 - 20 == 20 and vpab + vcdp == 20
assert max(F(k, 100)*(8 - F(k, 100)) for k in range(0, 801)) == 16   # 4 and 4 is the only pair

# ---- off-scale figure for the pre-pause scenes ----
# Screen units (y down): A(0,0) B(a,0) D(0,h) C(c,h) P(0,xp) with xp(h-xp) = a*c (right angle at P kept exact),
# xp != h/2.  Every ruler (AB=4, DC=9, AD=12, AB+DC=13, trapezoid area=78) must put BPC NEAREST a wrong choice.
def nearest(v):
    return min(CHOICES, key=lambda ch: abs(ch - v))


def check_fig(a, c, h, xp):
    assert xp*(h - xp) == a*c and xp != F(h, 2)
    Ar = tri_area((a, 0), (0, xp), (c, h))
    T = F(a + c, 2)*h
    est = {
        'AB': Ar*(F(4, a))**2, 'DC': Ar*(F(9, c))**2, 'AD': Ar*(F(12, h))**2,
        'AB+DC': Ar*(F(13, a + c))**2, 'area': 78*Ar/T,
        'AB*AD': Ar*F(4, a)*F(12, h), 'DC*AD': Ar*F(9, c)*F(12, h),
    }
    return {k: (float(v), nearest(float(v))) for k, v in est.items()}, float(Ar/T)


FIG = (144, 324, 450, 162)   # a, c, h, xp  (screen px, = 96:216:300:108 x 1.5)
res, ratio = check_fig(*FIG)
for k, (v, n) in res.items():
    assert n != 39, (k, v)
# corners look clearly bigger than the middle on screen (hook guess not given away by the picture)
a, c, h, xp = FIG
assert F(1, 2)*a*xp + F(1, 2)*(h - xp)*c > tri_area((a, 0), (0, xp), (c, h))
# P visibly off the midpoint (0.36 of the way down, true spot is 0.5)
assert F(xp, h) == F(9, 25)
# no accidental right angle at B or C, and BC not parallel/perp to anything visible
assert (c - a)*(-a) + h*(xp - 0) != 0

# variant off-scale VF1: A(0,0) B(80,0) D(0,360) C(325,360) P(0,100): exact right angle, not measured as 20
assert 100*260 == 80*325
vr = tri_area((80, 0), (0, 100), (325, 360))
vT = F(80 + 325, 2)*360
for est in (vr*(F(2, 80))**2, vr*(F(8, 325))**2, vr*(F(8, 360))**2, 40*vr/vT):
    assert abs(float(est) - 20) > 1.5, float(est)
# midline reason: M halfway down (y = 6, like P) and halfway across between 4 and 9
assert M[1] == F(12, 2) and M[0] == F(4 + 9, 2)

if __name__ == '__main__':
    print('answer', bpc, 'choice', 'ABCDE'[CORRECT_INDEX], '| variant', vbpc)
    print('off-scale fig', FIG, 'BPC/trapezoid', round(ratio, 3))
    for k, (v, n) in res.items():
        print(f'  ruler {k:6s} -> {v:6.2f} nearest {n}')
    print('all checks passed')
