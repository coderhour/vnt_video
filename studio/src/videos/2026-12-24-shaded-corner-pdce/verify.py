"""verify.py for amc_practice_amc8_geometry_template:c1-319 (shaded corner PDCE).
Triangle ABC, D on BC, E on AC, AD and BE meet at P. [ABP]=12, [BPD]=6, [APE]=8. Find [PDCE]."""
from fractions import Fraction as Fr

CHOICES, CORRECT_INDEX = [14, 16, 18, 19, 20], 3


def area(p, q, r):
    return abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / 2


def lerp(p, q, t):
    return (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)


def meet(a, b, c, d):
    k = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0])
    return lerp(a, b, ((a[0] - c[0]) * (c[1] - d[1]) - (a[1] - c[1]) * (c[0] - d[0])) / k)


def pieces(A, B, C, d, e):
    """d = BD/BC, e = AE/AC"""
    D, E = lerp(B, C, d), lerp(A, C, e)
    P = meet(A, D, B, E)
    return dict(D=D, E=E, P=P, ABP=area(A, B, P), BPD=area(B, P, D), APE=area(A, P, E), x=area(P, D, C), y=area(P, E, C),
                ABD=area(A, B, D), ABE=area(A, B, E), APC=area(A, P, C), BPC=area(B, P, C), ADC=area(A, D, C),
                BEC=area(B, E, C), ABC=area(A, B, C))


T = (Fr(0), Fr(0)), (Fr(1), Fr(0)), (Fr(0), Fr(1))   # area ratios don't depend on the triangle's shape
FR = sorted({Fr(a, b) for b in range(2, 25) for a in range(1, b)})


def search(abp, bpd, ape):
    """every (d, e) on the grid whose three areas are in the given ratio, rescaled to the given areas"""
    out = []
    for d in FR:
        for e in FR:
            p = pieces(*T, d, e)
            k = p['ABP'] / abp
            if p['BPD'] == bpd * k and p['APE'] == ape * k:
                out.append({n: v / k for n, v in p.items() if n not in 'DEP'} | {'d': d, 'e': e})
    return out


r = search(12, 6, 8)
assert len(r) == 1
r = r[0]
x, y = r['x'], r['y']
S = x + y
assert S == CHOICES[CORRECT_INDEX] == 19 and (x, y) == (9, 10)
# algebra has one solution: 2x = y + 8, 3y = 2(x + 6)
assert [(a, b) for a in range(200) for b in range(200) if 2 * a == b + 8 and 3 * b == 2 * (a + 6)] == [(9, 10)]

# Solution 1 as spoken
assert Fr(6, 12) == Fr(1, 2) == x / r['APC'] and r['APC'] == y + 8          # DP : PA
assert Fr(8, 12) == Fr(2, 3) == y / r['BPC'] and r['BPC'] == x + 6          # EP : PB
assert 2 * x == y + 8 and 3 * y == 2 * (x + 6) == 2 * x + 12
assert 3 * y == y + 8 + 12 and 2 * y == 20 and 2 * x == 10 + 8 and 9 + 10 == 19
# the same ratios as real lengths on the lines (bases), for the found d and e
_D, _E = lerp(T[1], T[2], r['d']), lerp(T[0], T[2], r['e'])
_P = meet(T[0], _D, T[1], _E)
assert all(2 * (_P[i] - _D[i]) == T[0][i] - _P[i] and 3 * (_P[i] - _E[i]) == 2 * (T[1][i] - _P[i]) for i in (0, 1))
# Solution 2
assert r['ADC'] == x + y + 8 == S + 8 and x == (S + 8) / 3
assert r['BEC'] == S + 6 and y == 2 * (S + 6) / 5
assert [s for s in range(500) if Fr(s + 8, 3) + Fr(2 * (s + 6), 5) == s] == [19]
assert 15 // 3 == 5 and 5 * 8 == 40 and 2 * 3 == 6 and 6 * 6 == 36 and 40 + 36 == 76 and 15 - 5 - 6 == 4 and 76 == 4 * 19
# Traps
assert 6 + 8 == 14                                   # BPD + APE
assert 12 == 2 * 6 and 2 * 8 == 16 and r['APC'] == 2 * x != 2 * 8    # doubling compares APC with x
assert r['ABD'] == 12 + 6 == 18 and r['ABE'] == 12 + 8 == 20         # neither overlaps PDCE
assert x == Fr(10 + 8, 2) and y == Fr(2, 3) * (9 + 6)
# no wrong choice satisfies both ratios
assert all(Fr(s + 8, 3) + Fr(2 * (s + 6), 5) != s for s in (14, 16, 18, 20))

# Variant: 15, 5, 9
v = search(15, 5, 9)
assert len(v) == 1
vx, vy = v[0]['x'], v[0]['y']
assert (vx, vy, vx + vy) == (5, 6, 11)
assert Fr(5, 15) == Fr(1, 3) and Fr(9, 15) == Fr(3, 5)
assert 3 * vx == vy + 9 and 5 * vy == 3 * (vx + 5) == 3 * vx + 15 and 5 * vy == vy + 9 + 15 == vy + 24
assert 4 * vy == 24 and 3 * vx == 6 + 9 == 15

# Drawn figure is off-scale: no labelled area (or their sum) used as a ruler lands nearest 19 (or nearest 11 in the variant)
fig = pieces((300., 0.), (0., 520.), (820., 520.), .45, .55)
sh = fig['x'] + fig['y']
for lab, ans, cand in (((12, 6, 8), 19, CHOICES), ((15, 5, 9), 11, None)):
    known = [fig['ABP'], fig['BPD'], fig['APE']]
    est = [sh / k * l for k, l in zip(known, lab)] + [sh / sum(known) * sum(lab)]
    print('measured shaded:', [round(q, 1) for q in est])
    assert all((min(cand, key=lambda c: abs(c - q)) if cand else round(q)) != ans for q in est)
print({n: tuple(round(q, 1) for q in fig[n]) for n in 'DEP'})
print('all checks pass: 19 (index 3), variant 11')
