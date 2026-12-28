"""Checks for 2026-12-28-perimeter-of-altitude-feet (amc_practice_amc10_geometry_template:c2-040).

Triangle 13-14-15, D/E/F = feet of the altitudes from A/B/C. Perimeter of DEF = 1344/65 (choice C).
"""
import json, math, re
from fractions import Fraction as Fr
from pathlib import Path

HERE = Path(__file__).resolve().parent

def foot(P, Q, R):
    dx, dy = R[0]-Q[0], R[1]-Q[1]
    t = ((P[0]-Q[0])*dx + (P[1]-Q[1])*dy) / Fr(dx*dx + dy*dy)
    return (Q[0]+t*dx, Q[1]+t*dy)

def d2(P, Q): return (P[0]-Q[0])**2 + (P[1]-Q[1])**2

def dist(P, Q):
    """Exact distance; fails if it is not rational."""
    s = Fr(d2(P, Q)); r = Fr(math.isqrt(s.numerator), math.isqrt(s.denominator))
    assert r*r == s
    return r

def reflect(P, Q, R):
    f = foot(P, Q, R)
    return (2*f[0]-P[0], 2*f[1]-P[1])

def cross(O, P, Q): return (P[0]-O[0])*(Q[1]-O[1]) - (P[1]-O[1])*(Q[0]-O[0])

def angle(P, O, Q):
    return math.degrees(math.atan2(abs(cross(O, P, Q)), (P[0]-O[0])*(Q[0]-O[0]) + (P[1]-O[1])*(Q[1]-O[1])))

near = lambda x, y: abs(x-y) < 1e-9

# ---------- main question ----------
B, C, A = (Fr(0), Fr(0)), (Fr(14), Fr(0)), (Fr(5), Fr(12))
assert (dist(A, B), dist(B, C), dist(C, A)) == (13, 14, 15)
D, E, F = foot(A, B, C), foot(B, C, A), foot(C, A, B)
assert D == (5, 0) and E == (Fr(224, 25), Fr(168, 25)) and F == (Fr(350, 169), Fr(840, 169))
EF, FD, DE = dist(E, F), dist(F, D), dist(D, E)
per = EF + FD + DE
choices = [Fr(n, 65) for n in (336, 672, 1344, 2688, 5376)]
assert per == Fr(1344, 65) and choices.index(per) == 2
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c2-040': return o
            o = list(o.values())
        if isinstance(o, list):
            for x in o:
                r = find(x)
                if r: return r
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 2
    assert [Fr(*map(int, re.search(r'\{(\d+)\}\{(\d+)\}', c).groups())) for c in q['choices']] == choices

# ---------- solution 1 ----------
BD, DC, EC, AE = dist(B, D), dist(D, C), dist(E, C), dist(A, E)
assert BD**2 - DC**2 == 13**2 - 15**2 == -56 and DC - BD == Fr(56, 14) == 4 and (BD, DC) == (5, 9)
kB, kC = BD/13, DC/15
assert kB == dist(B, F)/14 == Fr(5, 13) and kC == EC/14 == Fr(3, 5)
assert EC == 14*kC == Fr(42, 5) and AE == 15 - EC == Fr(33, 5)
kA = AE/13
assert kA == dist(A, F)/15 == Fr(33, 65)
assert EF == 14*kA == Fr(462, 65)
assert FD == 15*kB == Fr(75, 13) == Fr(375, 65)
assert DE == 13*kC == Fr(39, 5) == Fr(507, 65)
assert 462 + 375 + 507 == 1344

