"""Angle XAY in a regular 12-gon: how many different values? (mixed c1-681)"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../../../../.claude/skills/math-explainer/scripts'))
import tts
N = json.load(open(HERE + '/narration.json'))
CAP = {}   # scene id -> digit captions joined, to compare with computed lists
for s in N['scenes']:
    CAP[s['id']] = ' '.join(N['captions'].get(t) or tts.caption(t, True) for t in s['lines'])
def has(scene, *parts):
    for p in parts:
        assert str(p) in CAP[scene], (scene, p, CAP[scene])
from math import cos, sin, pi, acos, degrees
from itertools import combinations
def ang(n, i, j):
    P = [(cos(2*pi*k/n), sin(2*pi*k/n)) for k in (0, i, j)]
    u, v = [(P[k][0] - P[0][0], P[k][1] - P[0][1]) for k in (1, 2)]
    return round(degrees(acos((u[0]*v[0] + u[1]*v[1])/((u[0]**2 + u[1]**2)*(v[0]**2 + v[1]**2))**.5)), 6)
def vals(n): return sorted({ang(n, i, j) for i, j in combinations(range(1, n), 2)})
W = vals(12); choices = [5, 6, 9, 10, 11]
assert W == [15*k for k in range(1, 11)] and len(W) == choices[3]
assert all(ang(12, i, j) == 15*(j - i) for i, j in combinations(range(1, 12), 2))   # j-i arcs, away from A
assert 360/12 == 30 and 12 - 2 == 10
has('sol1-answer', '15, 30, 45', 'up to 150')
# solution 2
assert 10*180 == 1800 and 1800/12 == 150 == ang(12, 1, 11) and 12 - 3 == 9 and 150/10 == 15
assert all(ang(12, i, i + 1) == 15 for i in range(1, 11)) and len(range(1, 11)) == 10
# traps
assert len(range(1, 12)) == 11                                                      # E
assert len([d for d in range(30, 151, 30)]) == 5                                    # A
assert sorted({min(j - i, 12 - j + i) for i, j in combinations(range(1, 12), 2)}) == [1, 2, 3, 4, 5, 6]   # B
five = {ang(12, i, j) for i, j in combinations(range(1, 12), 2) if min(j - i, 12 - j + i) == 5}
assert five == {75, 105}; has('traps', '75 degrees', '105')
# variant: nine-gon
assert vals(9) == [20*k for k in range(1, 8)] and len(vals(9)) == 7 == 9 - 2 and 360/9 == 40
print('OK: answer 10 (choice D), variant 7')
