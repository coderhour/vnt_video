"""Verify amc_practice_amc8_mixed_template:c1-652: tip angle of the eight-point star (each point to the third after it)."""
import json, math, os, re, subprocess
from fractions import Fraction as F
R = '/home/brad/code/vnt_video/'
q = json.loads(subprocess.check_output(['python3', R + '.claude/skills/math-explainer/scripts/pick_question.py', '--show',
                                        'amc_practice_amc8_mixed_template:c1-652']))
CH = [int(c.strip('\\()')) for c in q['choices']]
assert CH == [30, 36, 45, 60, 90] and CH[q['correct_index']] == 45
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
S = {s['id']: ' '.join(s['lines']).lower() for s in N['scenes']}
W = 'zero one two three four five six seven eight nine'.split()

def ang(p, a, b):
    u, v = (a[0] - p[0], a[1] - p[1]), (b[0] - p[0], b[1] - p[1])
    return math.degrees(math.acos(max(-1, min(1, (u[0] * v[0] + u[1] * v[1]) / math.hypot(*u) / math.hypot(*v)))))
def ring(n):  # numbered 1..n counterclockwise on screen from the top (y down)
    return {i + 1: (-math.sin(2 * math.pi * i / n), -math.cos(2 * math.pi * i / n)) for i in range(n)}
def wrap(i, n): return (i - 1) % n + 1
def tip(n, k): P = ring(n); return ang(P[1], P[1 + k], P[wrap(1 - k, n)])
def walk(n, k):
    o = [1]
    while (x := wrap(o[-1] + k, n)) != 1: o.append(x)
    return o
def turns(n, k):  # signed screen turns (y down): negative = left
    P, o = ring(n), walk(n, k); m = len(o); out = []
    for j in range(m):
        a, p, b = P[o[j - 1]], P[o[j]], P[o[(j + 1) % m]]
        d = math.degrees(math.atan2(b[1] - p[1], b[0] - p[0]) - math.atan2(p[1] - a[1], p[0] - a[0]))
        out.append((d + 180) % 360 - 180)
    return out
eq = lambda a, b: abs(a - b) < 1e-7

# Bank figure: its path visits our points in our walk order, and its tips measure 45
fig = [tuple(map(float, p.split(','))) for p in re.search(r'points="([^"]+)"', q['figure']).group(1).split()]
P8 = ring(8)
order = [min(P8, key=lambda i: math.dist(((x - 130) / 96, (y - 130) / 96), P8[i])) for x, y in fig]
assert order == walk(8, 3) == [1, 4, 7, 2, 5, 8, 3, 6]
assert all(abs(ang(fig[i], fig[i - 1], fig[(i + 1) % 8]) - 45) < 0.1 for i in range(8))
assert ', '.join(W[i] for i in order) + ', and home' in S['sol2']

# Solution 1
assert eq(tip(8, 3), 45) and wrap(1 + 3, 8) == 4 and wrap(1 - 3, 8) == 6 and 6 - 4 == 2
assert F(2, 8) == F(1, 4) and 360 // 4 == 90 and 90 / 2 == 45 and 180 / 2 == 90
# Solution 2: all turns left, each three gaps, three full turns in all
t = turns(8, 3)
assert all(x < 0 and eq(-x, 3 * 45) for x in t) and eq(-sum(t), 1080)
assert 8 * 3 == 24 == 3 * 8 and 3 * 360 == 1080 and 8 * 180 == 1440 and 1440 - 1080 == 360 and 360 / 8 == 45

# Traps: E arc not halved, B five-pointed star, A and D need arcs that are no whole number of gaps
assert CH[4] == 90 == 2 * 45 and eq(tip(5, 2), 36) and F(5 - 4, 5) == F(1, 5) and 360 / 5 == 72 and 72 / 2 == 36
gaps = [45 * g for g in range(1, 9)]
assert 360 / 8 == 45 and gaps[:3] == [45, 90, 135] and 2 * 30 == 60 and 2 * 60 == 120
assert 45 < 60 < 90 < 120 < 135 and not {60, 120, 72} & set(gaps)

# Variant: nine points, second point after
assert eq(tip(9, 2), 100) and wrap(1 + 2, 9) == 3 and wrap(1 - 2, 9) == 8 and 8 - 3 == 5
assert 360 / 9 == 40 and 5 * 40 == 200 and 200 / 2 == 100
v = turns(9, 2)
assert len(v) == 9 and all(x < 0 and eq(-x, 80) for x in v) and eq(-sum(v), 720)
assert 9 * 2 == 18 == 2 * 9 and 9 * 180 == 1620 and 1620 - 720 == 900 and 900 / 9 == 100
assert 'forty-five' not in S['intro'] + S['asked'] and 'one hundred' not in S['variant']
print('answer 45 (C), variant 100: all checks pass')
