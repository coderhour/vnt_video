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

from math import lcm
CH = [13, 14, 15, 27, 41]; CI = 1
fit = lambda n: n % 9 == 4 and n % 12 == 7
A = [n for n in range(1, 501) if fit(n)]; ans = len(A); assert ans == CH[CI] == 14
said('question', *CH)
tw = [n for n in range(1, 60) if n % 12 == 7]; assert tw[:4] == [7, 19, 31, 43]
said('sol1-first', ', '.join(map(W, tw[:4]))); assert [n % 9 for n in tw[:3]] == [7, 1, 4] and 19 == 2 * 9 + 1 and 31 == 3 * 9 + 4
assert A[0] == 31 and lcm(9, 12) == 36 == 4 * 9 and [m for m in (12, 24, 36) if m % 9 == 0] == [36]
assert all(b - a == 36 for a, b in zip(A, A[1:])); said('sol1-step', ', '.join(map(W, A[:3])), 24, 36)
assert 13 * 36 == 468 and 31 + 468 == 499 == A[-1] and A[-1] + 36 == 535 and fit(535)
said('sol1-count', 13, 468, 499, 535, 14); unsaid(['intro', 'asked', 'try1', 'sol1-first', 'sol1-step'], ans)
# solution 2: five more eggs
assert 4 + 5 == 9 and 7 + 5 == 12 and all(fit(n) == ((n + 5) % 36 == 0) for n in range(1, 2000))
assert 14 * 36 == 504 <= 505 < 15 * 36 and [36 * k - 5 for k in range(1, 15)] == A
said('sol2', 36, 504, 505, 14)
# traps
assert CH[0] == len(A) - 1 == (499 - 31) // 36 and CH[2] == len([n for n in range(1, 536) if fit(n)])
assert CH[3] == len(range(31, 500, 18)) and 31 + 18 == 49 and 49 % 12 == 1 and 49 % 9 == 4 and range(31, 500, 18)[-1] == 499
assert CH[4] == 500 // 12 and not fit(7) and not fit(19)
said('traps', 13, 15, 27, 41, 499, 535, 49)
# variant
vf = lambda n: n % 9 == 7 and n % 6 == 4
B = [n for n in range(1, 151) if vf(n)]; assert len(B) == 8 and B[0] == 16 and B[-1] == 142 == 16 + 7 * 18 and 7 * 18 == 126 and vf(160) and lcm(9, 6) == 18
assert 7 % 6 == 1 and 16 % 6 == 4 and [n for n in range(1, 20) if n % 9 == 7] == [7, 16]
said('variant-answer', 126, 142, 160, 8); unsaid(['variant', 'try2'], 8)
# rows that are only on screen
assert 504 + 36 == 540 > 505 and 41 * 12 + 8 == 500 and A[-2] == 463 and A[:3] == [31, 67, 103] and 142 + 18 == 160 > 150 and 1 + 7 == 8
print('ok: 14 (B), variant 8')
