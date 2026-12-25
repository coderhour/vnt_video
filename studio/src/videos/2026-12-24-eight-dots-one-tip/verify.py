"""Verify amc_practice_amc8_geometry_template:c1-108"""
QID = 'amc_practice_amc8_geometry_template:c1-108'
import itertools, json, math, os, re, subprocess, sys
from fractions import Fraction as F
R = '/home/brad/code/vnt_video/'
D = os.path.dirname(os.path.abspath(__file__))
q = json.loads(subprocess.check_output([sys.executable, R + '.claude/skills/math-explainer/scripts/pick_question.py', '--show', QID]))
N = json.load(open(D + '/narration.json'))
S = {s['id']: ' '.join(s['lines']).lower() for s in N['scenes']}
U = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
T = '_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n < 20: return U[n]
    if n < 100: return T[n // 10] + ('-' + U[n % 10] if n % 10 else '')
    if n < 1000: return U[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
    return w(n // 1000) + ' thousand' + (' ' + w(n % 1000) if n % 1000 else '')
def fr(a, b): return w(a) + ' over ' + w(b)
def lst(x, end=' and '): x = [w(i) for i in x]; return x[0] if len(x) == 1 else ', '.join(x[:-1]) + end + x[-1]
def has(scene, *parts):
    for p in parts: assert p.lower() in S[scene], (scene, p)
def frac(c): a = re.findall(r'\d+', c); return F(int(a[0]), int(a[1]) if len(a) > 1 else 1)
CH = [frac(c) for c in q['choices']]; ANS = CH[q['correct_index']]
assert CH == [30, 45, 60, 90, 135] and q['correct_index'] == 1

def ang(p, a, b):
    u, v = (a[0] - p[0], a[1] - p[1]), (b[0] - p[0], b[1] - p[1])
    return math.degrees(math.acos(max(-1, min(1, (u[0] * v[0] + u[1] * v[1]) / math.hypot(*u) / math.hypot(*v)))))
def ring(n): return {i + 1: (-math.sin(2 * math.pi * i / n), -math.cos(2 * math.pi * i / n)) for i in range(n)}  # counterclockwise on screen, y down
def wrap(i, n): return (i - 1) % n + 1
def ends(n, k): return wrap(1 + k, n), wrap(1 - k, n)
def tip(n, k): P = ring(n); a, b = ends(n, k); return ang(P[1], P[a], P[b])
def walk(n, k):
    o = [1]
    while (x := wrap(o[-1] + k, n)) != 1: o.append(x)
    return o
def turns(n, k):
    P, o = ring(n), walk(n, k); out = []
    for j in range(len(o)):
        a, p, b = P[o[j - 1]], P[o[j]], P[o[(j + 1) % len(o)]]
        d = math.degrees(math.atan2(b[1] - p[1], b[0] - p[0]) - math.atan2(p[1] - a[1], p[0] - a[0]))
        out.append((d + 180) % 360 - 180)
    return out
eq = lambda a, b: abs(a - b) < 1e-7

# Bank figure: its eight segments are exactly our eight star lines, and each tip in it measures 45
P8 = ring(8); near = lambda x, y: min(P8, key=lambda i: math.dist(((x - 110) / 100, (y - 110) / 100), P8[i]))
seg = [tuple(map(float, m)) for m in re.findall(r'<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"', q['figure'])]
E = {frozenset((near(a, b), near(c, d))) for a, b, c, d in seg}
assert len(seg) == 8 and E == {frozenset((i, wrap(i + 3, 8))) for i in P8}
# Solution 1
a, b = ends(8, 3); assert eq(tip(8, 3), ANS) and (a, b) == (4, 6)
has('sol1', f'point {w(a)}, three ahead', f'point {w(b)}, three back', 'from four to five to six is two gaps', 'one fourth of three hundred sixty is ninety')
assert F(b - a, 8) == F(1, 4) and 360 * F(1, 4) == 90 and 90 / 2 == ANS and 180 / 2 == 90
# Solution 2: every turn is to the left (negative with y down) and worth three gaps
has('sol2', ', '.join(w(i) for i in walk(8, 3)) + ', and home')
t = turns(8, 3); assert len(t) == 8 and all(eq(-x, 3 * 45) for x in t) and eq(-sum(t), 1080)
has('sol2', w(24) + ' gaps', w(3 * 360)); has('sol2-tip', w(8 * 180), w(8 * 180 - 1080) + ' degrees for all')
assert 8 * 3 == 24 == 3 * 8 and 8 * 180 - 1080 == 360 and 360 / 8 == ANS
# Traps
gaps = [45 * g for g in range(1, 9)]
assert CH[3] == gaps[1] and CH[4] == F(6 * 45, 2) and b - a == 2 and 8 - 2 == 6
has('traps', w(gaps[0]), w(gaps[1]), w(gaps[2]))
assert not {2 * CH[0], 2 * CH[2]} & set(gaps) and 45 < 60 < 90 < 120 < 135
# Variant: twelve points, five steps
c, d = ends(12, 5); assert eq(tip(12, 5), 30) and (c, d) == (6, 8) and 360 // 12 == 30 and (d - c) * 30 == 60 and len(walk(12, 5)) == 12
has('variant-sol', f'points {w(c)} and {w(d)}', 'arc of sixty degrees', 'thirty degrees!')
assert 'forty-five' not in S['intro'] + S['asked'] and 'thirty' not in S['variant']
assert 'narrow' not in S['asked']  # would rule out the obtuse choice
print('answer 45 (B), variant 30: all checks pass')
