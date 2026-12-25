"""Verify 2026-12-24-robot-left-fifty-right-twenty (amc_practice_amc8_geometry_template:c1-171). Headings are simulated (degrees left of north), then matched to the narration."""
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
def heads(l, r, n):
    h, out = 0, [0]
    for i in range(1, n + 1): h += l if i % 2 else -r; out.append(h)
    return out
def first(l, r): return next(k for k, h in enumerate(heads(l, r, 2000)) if k and h % 360 == 0)
C = [12, 13, 23, 24, 36]; h = heads(50, 20, 2000); ans = first(50, 20); assert ans == C[3] == 24
said('question', 5, *[w(c) for c in C]); said('question', 2, w(50), w(20))
# solution 1
assert h[2] == 30 and h[4] == 60; said('sol1-pairs', 1, w(h[2])); said('sol1-pairs', 2, w(h[2]), w(h[4])); assert 360 // 30 == 12
said('sol1-between', 1, f'{w(h[1])}, {w(h[3])}, {w(h[5])}')
assert all(x % 30 == 20 for x in h[1::2]) and 360 % 30 == 0 and not any(x % 360 == 0 for x in h[1::2])
said('sol1-between', 5, 'twenty-four turns'); hidden('twenty-four', 'intro', 'question', 'asked', 'sol1-pairs'); assert 'twenty-four' not in ' '.join(L['sol1-between'][:5])
# solution 2: clock numbers, north = 12, left = counterclockwise
num = [(12 - x / 30) % 12 or 12 for x in h]
assert num[0:8:2] == [12, 11, 10, 9]; assert 1 < 50 / 30 < 2 and all(n != int(n) for n in num[1::2]); assert num[2:25:2].index(12) + 1 == 12
# traps
assert C[0] == 360 // 30 and 12 // 2 == 6 and h[12] == 180
said('traps', 2, w(h[12]), w(h[13])); assert h[13] == 230 and h[13] % 360
assert h[22] == 330 and h[23] == 380 and h[23] - 360 == 20 and h[24] == 360 and h[22] < 360 < h[23]
said('traps', 3, w(h[22])); said('traps', 4, w(h[23]))
assert min(n for n in range(1, 400) if n * 50 % 360 == 0) == C[4] and 36 * 50 == 5 * 360 and h[36] == 540 == 1.5 * 360 and h[36] % 360 == 180
# variant: the stop INSIDE a pair wins
v = first(80, 40); g = heads(80, 40, 40); assert v == 15 and g[2] == 40 and 360 // 40 == 9 and g[18] == 360
assert g[14] == 280 and g[15] == 360 and all(0 < x < 360 for x in g[1:15]) and all(x % 40 == 80 % 40 for x in g[1::2])
said('variant-answer', 2, w(g[14])); said('variant-answer', 4, 'fifteen turns'); assert 'fifteen' not in ' '.join(L['variant'] + L['variant-answer'][:4])
# pre-pause sketch: drawn turns 65 left, 40 right
assert first(65, 40) not in C
said('sol1-pairs', 3, w(12) + ' pairs'); said('sol2', 4, w(ans) + ' turns'); said('traps', 6, w(36), w(18)); said('variant', 0, w(80), w(40)); said('variant-answer', 0, w(40), 'nine pairs', w(18))
assert 'right past' not in L['traps'][3]          # "right" is a turn direction in this video
print('answer', ans, 'variant', v, 'OK')
