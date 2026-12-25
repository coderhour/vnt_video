"""amc_practice_amc8_geometry_template:c1-314: D on AB (AD:DB = 1:2), E on BC (BE:EC = 1:2), CD and AE meet at P, [ABC] = 21.
[APC] = 6 (choice A). Exact fractions, on several triangles; plus every spoken number and the drawing coordinates."""
from fractions import Fraction as F

def area(*p):
    return abs(sum(F(a[0]) * b[1] - F(b[0]) * a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2

def at(p, q, t):
    return tuple(F(p[i]) + F(t) * (F(q[i]) - p[i]) for i in (0, 1))

def cross(p, q, r, s):
    d = (p[0] - q[0]) * (r[1] - s[1]) - (p[1] - q[1]) * (r[0] - s[0])
    t = ((p[0] - r[0]) * (r[1] - s[1]) - (p[1] - r[1]) * (r[0] - s[0])) / d
    return at(p, q, t)

def fig(A, B, C, tD, tE):
    """tD = AD/AB, tE = BE/BC"""
    A, B, C = [tuple(map(F, p)) for p in (A, B, C)]
    D, E = at(A, B, tD), at(B, C, tE)
    P = cross(C, D, A, E)
    Q = at(E, B, tD)                      # F: the foot of the line through D parallel to AE
    assert (Q[0] - D[0]) * (E[1] - A[1]) == (Q[1] - D[1]) * (E[0] - A[0])
    return dict(A=A, B=B, C=C, D=D, E=E, P=P, F=Q)

def ar(g, name, total):
    return area(*[g[c] for c in name]) * F(total) / area(g['A'], g['B'], g['C'])

def ratio(g, a, b, c):
    """ab : bc for collinear points"""
    i = 0 if g[a][0] != g[c][0] else 1
    return (g[b][i] - g[a][i]) / (g[c][i] - g[b][i])

STAGE = ((426, 194), (260, 776), (1008, 776))
shapes = [STAGE, ((0, 0), (10, 0), (3, 7)), ((1, 5), (-4, -2), (9, 1))]
choices, correct_index = [6, 7, 8, 12, 14], 0
for s in shapes:
    g = fig(*s, F(1, 3), F(1, 3)); a = lambda n: ar(g, n, 21)
    assert a('APC') == 6 == choices[correct_index]
    # solution 1
    assert (a('ADC'), a('DBC'), a('ABE')) == (7, 14, 7) and F(21, 3) == 7
    x, y = a('APD'), a('BPE')
    assert (x, y) == (1, 4) and a('DPB') == 2 * x == 2 and a('EPC') == 2 * y == 8
    assert 3 * x + y == 7 and 2 * x + 3 * y == 14
    assert 9 * x + 3 * y == 21 and (9 - 2) * x == 21 - 14 == 7 and 7 - 1 == 6
    assert 1 + 2 + 4 + 8 + 6 == 21
    # solution 2: EF = 1 step, FB = 2, BE = 3, EC = 6
    assert ratio(g, 'E', 'F', 'B') == F(1, 2) and ratio(g, 'C', 'E', 'F') == 6 and ratio(g, 'C', 'P', 'D') == 6
    assert F(6, 7) * a('ADC') == 6
    # traps
    assert a('ADC') == choices[1] and a('EPC') == choices[2] and a('BPC') == 4 + 8 == choices[3] and a('AEC') == choices[4]
    # variant: area 90, BE:EC = 1:3
    v = fig(*s, F(1, 3), F(1, 4)); b = lambda n: ar(v, n, 90)
    assert ratio(v, 'E', 'F', 'B') == F(1, 2) and ratio(v, 'B', 'E', 'C') == F(1, 3)
    assert ratio(v, 'C', 'E', 'F') == 9 == ratio(v, 'C', 'P', 'D')
    assert b('ADC') == 30 and F(9, 10) * 30 == 27 == b('APC')
    # off-scale figure for everything before a pause's end
    o = fig(*s, F(44, 100), F(40, 100)); drawn = ar(o, 'APC', 21)
    assert min(choices, key=lambda c: abs(c - drawn)) == 7 and abs(drawn - 6) > 1, float(drawn)
    assert abs(ar(o, 'APC', 90) - 27) > 3
r = lambda g: {k: tuple(round(float(c), 1) for c in p) for k, p in g.items()}
print('off-scale', r(fig(*STAGE, F(44, 100), F(40, 100))))
print('true     ', r(fig(*STAGE, F(1, 3), F(1, 3))))
print('variant  ', r(fig(*STAGE, F(1, 3), F(1, 4))))
print('OK: 6 (A), variant 27')
