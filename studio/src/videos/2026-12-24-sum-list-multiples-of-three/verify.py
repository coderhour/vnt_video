"""Verify 2026-12-24-sum-list-multiples-of-three (amc_practice_amc8_arithmetic_template:c1-921). The real list is built, then matched to the narration."""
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
A = [1, 3]
while len(A) < 200: A.append(A[-1] + A[-2])
places = lambda m, n: [i + 1 for i, x in enumerate(A[:n]) if x % m == 0]
C = [12, 14, 15, 16, 20]; ans = len(places(3, 60)); assert ans == C[2] == 15
wl = lambda xs: ', '.join(map(w, xs))
said('question', 2, wl(A[2:6])); said('question', 4, *[w(c) for c in C])
assert len(str(A[59])) == 13; said('asked', 1, 'sixtieth number has thirteen digits')
# solution 1
r = [x % 3 for x in A]; B = r[:8]; assert B == [1, 0, 1, 1, 2, 0, 2, 2] and all(r[i] == r[i + 8] for i in range(190))
said('sol1-rem', 1, f'one leaves remainder {w(r[0])}', f'Three leaves {w(r[1])}', f'Four leaves {w(r[2])}', f'seven leaves {w(r[3])}')
for i in range(4, 10): assert (r[i - 1] + r[i - 2]) - (3 if r[i - 1] + r[i - 2] >= 3 else 0) == r[i]
assert [(r[i - 2], r[i - 1], r[i]) for i in range(4, 10)] == [(1, 1, 2), (1, 2, 0), (2, 0, 2), (0, 2, 2), (2, 2, 1), (2, 1, 0)]
said('sol1-count', 0, wl(B)); assert B.count(0) == 2 and 60 // 8 == 7 and 7 * 8 == 56 and 60 - 56 == 4 and 7 * 2 == 14
said('sol1-count', 3, wl(r[56:60])); assert r[56:60].count(0) == 1; said('sol1-count', 4, 'fifteen multiples')
hidden('fifteen', 'intro', 'question', 'asked', 'sol1-rem'); assert 'fifteen' not in ' '.join(L['sol1-count'][:4])
# solution 2
z = places(3, 200); assert z == list(range(2, 201, 4)) and z[:3] == [2, 6, 10]
for q in (1, 2):
    s = [q, 0]
    for _ in range(4): s.append(s[-1] + s[-2])
    assert s[2:] == [q, q, 2 * q, 3 * q] and [x % 3 == 0 for x in s[2:]] == [False, False, False, True]
assert 60 // 4 == 15
# traps
assert len(places(3, 56)) == C[1] and places(3, 60)[-1] == 58 and 8 * 2 == C[3] and 8 * 8 == 64 and 60 // 3 == C[4] and 60 // 5 == C[0]
said('traps', 6, wl(A[1:6])); assert len(A[1:6]) == 5 and A[5] == 18
# variant
v = len(places(4, 45)); f = [x % 4 for x in A]; assert v == 8 and all(f[i] == f[i + 6] for i in range(190))
said('variant', 0, wl(A[:6])); said('variant-answer', 0, wl(f[:6]), f'then {w(f[6])}, {w(f[7])}'); assert f[:6].count(0) == 1 and f[2] == 0
assert 7 * 6 == 42; said('variant-answer', 2, wl(f[42:45])); said('variant-answer', 4, 'eight multiples')
assert 'eight multiples' not in ' '.join(L['variant'] + L['variant-answer'][:4])
assert not any('remainder' in t for k in ('intro', 'question', 'asked') for t in L[k])      # the method waits for solution 1
said('sol1-count', 1, w(56), 'four more', w(60)); said('sol1-count', 2, w(14)); said('sol2', 0, 'two, six, and ten'); said('traps', 1, w(58)); said('traps', 2, w(64)); said('variant', 1, w(45)); said('variant-answer', 2, w(42))
print('answer', ans, 'variant', v, 'OK')
