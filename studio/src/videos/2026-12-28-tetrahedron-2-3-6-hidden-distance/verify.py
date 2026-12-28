"""Checks every number in narration.json / brief.md. `--figs` also prints the figure coordinates."""
import json, sys
from fractions import Fraction as Fr
from math import cos, sin, radians, sqrt, hypot, isclose
from pathlib import Path

HERE = Path(__file__).resolve().parent
sub = lambda a, b: tuple(x - y for x, y in zip(a, b))
dot = lambda a, b: sum(x * y for x, y in zip(a, b))
cross = lambda a, b: (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])

def solid(a, b, c):
    """volume, squared face area, squared distance from O, foot H: straight from coordinates."""
    A, B, C = (Fr(a), 0, 0), (0, Fr(b), 0), (0, 0, Fr(c))
    n = cross(sub(B, A), sub(C, A))
    k = dot(n, A) / dot(n, n)
    H = tuple(k * x for x in n)
    return abs(dot(A, cross(B, C))) / 6, dot(n, n) / 4, dot(H, H), H

def nearest(a, b, c, N=400):
    """brute force: closest of many points of the face to O"""
    return min(sqrt((a*i/N)**2 + (b*j/N)**2 + (c*(N-i-j)/N)**2) for i in range(N+1) for j in range(N+1-i))

# main question
V, S2, d2, H = solid(2, 3, 6)
assert V == 6 and S2 == 126 == 9 * 14 and d2 == Fr(36, 14) == Fr(9 * 14, 49)
assert 0 <= nearest(2, 3, 6) - 3*sqrt(14)/7 < 1e-3
assert min(H) > 0 and H[0]/2 + H[1]/3 + H[2]/6 == 1  # the foot is inside the face

# solution 1 (roots checked by their squares, to stay exact)
A, B, C = (2, 0, 0), (0, 3, 0), (0, 0, 6)
AB = sub(B, A)
assert Fr(2*3, 2) == 3 and Fr(1, 3) * 3 * 6 == 6 and dot(AB, AB) == 4 + 9 == 13
F = (Fr(18, 13), Fr(12, 13), 0)
assert dot(F, AB) == 0 and F[0]/2 + F[1]/3 == 1 and dot(F, F) == Fr(36, 13)
CF = sub(F, C)
assert dot(CF, CF) == Fr(36, 13) + 36 == Fr(36 * 14, 13) and dot(AB, C) == 0 == dot(AB, CF)
assert Fr(1, 4) * 13 * Fr(36 * 14, 13) == 126  # (1/2 AB CF)^2 = (3 root 14)^2
assert 14 * d2 == 36 and Fr(6, 14) == Fr(3, 7)  # root 14 h = 6, h = 6 root14 / 14 = 3 root14 / 7

# solution 2
for p, q in ((3, 4), (2, 3), (5, 7)):  # 1/h^2 = 1/p^2 + 1/q^2 with h = pq/r
    assert Fr(p*p + q*q, p*p*q*q) == Fr(1, p*p) + Fr(1, q*q)
assert 1 / dot(F, F) == Fr(1, 4) + Fr(1, 9) == Fr(13, 36) and Fr(13, 36) + Fr(1, 36) == Fr(14, 36) == 1 / d2
t = (H[2] - 0) / 6
assert H == tuple(f + t * (c - f) for f, c in zip(F, C)) and dot(H, CF) == 0 == dot(H, AB)  # H on CF, OH at right angles to CF, AB

# choices and traps
r14 = sqrt(14)
choices = [1, 3*r14/7, r14/2, 2, 3]
assert [i for i, c in enumerate(choices) if isclose(c, sqrt(d2))] == [1]
assert [c >= 2 for c in choices] == [False, False, False, True, True]
assert 1 / (Fr(1, 2) + Fr(1, 3) + Fr(1, 6)) == 1
assert isclose(sqrt(S2) / 6, choices[2]) and isclose(3 * 6 / sqrt(S2), choices[1])
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c4-094': return o
            o = list(o.values())
        return next((r for x in o if isinstance(x, (dict, list)) for r in [find(x)] if r), None)
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 1 and q['choices'] == [r'\(1\)', r'\(\frac{3\sqrt{14}}{7}\)', r'\(\frac{\sqrt{14}}{2}\)', r'\(2\)', r'\(3\)']

# variant 3, 4, 1
vV, vS2, vd2, vH = solid(3, 4, 1)
assert vd2 == Fr(12, 13)**2 and Fr(1, 9) + Fr(1, 16) + 1 == Fr(16 + 9 + 144, 144) == Fr(13**2, 12**2) == 1 / vd2
assert vV == 2 and vS2 == Fr(13, 2)**2 and 3 * vV / Fr(13, 2) == Fr(12, 13) < 1
assert 0 <= nearest(3, 4, 1) - 12/13 < 1e-3

# figures: the drawn distance, measured with any labelled edge as the ruler, never lands nearest the answer
def proj(p, az=radians(55), el=radians(25)):
    x, y, z = map(float, p)
    return -x*sin(az) + y*cos(az), -sin(el)*(x*cos(az) + y*sin(az)) + z*cos(el)
for P, n in ((A, 2), (B, 3), (C, 6)):
    m = hypot(*proj(H)) / hypot(*proj(P)) * n
    assert min(choices, key=lambda c: abs(c - m)) != choices[1], m
# resting on the slanted face: F at (0, 0), AB along x, C up the page, O above H; a true turn, not a mirror image
s13 = sqrt(13)
flat = dict(A=(4/s13, 0, 0), B=(-9/s13, 0, 0), C=(0, 6*r14/s13, 0))
O = (0, (36/13) / (6*r14/s13), sqrt(d2))
arms = [sub(flat[k], O) for k in 'ABC']
assert all(isclose(sqrt(dot(a, a)), n) for a, n in zip(arms, (2, 3, 6)))
assert isclose(dot(arms[0], cross(arms[1], arms[2])), 36)  # +36 as in the standing pose

# script shape
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
sys.path.insert(0, str(HERE.parents[3] / '.claude/skills/math-explainer/scripts'))
sys.dont_write_bytecode = True
from tts import caption
caps = [n['captions'].get(l) or caption(l, True) for l in lines]
assert max(map(len, caps)) <= 98, [c for c in caps if len(c) > 98]

if '--figs' in sys.argv:
    rd = lambda t: tuple(round(float(x), 3) for x in t)
    print('standing', {k: rd(proj(v)) for k, v in dict(A=A, B=B, C=C, F=F, H=H).items()})
    print('variant ', {k: rd(proj(v)) for k, v in dict(A=(3, 0, 0), B=(0, 4, 0), C=(0, 0, 1), H=vH).items()})
    print('flat', {k: rd(v) for k, v in flat.items()}, 'O', rd(O))
    print('floor F', rd(F), ' slice F', round(6/s13, 3), 'H', rd((hypot(H[0], H[1]), H[2])))
    print(*[f'{len(c):3} {c}' for c in caps], sep='\n')
print('all checks pass:', len(lines), 'lines')
