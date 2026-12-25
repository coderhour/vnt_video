"""verify.py for amc_practice_amc10_geometry_template:c1-250 (three cevians, four of six areas known).
[BPD]=14, [DPC]=10, [CPE]=12, [FPB]=21, find [ABC]. Variant: 15, 5, 4, 20."""
import json
from fractions import Fraction as Fr
from math import atan2, degrees
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES, CORRECT_INDEX = [96, 100, 108, 112, 120], 4


def area(p, q, r):
    return abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / 2


def lerp(p, q, t):
    return (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)


def meet(a, b, c, d):
    k = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0])
    return lerp(a, b, ((a[0] - c[0]) * (c[1] - d[1]) - (a[1] - c[1]) * (c[0] - d[0])) / k)


def figure(A, B, C, d, e):
    """d = BD/BC, e = CE/CA; F is where CP meets AB."""
    D, E = lerp(B, C, d), lerp(C, A, e)
    P = meet(A, D, B, E)
    return dict(A=A, B=B, C=C, D=D, E=E, P=P, F=meet(C, P, A, B))


def tri(f, name):
    return area(*(f[c] for c in name))


T = (Fr(0), Fr(1)), (Fr(0), Fr(0)), (Fr(1), Fr(0))  # area ratios do not depend on the triangle's shape
FR = sorted({Fr(a, b) for b in range(2, 31) for a in range(1, b)})


def search(bpd, dpc, cpe, fpb):
    """Every (d, e) on the grid giving the four areas, as (d, e, total area)."""
    out = []
    for d in FR:
        for e in FR:
            f = figure(*T, d, e)
            k = tri(f, 'BPD') / bpd
            if (tri(f, 'DPC'), tri(f, 'CPE'), tri(f, 'FPB')) == (dpc * k, cpe * k, fpb * k):
                out.append((d, e, tri(f, 'ABC') / k))
    return out


assert search(14, 10, 12, 21) == [(Fr(7, 12), Fr(3, 10), 120)]
assert CHOICES[CORRECT_INDEX] == 120
assert search(15, 5, 4, 20) == [(Fr(3, 4), Fr(2, 5), 60)]

# main figure and variant figure in screen pixels (y down), exact
MAIN = figure((Fr(340), Fr(260)), (Fr(80), Fr(770)), (Fr(920), Fr(770)), Fr(7, 12), Fr(3, 10))
VAR = figure((Fr(200), Fr(230)), (Fr(80), Fr(770)), (Fr(920), Fr(770)), Fr(3, 4), Fr(2, 5))


def scaled(f, total):
    k = total / tri(f, 'ABC')
    return lambda n: tri(f, n) * k


a = scaled(MAIN, 120)
assert [a(n) for n in ('BPD', 'DPC', 'CPE', 'FPB', 'APF', 'APE')] == [14, 10, 12, 21, 35, 28]
x, y = a('APF'), a('APE')
# solution 1
assert 14 + 10 + 12 + 21 == 57 and 57 + 35 + 28 == 120
assert a('CPB') == 24 == 2 * 12 and a('APB') == 2 * y == x + 21 == 56 and a('APC') == y + 12 == 40
assert 2 * y / 14 == y / 7 == (y + 12) / 10
assert [n for n in range(1, 500) if 10 * n == 7 * (n + 12)] == [28] and 7 * 12 == 84 and 3 * 28 == 84
assert Fr(21, 24) == Fr(35, 40) == Fr(7, 8)
# solution 2
assert a('CPE') / a('CBE') == a('APE') / a('ABE') == a('APC') / 120 == Fr(1, 3)
assert a('BPF') / a('BCF') == a('APF') / a('ACF') == a('APB') / 120 == Fr(21, 45) == Fr(7, 15)
assert 1 - Fr(5, 15) - Fr(7, 15) == Fr(3, 15) == Fr(1, 5) == Fr(24, 120)
# traps
assert 120 - 12 == 108 and 120 - 14 - 10 == 96
assert a('ADC') == 50 and 2 * 50 == 100 and 2 * a('APB') == 112 and Fr(7, 15) < Fr(1, 2)
# variant
v = scaled(VAR, 60)
assert [v(n) for n in ('BPD', 'DPC', 'CPE', 'FPB', 'APF', 'APE')] == [15, 5, 4, 20, 10, 6]
assert v('APB') == 30 == 5 * 6 and v('APC') == 10 and v('BPC') == 20 == 5 * 4 and 5 * 6 == 3 * 6 + 12
assert Fr(30, 15) == Fr(6, 3) == Fr(6 + 4, 5)

# base lengths behind every "compare like their bases" line: ratios along each segment
for f, ep, ap, fp in ((MAIN, Fr(1, 2), Fr(4), Fr(7, 8)), (VAR, Fr(1, 5), Fr(2), Fr(1))):
    P = f['P']
    r = lambda p, q: (P[0] - f[p][0]) / (f[q][0] - P[0])
    assert r('E', 'B') == ep and r('A', 'D') == ap and r('F', 'C') == fp


def foot(p, q, r):
    d = (r[0] - q[0], r[1] - q[1])
    return lerp(q, r, ((p[0] - q[0]) * d[0] + (p[1] - q[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))


def xy(p):
    return tuple(round(float(c), 1) for c in p)


for name, f in (('main', MAIN), ('variant', VAR)):
    print(name, {k: xy(p) for k, p in f.items()})
    print('  centroids', {n: xy([sum(f[c][i] for c in n) / 3 for i in (0, 1)]) for n in ('BPD', 'DPC', 'CPE', 'FPB', 'APF', 'APE')})
    # nothing in the figure may look like a right angle
    s = {n: (f[n[1]][0] - f[n[0]][0], f[n[1]][1] - f[n[0]][1]) for n in ('AD', 'BE', 'CF', 'AB', 'AC', 'BC')}
    worst = {}
    for m in s:
        for n in s:
            if m < n:
                g = abs(degrees(atan2(s[m][1], s[m][0]) - atan2(s[n][1], s[n][0]))) % 180
                worst[m, n] = min(g, 180 - g)
    print('  nearest to 90:', max(worst.items(), key=lambda t: t[1]))
    assert max(worst.values()) < 81
print('feet: C on BE', xy(foot(MAIN['C'], MAIN['B'], MAIN['E'])), 'A on BE', xy(foot(MAIN['A'], MAIN['B'], MAIN['E'])),
      'B on AD', xy(foot(MAIN['B'], MAIN['A'], MAIN['D'])), 'C on AD', xy(foot(MAIN['C'], MAIN['A'], MAIN['D'])))

# script shape
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines)
print('OK', len(lines), 'lines')
