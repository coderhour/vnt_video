"""Verify c1-612: AB = 12, AC = 18, D on BC with BD = 5, DC = 10; DE || AB, DF || AC; perimeter of AFDE. Coordinates."""
import json, random
from fractions import Fraction as F

BANK = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json'


def area(*p):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / F(2)


def cross(A, C, B, D):
    """Where line AC meets line BD, and the fraction of the way from A to C."""
    d = (A[0] - C[0]) * (B[1] - D[1]) - (A[1] - C[1]) * (B[0] - D[0])
    t = F((A[0] - B[0]) * (B[1] - D[1]) - (A[1] - B[1]) * (B[0] - D[0])) / d
    return (A[0] + t * (C[0] - A[0]), A[1] + t * (C[1] - A[1])), t


near = lambda v, ch: min(ch, key=lambda c: abs(c - v))
from math import sqrt, isclose, dist

CH, IDX = [14, 24, 28, 30, 32], 2

try:                                        # the bank still says what we solved
    d = json.load(open(BANK)); qs = d['questions'] if isinstance(d, dict) else d
    q = next(x for x in qs if x['id'] == 'c1-612')
    assert q['correct_index'] == IDX, q['correct_index']
except FileNotFoundError:
    pass


def tri(ab, ac, bc):
    x = (ab * ab + bc * bc - ac * ac) / (2 * bc)
    return (x, sqrt(ab * ab - x * x)), (0.0, 0.0), (float(bc), 0.0)


def solve(ab, ac, bd, bc):
    A, B, C = tri(ab, ac, bc)
    D = (float(bd), 0.0)
    E = cross(*[tuple(map(F, p)) for p in (A, C, D, (D[0] + A[0], A[1]))])[0]              # line through D parallel to AB, meets AC
    G = cross(*[tuple(map(F, p)) for p in (A, B, D, (D[0] + A[0] - C[0], A[1]))])[0]       # line through D parallel to AC, meets AB
    s = [float(dist(p, q)) for p, q in ((A, G), (G, D), (D, E), (E, A))]
    assert isclose(s[0], s[2]) and isclose(s[1], s[3])
    return s[2], s[1], sum(s)


DE, DF, P = solve(12, 18, 5, 15)
assert isclose(DE, 8) and isclose(DF, 6) and isclose(P, 28) and CH[IDX] == 28 and F(10, 15) * 12 == 8 and F(5, 15) * 18 == 6
# solution 2: slide D; steady climb from 24 to 36
for k in range(1, 60):
    e, f, p = solve(12, 18, k / 4, 15)
    assert isclose(p, 24 + 12 * (k / 4) / 15) and isclose(e, 12 - 12 * (k / 4) / 15) and isclose(f, 18 * (k / 4) / 15)
assert 2 * 12 == 24 and 2 * 18 == 36 and F(5, 15) * 12 == 4 and 24 + 4 == 28
# traps
assert 8 + 6 == CH[0] and 4 * 6 == CH[1]
m = solve(12, 18, 7.5, 15); assert isclose(m[0], 6) and isclose(m[1], 9) and isclose(m[2], CH[3])
assert (F(1, 3) * 12, F(2, 3) * 18) == (4, 12) and 2 * (4 + 12) == CH[4]
# variant
e, f, p = solve(15, 20, 4, 10)
assert isclose(e, 9) and isclose(f, 8) and isclose(p, 34)

# figures in the brief (px): true 50 px a unit; before the pause D sits at 0.43 of BC
def fig(A, B, C, D):
    p = (D[0] - B[0]) / (C[0] - B[0])
    E = (A[0] + p * (C[0] - A[0]), A[1] + p * (C[1] - A[1])); G = (B[0] + p * (A[0] - B[0]), B[1] + p * (A[1] - B[1]))
    return tuple(round(v, 1) for v in E), tuple(round(v, 1) for v in G), 2 * (dist(D, E) + dist(D, G))
A, B, C = (235, 164.7), (160, 760), (910, 760)
assert isclose(dist(A, B), 600, abs_tol=.1) and isclose(dist(A, C), 900, abs_tol=.1)
E, G, per = fig(A, B, C, (410, 760)); assert isclose(per / 50, 28, abs_tol=.01); print('true E, F', E, G)
E, G, per = fig(A, B, C, (482.5, 760)); print('off-scale E, F', E, G)
R = [per / (dist(A, B) / 12), per / (dist(A, C) / 18), per / (322.5 / 5), per / (427.5 / 10)]
assert all(near(r, CH) != 28 for r in R), R
A, B, C = (160, 179.1), (310, 760), (710, 760)                    # variant, 40 px a unit
assert isclose(dist(A, B), 600, abs_tol=.2) and isclose(dist(A, C), 800, abs_tol=.2)
E, G, per = fig(A, B, C, (470, 760)); assert isclose(per / 40, 34, abs_tol=.02); print('variant true E, F', E, G)
E, G, per = fig(A, B, C, (550, 760)); print('variant off-scale E, F', E, G)
R = [per / 40, per / (240 / 4), per / (160 / 6)]
assert all(abs(r - 34) > 1.5 for r in R), R
# the scenes' own figure code: DE || AB, DF || AC at every slide position; true figures match every labelled length
import os, re
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'Composition.tsx')).read()
pt = lambda name: [tuple(map(float, m)) for m in re.findall(r'\[([\d.]+), ([\d.]+)\]', re.search(r'const %s: G = \{(.*?)\}' % name, src)[1])]
val = lambda name: float(eval(re.search(r'const %s = ([^;]+);' % name, src)[1]))
assert 'D: lerp(g.B, g.C, p), E: lerp(g.A, g.C, p), F: lerp(g.B, g.A, p)' in src
lp = lambda P, Q, t: (P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1]))
par = lambda P, Q, R, S: abs((Q[0] - P[0]) * (S[1] - R[1]) - (Q[1] - P[1]) * (S[0] - R[0])) < 1e-6 * dist(R, S) ** 2
for name, px, true, (ab, ac, bd, dc, de, df) in (('GM', 50, 'TRUE', (12, 18, 5, 10, 8, 6)), ('GV', 40, 'VTRUE', (15, 20, 4, 6, 9, 8))):
    A, B, C = pt(name)
    for t in [k / 100 for k in range(1, 100)]:
        D, E, G = lp(B, C, t), lp(A, C, t), lp(B, A, t)
        assert par(D, E, A, B) and par(D, G, A, C)
    t = val(true); D, E, G = lp(B, C, t), lp(A, C, t), lp(B, A, t)
    for P, Q, n in ((A, B, ab), (A, C, ac), (B, D, bd), (D, C, dc), (D, E, de), (A, G, de), (D, G, df), (A, E, df)):
        assert isclose(dist(P, Q) / px, n, abs_tol=.01), (name, n, dist(P, Q) / px)
A, B, C = pt('GM'); D, E, G = lp(B, C, .5), lp(A, C, .5), lp(B, A, .5)      # the 30 trap: D in the middle
assert isclose(dist(D, E) / 50, 6, abs_tol=.01) and isclose(dist(D, G) / 50, 9, abs_tol=.01)
print('ok: 28 (C), variant 34')
