"""Checks every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json, math, re
from pathlib import Path

HERE = Path(__file__).resolve().parent
SLUG = HERE.name
r3 = math.sqrt(3)
eq = lambda a, b: math.isclose(a, b, abs_tol=1e-9)
dist = math.dist


def area(p, q, r):
    return abs((q[0]-p[0])*(r[1]-p[1]) - (r[0]-p[0])*(q[1]-p[1])) / 2


def solve(s, ratio):
    """Blind: scan E up BC, F from the right angle at E, keep F on CD and AE/EF = ratio."""
    A, hits = (0, 0), []
    def g(e):  # E=(s,e); EF is perpendicular to AE and ends on y=s
        F = (s - e*(s-e)/s, s)
        return dist(A, (s, e)) / dist((s, e), F) - ratio, F
    n = 20000
    for i in range(n - 1):
        lo, hi = s*i/n, s*(i+1)/n
        if (g(lo)[0] < 0) != (g(hi)[0] < 0):
            for _ in range(80):
                m = (lo+hi)/2
                if (g(lo)[0] < 0) != (g(m)[0] < 0): hi = m
                else: lo = m
            hits.append((lo, g(lo)[1]))
    assert len(hits) == 1, hits
    e, F = hits[0]
    assert 0 < e < s and 0 < F[0] < s
    E = (s, e)
    assert eq((A[0]-E[0])*(F[0]-E[0]) + (A[1]-E[1])*(F[1]-E[1]), 0)
    return e, F, area(A, E, F)


# main question
e, F, ar = solve(6, r3)          # angle EAF = 30 <=> AE/EF = root 3
E = (6, e)
assert eq(math.degrees(math.atan2(6, F[0]) - math.atan2(e, 6)), 30)
BE, EC, CF, DF = 6-2*r3, 2*r3, 2*r3-2, 8-2*r3
assert eq(e, BE) and eq(6-e, EC) and eq(6-F[0], CF) and eq(F[0], DF)
ans = 14*r3 - 12
assert eq(ar, ans)
choices = {'A': 6*r3, 'B': 14*r3-12, 'C': 8*r3, 'D': 18, 'E': 28*r3-24}
assert [k for k, v in choices.items() if eq(v, ar)] == ['B']

# solution 1
assert eq(6/r3, 6*r3/3) and eq(6*r3/3, 2*r3) and eq(BE/r3, CF)
c1, c2, c3 = 18-6*r3, 6-2*r3, 24-6*r3
assert eq(6*BE/2, c1) and eq(EC*CF/2, c2) and eq(r3*CF, c2) and eq(6*DF/2, c3)
assert eq(c1+c2+c3, 48-14*r3) and eq(36-(c1+c2+c3), ans)
# solution 2
AE2 = 84-24*r3
assert eq(BE**2, 36-24*r3+12) and eq(36+BE**2, AE2) and eq(dist((0, 0), E)**2, AE2)
assert eq(84/(2*r3), 42/r3) and eq(42/r3, 14*r3) and eq(24*r3/(2*r3), 12) and eq(AE2/(2*r3), ans)
# traps
assert eq(36/(2*r3), choices['A']) and math.sqrt(AE2) > 6
assert eq((36+(2*r3)**2)/(2*r3), choices['C'])
assert c1+c2+c3 > 18 and eq(AE2/r3, choices['E'])

# variant: side 8, AE = 2 EF
e2, F2, ar2 = solve(8, 2)
assert eq(e2, 4) and eq(F2[0], 6) and eq(ar2, 20) and eq(dist((0, 0), (8, 4))**2, 80)

# rounded decimals and pixels in the brief
for v, s in ((ans, '12.25'), (BE, '2.54'), (EC, '3.46'), (CF, '1.46'), (DF, '4.54'), (c1+c2+c3, '23.75'), (math.sqrt(AE2), '6.51')):
    assert f'{v:.2f}' == s, (v, s)
px = lambda x, y, k: (180+k*x, 780-k*y)
assert dist(px(*E, 100), (780, 526.4)) < .1 and dist(px(*F, 100), (633.6, 180)) < .1
assert px(8, 4, 75) == (780, 480) and px(6, 8, 75) == (630, 180)

# script and packaging limits
nar = json.loads((HERE/'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 60, len(lines)
for l in lines:
    assert len(re.sub(r'<[^>]+> ?', '', l)) <= 100, (len(l), l)
    assert not re.search(r'\d|obviously|clearly|simply', l), l
meta = json.loads((HERE.parents[3]/'videos'/SLUG/'meta.json').read_text())
assert len(meta['title']) <= 60 and '0:00 The question' in meta['description'] and 'CHAPTERS' not in meta['description']
print('ok', len(lines), 'lines; title', len(meta['title']))
