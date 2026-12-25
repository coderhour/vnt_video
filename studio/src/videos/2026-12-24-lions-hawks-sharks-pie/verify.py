import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
SCENES = {s['id']: ' '.join(s['lines']).lower() for s in json.load(open(HERE + '/narration.json'))['scenes']}
U = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TT = '_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()
def W(n):
    if n < 20: return U[n]
    if n < 100: return TT[n // 10] + ('-' + U[n % 10] if n % 10 else '')
    if n < 1000: return U[n // 100] + ' hundred' + (' ' + W(n % 100) if n % 100 else '')
    return U[n // 1000] + ' thousand' + (' ' + W(n % 1000) if n % 1000 else '')
def said(scene, *nums):
    "each derived number (or phrase) is spoken in that scene"
    for n in nums:
        w = W(n) if isinstance(n, int) else n
        assert re.search(r'(?<![\w-])' + re.escape(w) + r'(?![\w-])', SCENES[scene]), (scene, w)
def unsaid(scenes, n):
    for s in scenes: assert not re.search(r'(?<![\w-])' + re.escape(W(n)) + r'(?![\w-])', SCENES[s]), (s, n)

from fractions import Fraction as F
CH = [7, 14, 21, 50, 100]; CI = 0
def rnd(k, n): return (200 * k + n) // (2 * n)            # exact, half rounds up
def fits(n, ps):
    out = []
    for a in range(n + 1):
        if rnd(a, n) != ps[0]: continue
        for b in range(n + 1 - a):
            if rnd(b, n) == ps[1] and rnd(n - a - b, n) == ps[2]: out.append((a, b, n - a - b))
    return out
P = (14, 29, 57); assert sum(P) == 100
assert next(n for n in range(1, 200) if fits(n, P)) == CH[CI] == 7 and fits(7, P) == [(1, 2, 4)]
assert [c for c in CH if fits(c, P)] == [7, 14, 21, 100]
# window [13.5, 14.5): no Lions count fits with six or fewer students; one fan is the least and is too high
for n in range(1, 7):
    assert all(rnd(a, n) != 14 for a in range(n + 1)) and F(100, n) >= F(29, 2)
assert rnd(1, 6) == 17 and F(100, 5) == 20 and rnd(1, 7) == 14 and rnd(2, 7) == 29 and rnd(4, 7) == 57
said('window', 17, 20, 6); said('check', 14, 29, 57, 7); unsaid(['intro', 'question', 'asked', 'window'], 7)
assert abs(29 - 2 * 14) <= 1 and abs(57 - 2 * 29) <= 1 and 1 + 2 + 4 == 7
said('question', *(f'{t} {W(p)} percent' for t, p in zip(('lions', 'hawks', 'sharks'), P)))
# traps
assert (2, 4, 8) in fits(14, P) and (3, 6, 12) in fits(21, P) and (14, 29, 57) in fits(100, P)
assert all(rnd(k, 50) == 2 * k for k in range(51)) and 29 % 2 == 1
# variant
Q = (9, 36, 55); assert sum(Q) == 100
assert next(n for n in range(1, 200) if fits(n, Q)) == 11 and fits(11, Q) == [(1, 4, 6)]
assert F(100, 10) == 10 and all(F(100, n) >= F(19, 2) for n in range(1, 11)) and [rnd(k, 11) for k in (1, 4, 6)] == [9, 36, 55]
said('variant-answer', 10, 9, 36, 55, 11); unsaid(['variant', 'try2'], 11)
print('ok: 7 (A), variant 11')
