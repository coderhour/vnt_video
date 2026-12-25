"""Checks for 2026-12-25-sliding-corner-stays-acute (amc_practice_amc10_geometry_template:c2-005). Run: python3 verify.py"""
import json, math
from pathlib import Path

def sq(p, q): return (p[0]-q[0])**2 + (p[1]-q[1])**2

def kinds(a, b, p):
    """Sign per angle at A, B, P: 1 acute, 0 right, -1 obtuse (exact, by squares of sides)."""
    ab, pa, pb = sq(a, b), sq(p, a), sq(p, b)
    s = lambda t: (t > 0) - (t < 0)
    return s(ab + pa - pb), s(ab + pb - pa), s(pa + pb - ab)

def points(r, area):
    """All lattice P with that area and all angles acute; the box is far wider than the walls."""
    return [(x, y) for x in range(-6*r, 6*r+1) for y in range(-area, area+1)
            if r*abs(y) == area and min(kinds((-r, 0), (r, 0), (x, y))) == 1]

A, B = (-13, 0), (13, 0)
P = points(13, 156)
choices = [14, 24, 28, 32, 36]
assert len(P) == 28 and choices.index(28) == 2
assert {y for _, y in P} == {12, -12}
assert sorted({x for x, y in P if x > 0}) == list(range(6, 13)) and {x for x, _ in P} == {-x for x, _ in P}
q = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if q.exists():
    assert 'c2-005' in q.read_text()

# walls and circle, on every lattice point near the figure
for x in range(-20, 21):
    for y in range(-20, 21):
        if y == 0: continue
        a, b, p = kinds(A, B, (x, y))
        s = lambda t: (t > 0) - (t < 0)
        assert (a, b, p) == (s(x + 13), s(13 - x), s(x*x + y*y - 169))
        assert (p == 1) == (2*x*x + 2*y*y + 338 > 676)
for x in range(-30, 31):                                   # solution 2 algebra
    pa, pb = (x+13)**2 + 144, (x-13)**2 + 144
    assert pa + pb == 2*x*x + 626
    assert pa + 676 - pb == 52*x + 676 and pb + 676 - pa == 676 - 52*x
assert 26**2 == 676 and 676 - 626 == 50 and 5*5 + 12*12 == 13*13

# intro slide: stops at x = -9, 0, 9 with y = 12
assert [min(kinds(A, B, (x, 12))) for x in (-9, 0, 9)] == [1, -1, 1]

# angles drawn in sol1-circle / sol1-outside: M P = 13, 16, 9 at 50 degrees
def ang(v, p, q):
    u, w = (p[0]-v[0], p[1]-v[1]), (q[0]-v[0], q[1]-v[1])
    return math.degrees(math.acos((u[0]*w[0]+u[1]*w[1]) / math.hypot(*u) / math.hypot(*w)))
for d, sign in ((13, 0), (16, -1), (9, 1)):
    p = (d*math.cos(math.radians(50)), d*math.sin(math.radians(50)))
    red_a, red_p, blue_b, blue_p = ang(A, B, p), ang(p, A, (0, 0)), ang(B, A, p), ang(p, B, (0, 0))
    print(f'M P = {d}: P = ({p[0]:.2f}, {p[1]:.2f}); A {red_a:.1f}, B {blue_b:.1f}, P {red_p:.1f} + {blue_p:.1f} = {ang(p, A, B):.1f}')
    assert abs(red_p + blue_p - ang(p, A, B)) < 1e-9 and abs(p[0]) < 13
    if sign == 0: assert abs(red_a-red_p) < 1e-9 and abs(blue_b-blue_p) < 1e-9 and abs(ang(p, A, B)-90) < 1e-9
    else: assert (red_p-red_a)*sign > 0 and (blue_p-blue_b)*sign > 0 and (ang(p, A, B)-90)*sign > 0

# traps
assert len([p for p in P if p[1] > 0]) == 14
row = lambda ok: 2*sum(ok(kinds(A, B, (x, 12))) for x in range(-40, 41))
assert row(lambda k: k[0] == k[1] == 1 and k[2] >= 0) == 32 == 8*4      # right angle at P let in: 5..12
assert row(lambda k: min(k) >= 0) == 36 == 9*4                          # all right angles let in: 5..13
assert (12 - 6)*4 == 24

# variant
V = points(10, 80)
assert len(V) == 12 and sorted({x for x, y in V if x > 0}) == [7, 8, 9] and {y for _, y in V} == {8, -8}

n = json.loads((Path(__file__).parent / 'narration.json').read_text())
ls = [l for s in n['scenes'] for l in s['lines']]
assert len(ls) <= 60, len(ls)
assert all(len(l) <= 100 for l in ls), [(len(l), l) for l in ls if len(l) > 100]
print('all checks passed; answer 28 (C), variant 12,', len(ls), 'lines,', sum(len(l.split()) for l in ls), 'words')