# ---------- solution 2: unfold ----------
P, Q = reflect(D, A, B), reflect(D, A, C)
assert dist(F, P) == FD and dist(E, Q) == DE
angA, angB, angC = angle(B, A, C), angle(A, B, C), angle(A, C, B)
assert near(angle(A, F, E), angC) and near(angle(B, F, D), angC) and near(angle(B, F, P), angC)
assert near(angle(A, E, F), angB) and near(angle(C, E, D), angB) and near(angle(C, E, Q), angB)
assert cross(P, Q, F) == 0 == cross(P, Q, E) and P[0] < F[0] < E[0] < Q[0]      # straight, in order P F E Q
assert dist(P, Q) == per
assert dist(A, D) == dist(A, P) == dist(A, Q) == 12 and near(angle(P, A, Q), 2*angA)
M = ((P[0]+Q[0])/2, (P[1]+Q[1])/2)
assert near(angle(P, A, M), angA) and near(angle(A, M, P), 90)                   # half triangle ~ ACF
CF = dist(C, F)
assert Fr(14*12, 2) == 84 and CF == Fr(2*84, 13) == Fr(168, 13)
assert CF/15 == Fr(168, 195) == Fr(56, 65)
assert dist(P, M) == 12*Fr(56, 65) == Fr(672, 65) and 2*dist(P, M) == per

# ---------- traps ----------
assert choices[1] == dist(P, M)                      # B: forgot to double
assert choices[0] == 6*Fr(56, 65)                    # A: half of 12, and no doubling
assert choices[3] == 2*per and choices[4] == 4*per   # D: one extra doubling, E: two
assert 13+14+15 == 42 and max(kA, kB, kC) == Fr(3, 5)
assert per < Fr(3, 5)*42 == Fr(126, 5) < 26 < choices[3] < 42 < choices[4]

# ---------- variant: AB = 13, BC = 21, CA = 20 ----------
Bv, Cv, Av = (Fr(0), Fr(0)), (Fr(21), Fr(0)), (Fr(5), Fr(12))
assert (dist(Av, Bv), dist(Bv, Cv), dist(Cv, Av)) == (13, 21, 20) and 13**2 + 20**2 > 21**2   # acute
Dv, Ev, Fv = foot(Av, Bv, Cv), foot(Bv, Cv, Av), foot(Cv, Av, Bv)
assert 13**2 - 20**2 == -231 and 231 == 21*11 and dist(Bv, Dv) == 5 and dist(Dv, Cv) == 16
vB, vC = Fr(5, 13), Fr(16, 20)
assert vC == Fr(4, 5) and dist(Ev, Cv) == 21*vC == Fr(84, 5) and dist(Av, Ev) == 20 - Fr(84, 5) == Fr(16, 5)
vA = Fr(16, 5)/13
assert vA == Fr(16, 65)
assert dist(Ev, Fv) == 21*vA == Fr(336, 65)
assert dist(Fv, Dv) == 20*vB == Fr(100, 13) == Fr(500, 65)
assert dist(Dv, Ev) == 13*vC == Fr(52, 5) == Fr(676, 65)
assert dist(Dv, Ev) + dist(Ev, Fv) + dist(Fv, Dv) == Fr(336+500+676, 65) == Fr(1512, 65)

# ---------- figure before the pause ----------
# It is to scale on purpose: in EVERY acute triangle some labelled side, used as a ruler, reads nearest choice C (between 15.5 and 31), so no redraw hides it.
_s = lambda d: math.sin(math.radians(d))
assert all(15.6 < max(28*_s(b)*_s(180-a-b), 30*_s(180-a-b)*_s(a), 26*_s(a)*_s(b)) < 31 for a in range(1, 90) for b in range(91-a, 90))

# ---------- script format ----------
scenes = json.loads((HERE / 'narration.json').read_text())['scenes']
lines = [re.sub(r'<[^>]+> ?', '', l) for s in scenes for l in s['lines']]
assert len(lines) <= 58
assert max(map(len, lines)) <= 99, max(lines, key=len)
f = lambda p: tuple(round(float(x), 3) for x in p)
print('main  ', {k: f(v) for k, v in dict(D=D, E=E, F=F, P=P, Q=Q, M=M).items()}, 'angles', [round(x, 1) for x in (angA, angB, angC)])
print('variant', {k: f(v) for k, v in dict(D=Dv, E=Ev, F=Fv).items()})
print(len(lines), 'lines, longest', sorted(map(len, lines))[-6:], '- all checks passed')
