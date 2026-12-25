"""Verify 2026-12-24-robot-two-turn-sizes (amc_practice_amc8_geometry_template:c1-126). Every number is simulated, then matched to the narration."""
import json, math, os
_N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
L = {s['id']: s['lines'] for s in _N['scenes']}
_O = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
_T = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    """whole number -> spoken words, as the script says them"""
    n = int(n)
    if n < 20: return _O[n]
    if n < 100: return _T[n // 10] + ('-' + _O[n % 10] if n % 10 else '')
    if n < 1000: return _O[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
    return w(n // 1000) + ' thousand' + (' ' + w(n % 1000) if n % 1000 else '')
def half(x): return w(x) if x == int(x) else w(int(x)) + ' and a half'
def said(scene, line, *parts):
    """the computed values must be exactly what this line says"""
    for p in parts:
        assert p.lower() in L[scene][line].lower(), (scene, line, p, L[scene][line])
def hidden(word, *scenes):
    """the answer is not spoken before its reveal (the choice row aside)"""
    import re
    for s in scenes:
        for t in L[s]:
            if t.startswith('Is it '): continue
            assert not re.search(r'(?<![\w-])' + word + r'(?![\w-])(?! hundred)', t.lower()), (s, t)
import cmath
def walk(turns, n):
    p, h, P, H = 0j, 0, [0j], []
    for i in range(n):
        H.append(h); p += cmath.exp(1j * math.radians(h)); P.append(p); h += turns[i % len(turns)]
    return P, H
def dist0(a, b):                       # nearest point of segment ab to the start
    d = b - a; t = max(0, min(1, -(a * d.conjugate()).real / abs(d) ** 2)); return abs(a + t * d)
def first(turns, limit=400):
    P, _ = walk(turns, limit)
    k = next(k for k in range(1, limit + 1) if abs(P[k]) < 1e-9)
    assert all(dist0(P[i], P[i + 1]) > 1e-6 for i in range(1, k - 1))   # nor does it cross the start mid-walk
    return k
C = [3, 6, 9, 12, 36]; T = [50, 70]
ans = first(T); assert C[1] == ans == 6
P, H = walk(T, 40)
said('question', 4, *[w(c) for c in C]); said('question', 1, w(50)); said('question', 2, w(70))
# solution 1: directions, and the two triples that cancel
said('sol1-list', 1, 'second walk is at ' + w(H[1]), 'third is at ' + w(H[2]))
said('sol1-list', 2, f'{w(H[3])}, {w(H[4])}, and {w(H[5])}')
assert H[5] + 70 == 360 and H[6] % 360 == 0
odd, even = H[0:6:2], H[1:6:2]
said('sol1-cancel', 0, f'{w(odd[0])}, {w(odd[1])}, and {w(odd[2])}'); said('sol1-cancel', 3, f'{w(even[0])}, {w(even[1])}, and {w(even[2])}')
for tri in (odd, even):
    assert tri[1] - tri[0] == tri[2] - tri[1] == 120
    assert abs(sum(cmath.exp(1j * math.radians(a)) for a in tri)) < 1e-9
hidden('six', 'intro', 'question', 'asked', 'sol1-list'); assert not any('six ' in t.replace('sixty', '') for t in L['sol1-cancel'][:5])
said('sol1-cancel', 5, 'six walks')
# solution 2: big steps; earlier stops
assert 50 + 70 == 120 and 360 // 120 == 3 and 3 * 2 == ans
assert abs(P[2]) > 1.5 and abs(P[4]) > 1.5 and abs(abs(P[1]) - 1) < 1e-9      # "well over one meter"; both other corners
assert all(abs(P[k]) > 0.5 for k in range(1, 6))
# traps
assert 360 // (50 + 70) == C[0] and ans + ans == C[3]
assert first([50]) == C[4] and 36 * 50 == 5 * 360
assert all(abs(P[k + 6] - P[k]) < 1e-9 for k in range(30)) and abs(P[9]) > 0.5 and 9 - 6 == 3
# variant
v = first([30, 60]); assert v == 8 and (30 + 60) * 4 == 360
Q, _ = walk([30, 60], 8); assert all(abs(Q[k]) > 1.01 for k in (2, 4, 6)) and all(abs(Q[k]) > .5 for k in range(1, 8))
said('variant-answer', 2, w(v) + ' walks'); hidden(w(v), 'variant', 'try2'); assert w(v) not in ' '.join(L['variant-answer'][:2])
# pre-pause sketch: turns drawn 35 and 60 (labels 50 and 70), nowhere near closing
assert first([35, 60]) == 144
# corner coordinates in brief.md, and the lines that carry them
_b = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'brief.md')).read()
assert ', '.join(f'({p.real + 0:.3f}, {p.imag + 0:.3f})' for p in P[2:6]) in _b
said('sol2', 2, w(50 + 70)); said('sol2', 3, 'six walks'); said('traps', 0, w(120), w(C[0])); said('traps', 3, w(C[4])); said('variant-answer', 0, w(90))
assert abs(abs(Q[1]) - 1) < 1e-9; said('variant-answer', 3, 'after one walk')
print('answer', ans, 'variant', v, 'OK')
