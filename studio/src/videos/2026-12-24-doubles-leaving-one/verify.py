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

CH = [32, 33, 34, 35, 50]; CI = 2
L = [2 ** k for k in range(200)]; win = [i + 1 for i, x in enumerate(L) if x % 7 == 1]
ans = sum(p <= 100 for p in win)
assert ans == CH[CI] == 34
said('question', 'one, two, four, eight, sixteen', *CH); assert L[:5] == [1, 2, 4, 8, 16]
assert 16 == 2 * 7 + 2 and 32 == 28 + 4 and 28 % 7 == 0 and 8 == 7 + 1
assert [x % 7 for x in L] == ([1, 2, 4] * 67)[:200]
assert all((2 * x) % 7 == (2 * (x % 7)) % 7 for x in range(1000))
said('sol1', 'one, two, four, one, two, four')
g, r = divmod(100, 3); assert (g, r) == (33, 1) and g * 3 == 99 and g + 1 == ans and L[99] % 7 == 1
said('sol1-count', g, g * 3, 100, ans); said('sol2', 'one, four, seven', 99, g, ans)
assert win[:3] == [1, 4, 7] and all(b - a == 3 for a, b in zip(win, win[1:])) and win[ans - 1] == 100
assert all((8 * x) % 7 == x % 7 for x in range(1000))
# leaks: the answer is not said between the choices and the reveal
unsaid(['intro', 'asked', 'try1', 'sol1'], ans)
# traps
assert CH[1] == g and 32 * 3 == 96 and sum(96 < p <= 100 for p in win) == 2 and win[34] == 103 and CH[4] == 100 // 2
said('traps', *[c for c in CH if c != ans], 96, 103)
# variant
M = [3 ** k for k in range(50)]; v = sum(x % 13 == 1 for x in M)
assert v == 17 and [x % 13 for x in M] == ([1, 3, 9] * 17)[:50] and 27 == 2 * 13 + 1 and M[:4] == [1, 3, 9, 27]
g2, r2 = divmod(50, 3); assert (g2, r2) == (16, 2) and [x % 13 for x in M[-2:]] == [1, 3] and g2 + 1 == v
said('variant-answer', g2, g2 * 3, v); unsaid(['variant', 'try2'], v)
print('ok: 34 (C), variant 17')
