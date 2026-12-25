import json, math, pathlib, re, sys
"""Equilateral ABC on square BCDE; x = angle DAE. Answer 30 (choice C)."""
CHOICES, CI = [15, 20, 30, 45, 60], 2

# ---- shared helpers ----
HERE = pathlib.Path(__file__).resolve().parent
def ang(P, Q, R):
    a = abs(math.degrees(math.atan2(P[1]-Q[1], P[0]-Q[0]) - math.atan2(R[1]-Q[1], R[0]-Q[0]))) % 360
    return min(a, 360 - a)
def near(a, b, e=1e-6): return abs(a - b) < e
def whole(a):
    assert near(a, round(a)), a
    return round(a)
def nearest(v): return min(CHOICES, key=lambda c: abs(c - v))
def check_script(SAID):
    """Every number in every caption, in order, must be the computed list (lines with only small counts may be left out)."""
    n = json.load(open(HERE / 'narration.json'))
    sys.path.insert(0, str(HERE.parents[3] / '.claude/skills/math-explainer/scripts'))
    import tts
    seen = set()
    for s in n['scenes']:
        for i, t in enumerate(s['lines']):
            k = f"{s['id']}:{i}"
            c = n['captions'].get(t) or tts.caption(t, True)
            got = [int(x) for x in re.findall(r'\d+', c.replace('AMC 8', ''))]
            if k in SAID:
                assert got == [whole(x) for x in SAID[k]], (k, got, SAID[k]); seen.add(k)
            else:
                assert all(x < 10 for x in got), ('unchecked line', k, got)
    assert seen == set(SAID), set(SAID) - seen

def polygon_below(n):
    """regular n-gon hanging below BC (B = (0,0), C = (1,0)), corners in order B, C, then on around"""
    P = [(0., 0.), (1., 0.)]
    for i in range(1, n - 1):
        t = math.radians(-360/n*i); P.append((P[-1][0] + math.cos(t), P[-1][1] + math.sin(t)))
    assert near(math.dist(P[-1], P[0]), 1); return P
A = (.5, math.sqrt(3)/2)
B, C, D, E = polygon_below(4)
assert near(math.dist(A, B), 1) and near(math.dist(A, C), 1) and near(E[0], B[0]) and near(D[0], C[0])
w = lambda p, q, r: whole(ang(p, q, r))
X = w(D, A, E); assert X == CHOICES[CI] == 30
abe, bae, aeb, cad = w(A, B, E), w(B, A, E), w(A, E, B), w(C, A, D); top = w(B, A, C); big = w(A, E, D)
assert bae == aeb == cad and w(A, D, E) == big and bae + X + cad == top and w(A, B, C) + w(C, B, E) == abe
pB, pC, pD, pE, pF = polygon_below(5)
VX = w(pD, A, pF); assert VX == 48
vB, vA, cor = w(A, pB, pF), w(pB, A, pF), w(pC, pB, pF)
assert vA == w(A, pF, pB) == w(pC, A, pD) and pF[1] < 0 and pD[1] < 0 and pE[1] < pF[1]
# traps
assert CHOICES[0] == bae and CHOICES[3] == top - bae and CHOICES[4] == top and CHOICES[1] == top/3 and X == 2*bae
check_script({
 'sol1-skinny:0': [top, 90], 'sol1-skinny:1': [top, 90, abe], 'sol1-skinny:3': [3, 180, abe, (180-abe)/2], 'sol1-top:0': [cad], 'sol1-top:1': [top],
 'sol1-top:2': [2, 3, bae, cad], 'sol1-top:3': [bae, top], 'sol1-top:4': [X],
 'sol2:1': [90, aeb], 'sol2:2': [90, aeb, big], 'sol2:3': [big, 2*big], 'sol2:4': [180, 2*big, X],
 'traps:0': [bae], 'traps:1': [top-bae, bae], 'traps:2': [top, 2], 'traps:3': [top/3, top, 3], 'traps:4': [bae, X, cad],
 'variant:1': [5, cor], 'variant-answer:0': [top, cor, vB], 'variant-answer:1': [180-vB, 2, vA], 'variant-answer:2': [vA, top], 'variant-answer:3': [VX]})
F1 = {'A': (530, 170), 'B': (309, 471), 'C': (751, 471), 'D': (751, 780), 'E': (309, 780)}
F2 = {'A': (530, 170), 'B': (367, 453), 'C': (693, 453), 'D': (693, 780), 'E': (367, 780)}
F3 = {'A': (530, 170), 'B': (372, 391), 'C': (688, 391), 'D': (786, 631), 'E': (530, 780), 'F': (274, 631)}
F4 = {'A': (530, 170), 'B': (403, 390), 'C': (657, 390), 'D': (735, 631), 'E': (530, 780), 'F': (325, 631)}
x = lambda F: ang(F['D'], F['A'], F['E'])
y = lambda F: ang(F['D'], F['A'], F['F'])
assert nearest(x(F1)) != X and near(x(F2), X, .5) and abs(y(F3) - VX) > 8 and near(y(F4), VX, .5)
print('OK answer', X, 'variant', VX, 'drawn F1', round(x(F1)), 'F3', round(y(F3)))
