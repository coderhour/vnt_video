"""Checks for 2026-12-22-steepest-slope-to-circle (amc_practice_amc10_mixed_template:c4-130).
(x-3)^2 + (y-4)^2 = 4: largest y/x. Run: python3 verify.py"""
import math
import sympy as sp

k, x = sp.symbols('k x', real=True)
R21 = sp.sqrt(21)
choices = [(12 - 2*R21)/5, sp.Rational(4, 3), sp.Integer(2), sp.Integer(4), (12 + 2*R21)/5]
CORRECT = 4

# --- brute force: sample the circle densely -------------------------------------------
def max_ratio(cx, cy, r, n=2_000_000):
    best = -1e9; arg = None; lo = 1e9
    for i in range(n):
        t = 2*math.pi*i/n
        px, py = cx + r*math.cos(t), cy + r*math.sin(t)
        v = py/px
        if v > best: best, arg = v, (px, py)
        lo = min(lo, v)
    return best, lo, arg

best, lo, T_num = max_ratio(3, 4, 2)
assert abs(best - float(choices[4])) < 1e-9, best
assert abs(lo - float(choices[0])) < 1e-9, lo           # choice A = the SMALLEST value
assert max(range(5), key=lambda i: float(choices[i])) == CORRECT
print("max y/x =", best, " min y/x =", lo, " tangent point ~", T_num)
assert all(abs(float(c) - best) > 0.2 for c in choices[:4])

# --- x > 0 on the whole circle (y/x always defined): x runs 1..5 -----------------------
assert 3 - 2 > 0

# --- Solution 1: substitute y = kx, discriminant >= 0 ----------------------------------
quad = sp.expand((x - 3)**2 + (k*x - 4)**2 - 4)
assert sp.expand(quad - ((1 + k**2)*x**2 - (6 + 8*k)*x + 21)) == 0
assert sp.expand((x-3)**2 - (x**2 - 6*x + 9)) == 0
assert sp.expand((k*x-4)**2 - (k**2*x**2 - 8*k*x + 16)) == 0
assert 9 + 16 - 4 == 21 and 4*21 == 84
disc = sp.expand((6 + 8*k)**2 - 4*(1 + k**2)*21)
assert sp.expand((6+8*k)**2 - (64*k**2 + 96*k + 36)) == 0
assert sp.expand(disc - (-20*k**2 + 96*k - 48)) == 0
assert sp.expand(disc/(-4) - (5*k**2 - 24*k + 12)) == 0
assert 24**2 - 4*5*12 == 336 == 16*21
roots = sp.solve(5*k**2 - 24*k + 12, k)
assert set(sp.simplify(r) for r in roots) == {sp.simplify(choices[0]), sp.simplify(choices[4])}
assert sp.simplify((24 + 4*R21)/10 - choices[4]) == 0
# discriminant >= 0 exactly between the roots
for kk in [0.5, 0.6, 2, 4, 4.2, 4.3]:
    d = float(disc.subs(k, kk))
    assert (d >= 0) == (float(choices[0]) <= kk <= float(choices[4])), kk
print("answer ~", float(choices[4]))
assert 4.23 < float(choices[4]) < 4.24
assert 0.56 < float(choices[0]) < 0.57

# --- Solution 2: distance from (3,4) to kx - y = 0 equals 2 ---------------------------
dist = sp.Abs(3*k - 4)/sp.sqrt(k**2 + 1)
for r in roots:
    assert sp.simplify(dist.subs(k, r) - 2) == 0
assert sp.expand((3*k - 4)**2 - (9*k**2 - 24*k + 16)) == 0
assert sp.expand((9*k**2 - 24*k + 16) - (4*k**2 + 4) - (5*k**2 - 24*k + 12)) == 0

# tangent point T (foot of perpendicular from C onto y = m x), for the figure
m = float(choices[4])
t = (3 + 4*m)/(1 + m*m)
T = (t, m*t)
assert abs((T[0]-3)**2 + (T[1]-4)**2 - 4) < 1e-9
print("tangent point T =", T, " (vs leftmost (1,4))")
assert abs(T[0] - T_num[0]) < 1e-3 and abs(T[1] - T_num[1]) < 1e-3
mlo = float(choices[0]); tl = (3 + 4*mlo)/(1 + mlo*mlo)
print("shallow tangent point =", (tl, mlo*tl))
# OC = 5, tangent length sqrt(21)
assert abs(math.hypot(*T) - math.sqrt(21)) < 1e-9

# --- traps -----------------------------------------------------------------------------
assert sp.Rational(4, 3) == sp.Rational(4, 3)            # center (3,4): 4/3 (not on circle)
assert (3-3)**2 + (6-4)**2 == 4 and sp.Rational(6, 3) == 2   # top (3,6): 2
assert (1-3)**2 + (4-4)**2 == 4 and sp.Rational(4, 1) == 4   # leftmost (1,4): 4
# a point that beats 4 (the surprise in the hook): x = 1.2
px = 1.2; py = 4 + math.sqrt(4 - (px-3)**2)
assert abs((px-3)**2 + (py-4)**2 - 4) < 1e-12 and py/px > 4
print("e.g. (1.2, %.3f) gives %.3f > 4" % (py, py/px))
# lines spun in the 'spin' scene: slope 2 cuts (2 points), 5 misses
for kk, n in [(2, 2), (5, 0)]:
    d = float(disc.subs(k, kk)); assert (d > 0 and n == 2) or (d < 0 and n == 0)

# --- variant: (x-4)^2 + (y-2)^2 = 4, largest y/x = 4/3 ----------------------------------
vb, vlo, vT = max_ratio(4, 2, 2)
assert abs(vb - 4/3) < 1e-9 and abs(vlo) < 1e-9
assert sp.expand((4*k - 2)**2 - 4*(k**2 + 1) - (12*k**2 - 16*k)) == 0
assert sp.expand((4*k-2)**2 - (16*k**2 - 16*k + 4)) == 0
assert set(sp.solve(12*k**2 - 16*k, k)) == {0, sp.Rational(4, 3)}
assert abs(vT[0] - 2.4) < 1e-3 and abs(vT[1] - 3.2) < 1e-3     # tangent point (2.4, 3.2)
assert (sp.Rational(12, 5)-4)**2 + (sp.Rational(16, 5)-2)**2 == 4
vd = sp.Abs(4*k - 2)/sp.sqrt(k**2+1)
assert sp.simplify(vd.subs(k, sp.Rational(4, 3)) - 2) == 0
print("variant max =", vb, "tangent point", vT)
# intro arc: points of the circle with y/x > 4 lie between (1,4) and (21/17, 84/17) on y = 4x
assert sp.solve(17*x**2 - 38*x + 21, x) == [1, sp.Rational(21, 17)]
assert sp.expand((x-3)**2 + (4*x-4)**2 - 4 - (17*x**2 - 38*x + 21)) == 0
print("intro arc end (21/17, 84/17) ~", (21/17, 84/17))
# slope-2 line meets the circle at (1.4, 2.8) and (3, 6)
assert sp.solve(sp.expand((x-3)**2 + (2*x-4)**2 - 4), x) == [sp.Rational(7, 5), 3]
print("all checks passed")
