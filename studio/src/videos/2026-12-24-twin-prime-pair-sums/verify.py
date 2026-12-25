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

from math import gcd, isqrt
from functools import reduce
CH = [4, 6, 8, 12, 24]; CI = 3
N = 200000; S = bytearray([1]) * (N + 1); S[0] = S[1] = 0
for i in range(2, isqrt(N) + 1):
    if S[i]: S[i*i::i] = bytes(len(range(i*i, N + 1, i)))
tw = [(p, p + 2) for p in range(4, N - 1) if S[p] and S[p + 2]]
co = [(p, p + 4) for p in range(4, N - 3) if S[p] and S[p + 4]]
assert tw[0] == (5, 7) and (17, 19) in tw and (29, 31) in tw and (11, 13) in tw
assert reduce(gcd, (a + b for a, b in tw)) == CH[CI] == 12 == 5 + 7 == 2 * 6
# proof by residues mod 12: primes > 3 are coprime to 12
assert all((2 * r + 2) % 12 == 0 for r in range(12) if gcd(r, 12) == 1 and gcd(r + 2, 12) == 1)
for a, b in tw:
    assert (a + 1) % 6 == 0 and a + b == 2 * (a + 1) and (a % 3, b % 3) == (2, 1) and {a % 4, b % 4} == {1, 3}
assert 17 + 19 == 36 == 3 * 12 and 29 + 31 == 60 == 5 * 12
said('reveal', 36, 60, 12); said('limit', 18, 30)
unsaid(['intro', 'question', 'asked', 'limit', 'why'], 12)
# traps
assert (5 + 7) // 2 == 6 and 12 % 8 == 4 and 11 + 13 == 24 and 12 % 24 != 0 and all((a + b) % 4 == 0 for a, b in tw)
# variant
assert co[0] == (7, 11) and co[1] == (13, 17)
assert reduce(gcd, (a + b for a, b in co)) == 6 == gcd(18, 30) == gcd(18, 12)
assert all(a % 3 == 1 and (a + 2) % 3 == 0 for a, b in co)
assert 7 + 11 == 18 and 13 + 17 == 30 and 30 - 18 == 12
said('variant-answer', 18, 30, 12, 6); unsaid(['variant', 'try2'], 6)
print('ok: 12 (D), variant 6')
