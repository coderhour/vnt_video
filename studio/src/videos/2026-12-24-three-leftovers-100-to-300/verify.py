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

from math import gcd
CH = [430, 573, 645, 717, 860]; CI = 2
fit = lambda n: n % 6 == 5 and n % 8 == 7 and n % 9 == 8
A = [n for n in range(1, 500) if fit(n)]; R = [n for n in A if 100 < n < 300]
assert not fit(100) and not fit(300) and sum(R) == CH[CI] == 645 and R == [143, 215, 287]
words = lambda xs: ', '.join(map(W, xs))
said('question', *CH); assert 101 == 16 * 6 + 5 and 101 % 8 != 7
M = [n for n in range(1, 361) if n % 6 == n % 8 == n % 9 == 0]
assert M == [n for n in range(1, 361) if n % 8 == n % 9 == 0] == [72, 144, 216, 288, 360] and gcd(8, 9) == 1 and 72 == 12 * 6
assert [m - 1 for m in M] == A[:5]
said('sol1-list', words(M), words(A[:5]), 143 + 215, 645); assert 143 + 215 == 358
unsaid(['intro', 'asked', 'try1', 'sol1-missing'], 645)
N = [n for n in range(1, 72) if n % 9 == 8]; assert [n % 8 for n in N] == list(range(8)) and N[7] == 71 == 8 + 7 * 9 and 71 == 11 * 6 + 5
said('sol2', words(N[:4]), 'zero, one, two, three', 71, words(R)); assert M[0] == 72 and R[1] - R[0] == R[2] - R[1] == 72; assert 3 * 215 == 645
# traps
assert sum(R) - 215 == CH[0] and sum(R) + 215 == CH[4] and 143 + 215 + 359 == CH[3] and 71 + 215 + 287 == CH[1]
said('traps', 430, 573, 717, 860, 215, 359, 71, 143)
# variant
vf = lambda n: n % 5 == 4 and n % 6 == 5 and n % 9 == 8
B = [n for n in range(1, 400) if vf(n)]; assert B == [89, 179, 269, 359] and sum(n for n in B if 100 < n < 300) == 448
assert [n for n in range(1, 361) if n % 5 == n % 6 == n % 9 == 0] == [90, 180, 270, 360] and 45 % 6 and 90 == 15 * 6
said('variant-answer', words([90, 180, 270, 360]), 89, 179, 269, 359, 448); unsaid(['variant', 'try2'], 448)
print('ok: 645 (C), variant 448')
