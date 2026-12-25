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

CH = [5, 7, 8, 9, 10]; CI = 2
def runs(S): return {n: (S - n * (n - 1) // 2) // n for n in range(2, S) if S - n * (n + 1) // 2 >= 0 and (S - n * (n - 1) // 2) % n == 0}
def brute(S): return {b - a + 1: a for a in range(1, S) for b in range(a + 1, S) if (a + b) * (b - a + 1) == 2 * S}
R = brute(100); assert R == runs(100) == {5: 18, 8: 9} and max(R) == CH[CI] == 8
st = lambda n: n * (n + 1) // 2
assert st(10) == 55 == 5 * 11 and all((55 + 10 * k) % 10 == 5 for k in range(20))
said('stairs', 11, 55, 65, 75)
assert st(13) == 91 and st(14) == 105 > 100
for n in (13, 12, 11, 9):
    assert (100 - st(n)) % n != 0; said('longest', n, st(n), 100 - st(n))
assert 2 * 12 > 22 > 12 and 3 * 11 == 33 == 34 - 1 and 6 * 9 == 54 == 55 - 1
assert st(8) == 36 and 100 - 36 == 64 == 8 * 8 and sum(range(9, 17)) == 100
said('longest', 105, 24, 33, 54, 36, 64, 8, 16)
unsaid(['intro', 'question', 'asked', 'stairs'], 8)
import re as _r
body = json.load(open(HERE + '/narration.json'))['scenes']
L = [s for s in body if s['id'] == 'longest'][0]['lines']; k = [i for i, l in enumerate(L) if 'Choice C' in l][0]
assert not any(_r.search(r'(?<![\w-])eight(?![\w-])', l.lower()) for l in L[:k])
# middle / pairs
assert [d for d in range(1, 101, 2) if 100 % d == 0] == [1, 5, 25]
assert 100 // 5 == 20 and sum(range(18, 23)) == 100 and 100 // 25 == 4 and 4 - 12 < 1
assert 100 // 25 == 4 and 9 + 16 == 25 and 100 // 5 == 20 and 2 * 20 == 40 > 5
said('middle', 25, 20, 18, 22, 12); said('pairs', 25, 40, 9, 16)
assert min(a + b for a in range(1, 9) for b in range(a + 1, 10)) == 3 > 1      # a pair sum of 1 is impossible
# traps
assert 7 not in R and 9 not in R and 10 not in R and 5 in R and 10 * 10 == 100 and 100 % 7 and 100 % 9
# variant
Q = brute(90); assert max(Q) == 12 and Q[12] == 2 and sum(range(2, 14)) == 90 and st(13) == 91 and st(12) == 78 and 90 - 78 == 12
said('variant-answer', 91, 78, 13, 12)
VL = [s for s in body if s['id'] == 'variant-answer'][0]['lines']; assert all('twelve' not in l.lower() for l in VL[:-1])
print('ok: 8 (C), variant 12')
