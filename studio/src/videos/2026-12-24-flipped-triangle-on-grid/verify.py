"""2026-12-24-flipped-triangle-on-grid: re-derives the answer, every spoken number, the traps and the variant.
Run: python3 studio/src/videos/2026-12-24-flipped-triangle-on-grid/verify.py"""
import json, os
from fractions import Fraction as F
from itertools import product
D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
SC = {s['id']: ' '.join(s['lines']).lower() for s in D['scenes']}
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    n = int(n)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    return ONES[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
def said(scene, *parts):  # the words with computed numbers must be in that scene
    t = ''.join(p if isinstance(p, str) else w(p) for p in parts)
    assert t in SC[scene], (scene, t)
def pi(a, b): return f'{w(a)} plus {w(b)} pi' if b != 1 else f'{w(a)} plus pi'

CH = [8, 12, 16, 24, 32]; KEY = 2
def area(P): return abs(sum(P[i - 1][0] * P[i][1] - P[i][0] * P[i - 1][1] for i in range(len(P)))) / F(2)
def clip(P, C):  # P cut by convex counterclockwise C, exact
    for i in range(len(C)):
        a, b = C[i - 1], C[i]; s = lambda p: (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); out = []
        for j in range(len(P)):
            p, q = P[j - 1], P[j]; u, v = s(p), s(q)
            if u * v < 0: t = F(u) / (u - v); out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
            if v >= 0: out.append(q)
        P = out
    return [p for i, p in enumerate(P) if p != P[i - 1]]
def pt(p): return f'{w(p[0])}, {w(p[1])}'
UP, DN = [(0, 0), (8, 0), (4, 8)], [(0, 8), (4, 0), (8, 8)]
I = clip(UP, DN); ans = area(I); assert ans == CH[KEY]
assert set(I) == {(4, 0), (6, 4), (4, 8), (2, 4)}
said('question', f'{pt(UP[0])}; {pt(UP[1])}; and {pt(UP[2])}'); said('question', f'{pt(DN[0])}; {pt(DN[2])}; and {pt(DN[1])}')
said('question', *sum([[v, ', '] for v in CH[:4]], []), 'or ', CH[4])
# solution 1
assert F(8 - 0, 4 - 0) == 2 and F(0 - 8, 4 - 0) == -2 and 2 * 2 == 8 - 2 * 2 == 4
said('sol1-cross', 'cross at ', pt((2, 4))); said('sol1-cross', 'cross at ', pt((6, 4)))
said('sol1-area', '; '.join(pt(p) for p in [(4, 0), (6, 4), (4, 8)]) + '; and ' + pt((2, 4)))
top, low = area([(2, 4), (6, 4), (4, 8)]), area([(2, 4), (6, 4), (4, 0)]); assert top == low == F(4 * 4, 2) == 8 and top + low == ans
said('sol1-area', ans, ', choice c')
# solution 2: crossings are midpoints; four equal pieces fill the triangle; two are shaded
assert (2, 4) == (F(0 + 4, 2), F(0 + 8, 2)) and (6, 4) == (F(8 + 4, 2), F(8, 2))
pcs = [[(0, 0), (4, 0), (2, 4)], [(4, 0), (8, 0), (6, 4)], [(2, 4), (6, 4), (4, 8)], [(4, 0), (6, 4), (2, 4)]]
assert [area(p) for p in pcs] == [8] * 4 and area(UP) == 32 == F(8 * 8, 2)
assert [area(c) if len(c := clip(p, DN)) > 2 else 0 for p in pcs] == [0, 0, 8, 8]
# traps
assert CH[4] == area(UP) and CH[0] == top and CH[1] == 4 + 8
cell = [area(c) if len(c := clip(I, [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)])) > 2 else 0 for i in range(8) for j in range(8)]
touched, full = sum(a > 0 for a in cell), sum(a == 1 for a in cell)
assert touched == CH[3] and touched - full == 16 and sum(cell) == ans
# variant
U2, D2 = [(0, 0), (12, 0), (6, 6)], [(0, 6), (6, 0), (12, 6)]
J = clip(U2, D2); v = area(J); assert v == 18 and set(J) == {(6, 0), (9, 3), (6, 6), (3, 3)}
said('variant', f'{pt(U2[0])}; {pt(U2[1])}; and {pt(U2[2])}'); said('variant', f'{pt(D2[0])}; {pt(D2[2])}; and {pt(D2[1])}')
said('variant-answer', 'cross at three, three'); said('variant-answer', 'is nine, three'); assert 1 * 3 == 6 - 1 * 3 == 3 and F(6, 6) == 1; assert F(6 * 3, 2) == 9
said('variant-answer', v, ' square units')
print('OK', ans, 'touched', touched, 'full', full, 'variant', v)
