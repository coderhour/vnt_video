"""Verify c1-511: one segment from B (bottom left), two from C (bottom right). Brute force on real coordinates."""
from fractions import Fraction as F
from itertools import combinations
from math import comb


def cross(o, a, b): return (a[0]-o[0])*(b[1]-o[1]) - (a[1]-o[1])*(b[0]-o[0])
def lerp(p, q, t): return p[0]+(q[0]-p[0])*F(t), p[1]+(q[1]-p[1])*F(t)


def on(p, s):
    a, b = s
    return cross(a, b, p) == 0 and min(a[0], b[0]) <= p[0] <= max(a[0], b[0]) and min(a[1], b[1]) <= p[1] <= max(a[1], b[1])


def meet(s, t):
    (a, b), (c, d) = s, t
    den = (b[0]-a[0])*(d[1]-c[1]) - (b[1]-a[1])*(d[0]-c[0])
    if den == 0: return None
    u = F((c[0]-a[0])*(d[1]-c[1]) - (c[1]-a[1])*(d[0]-c[0]), den)
    p = (a[0]+u*(b[0]-a[0]), a[1]+u*(b[1]-a[1]))
    return p if on(p, s) and on(p, t) else None


def figure(A, B, C, tb, tc):
    L = {'BA': (B, A), 'BC': (B, C), 'CA': (C, A)}
    L.update({f'b{i+1}': (B, lerp(A, C, t)) for i, t in enumerate(tb)})
    L.update({f'c{i+1}': (C, lerp(A, B, t)) for i, t in enumerate(tc)})
    return L


def by_points(L, corners):
    """Independent count: 3 points of the figure, not in line, each pair joined along a drawn line."""
    pts = {p for s, t in combinations(L.values(), 2) if (p := meet(s, t))}
    assert all(sum(on(p, s) for s in L.values()) == 2 for p in pts - set(corners))      # no accidental triple crossing
    J = lambda p, q: any(on(p, s) and on(q, s) for s in L.values())
    return sum(1 for p, q, r in combinations(pts, 3) if cross(p, q, r) and J(p, q) and J(q, r) and J(p, r))


def cases(L):
    B = {k for k in L if k[0] in 'Bb'}; C = {k for k in L if k[0] in 'Cc'} | {'BC'}
    good = [set(t) for t in combinations(L, 3) if not set(t) <= B and not set(t) <= C]
    for b in B:
        for c in C:
            assert b == c or meet(L[b], L[c])
    one = sum('BC' in t for t in good)
    two = sum('BC' not in t and len(t & B) == 2 for t in good)
    three = sum('BC' not in t and len(t & C) == 2 for t in good)
    assert one+two+three == len(good)
    return B, C, good, (one, two, three)


A, Bp, Cp = (620, 150), (220, 800), (1180, 800)
choices = [8, 11, 12, 15, 18]
main = figure(A, Bp, Cp, [F(2, 5)], [F(1, 3), F(2, 3)])
print({k: tuple(map(float, v[1])) for k, v in main.items()})
B, C, good, cs = cases(main)
assert (len(B), len(C), len(main)) == (3, 4, 6) and cs == (6, 3, 6)
assert by_points(main, (A, Bp, Cp)) == len(good) == 15 == choices[3]
# the bank's own drawing
bk = {'BC': ((20, 236), (308, 236)), 'CA': ((308, 236), (140, 20)), 'BA': ((20, 236), (140, 20)),
      'b1': ((20, 236), (224, 128)), 'c1': ((308, 236), (60, 164)), 'c2': ((308, 236), (100, 92))}
assert by_points(bk, ((140, 20), (20, 236), (308, 236))) == 15
# solution 2
assert 6*5*4 == 120 and 120//6 == 20 == comb(6, 3) and (comb(3, 3), comb(4, 3)) == (1, 4) and 20-5 == 15
# traps
assert cs[0]+cs[2] == 12
new_pair = sum({'c1', 'c2'} <= t and 'BC' not in t for t in good)
assert new_pair == 2 and cs[0]+cs[1]+new_pair == 11 and cs[0]+new_pair == 8
picks = [(p, b) for p in combinations(sorted(C), 2) for b in sorted(B)]
fake = [(p, b) for p, b in picks if set(p) | {b} not in good]
assert len(picks) == 18 and len(fake) == 6 and all(b == 'BC' for _, b in fake)
assert all('BC' in p or set(p) | {b} <= C for p, b in fake)
real = [set(p) | {b} for p, b in picks if (p, b) not in fake]
assert not any('BC' not in t and len(t & B) == 2 for t in real) and 18-6+cs[1] == 15
# variant
var = figure(A, Bp, Cp, [F(2, 5)], [F(1, 4), F(1, 2), F(3, 4)])
print({k: tuple(map(float, v[1])) for k, v in var.items()})
B2, C2, g2, c2 = cases(var)
assert (len(B2), len(C2), len(var)) == (3, 5, 7) and c2 == (8, 4, 12) and comb(4, 2) == 6
assert by_points(var, (A, Bp, Cp)) == len(g2) == 24
# scenes: the triangles lit in sol1-cases are the figure's 15, each once, in case order
import re
from pathlib import Path
src = Path(__file__).with_name('Composition.tsx').read_text()
lit = [set(re.findall(r"'(\w+)'", t)) for t in re.findall(r"\[('[^\[\]]*)\]", src.split('const CASE_TRIS')[1].split('];\n')[0])]
assert len(lit) == 15 and all(t in lit for t in good)
assert all('BC' in t for t in lit[:6]) and all(len(t & B) == 2 for t in lit[6:9]) and all(len(t & C) == 2 for t in lit[9:])
print('OK 15 24')
