"""Verify amc_practice_amc8_geometry_template:c1-134: n equal points, each joined to the points three steps away, tips 72 degrees."""
import json, math, os, subprocess
from fractions import Fraction as F
R = '/home/brad/code/vnt_video/'
q = json.loads(subprocess.check_output(['python3', R + '.claude/skills/math-explainer/scripts/pick_question.py', '--show',
                                        'amc_practice_amc8_geometry_template:c1-134']))
CH = [int(c.strip('\\()')) for c in q['choices']]
assert CH == [5, 8, 10, 12, 15] and CH[q['correct_index']] == 10

def pt(n, i): return (math.cos(2 * math.pi * i / n), math.sin(2 * math.pi * i / n))
def ang(p, a, b):
    u, v = (a[0] - p[0], a[1] - p[1]), (b[0] - p[0], b[1] - p[1])
    return math.degrees(math.acos(max(-1, min(1, (u[0] * v[0] + u[1] * v[1]) / math.hypot(*u) / math.hypot(*v)))))
def tip(n, k): return ang(pt(n, 0), pt(n, k), pt(n, -k))      # measured from coordinates
def turn(n, k):                                               # pencil's turn from line 0->k to line k->2k
    a, b, c = pt(n, 0), pt(n, k), pt(n, 2 * k)
    d = math.atan2(c[1] - b[1], c[0] - b[0]) - math.atan2(b[1] - a[1], b[0] - a[0])
    return abs((math.degrees(d) + 180) % 360 - 180)
eq = lambda a, b: abs(a - b) < 1e-7
def fits(k, t): return [n for n in range(2 * k - 1, 2000) if n != 2 * k and n > k and eq(tip(n, k), t)]

# Answer: only one n works (n = 6 gives one line per point, n < 5 is no star)
assert fits(3, 72) == [10] and [n for n in (4, 5) if eq(tip(n, 3), 72)] == []

# Solution 1
assert 2 * 72 == 144 and 360 == 5 * 72 and F(144, 360) == F(2, 5) and 1 - F(2, 5) == F(3, 5)
assert 6 / F(3, 5) == 10 == 5 * 2 and 360 // 10 == 36 and (10 - 6) * 36 == 144
for n in range(7, 60): assert eq(tip(n, 3), 180 * (n - 6) / n) and eq(tip(n, 3) + turn(n, 3), 180)
# Solution 2: the next line is the last one spun by three steps, so turn = 3 steps
for n in range(7, 60): assert eq(turn(n, 3), 3 * 360 / n)
assert 180 - 72 == 108 == 3 * 36 and 360 // 36 == 10

# Traps
assert 360 // 72 == 5 and (5 - 3) == 2 and eq(tip(5, 3), 36) and eq(tip(5, 2), 36)
assert 6 / F(2, 5) == 15 and 15 - 6 == 9 and 360 // 15 == 24 and eq(tip(15, 3), 108) and 9 * 24 / 2 == 108
assert 8 - 6 == 2 and 360 // 8 == 45 and 2 * 45 == 90 and eq(tip(8, 3), 45)
assert 12 - 6 == 6 and F(6, 12) == F(1, 2) and eq(tip(12, 3), 90)

# Variant: four steps, 120 degrees
assert fits(4, 120) == [24]
assert 2 * 120 == 240 and F(240, 360) == F(2, 3) and 8 / F(1, 3) == 24 == 3 * 8
assert 180 - 120 == 60 and F(60, 4) == 15 and 360 // 15 == 24 and eq(turn(24, 4), 60)

# One pencil path only for these stars (the brief tells the builder to draw the others line by line)
assert [n for n in (5, 7, 8, 10, 12, 15) if math.gcd(n, 3) == 1] == [5, 7, 8, 10]
assert (math.gcd(12, 3), 12 // 3) == (3, 4) and (math.gcd(15, 3), 15 // 3) == (3, 5) and (math.gcd(24, 4), 24 // 4) == (4, 6)
# Off-scale tips before the pauses (55 for 72, 100 for 120), read with a protractor, don't land nearest the answer
near = lambda k, t: 2 * k / (1 - t / 180)
assert min(CH, key=lambda c: abs(c - near(3, 55))) != 10 and abs(near(4, 100) - 24) > 5

# Figures before the pause: the 7-point example is not a choice and its tips are not 72
assert 7 not in CH and round(tip(7, 3), 1) == 25.7
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
S = {s['id']: ' '.join(s['lines']).lower() for s in N['scenes']}
assert 'ten ' not in S['intro'] + S['asked'] + S['sol1-arc'] and 'twenty-four' not in S['variant']
print('answer 10 (C), variant 24: all checks pass')
