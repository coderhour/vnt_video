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

CH = [492, 494, 496, 498, 500]; CI = 1
def seq(a, n):
    L = [a]
    while len(L) < n: L.append(L[-1] + L[-1] % 10)
    return L
A = seq(3, 400); at = lambda k: A[k - 1]
assert A[:5] == [3, 6, 12, 14, 18] and at(100) == CH[CI] == 494
assert A[2:10] == [12, 14, 18, 26, 32, 34, 38, 46] and at(11) == 52
said('question', *A[:5]); said('loop', *A[4:11]); said('loop', 'two, four, eight, six, then two, four, eight, six')
assert [x % 10 for x in A[2:]] == ([2, 4, 8, 6] * 100)[:398] and 2 + 4 + 8 + 6 == 20
assert all(A[i + 4] - A[i] == 20 for i in range(2, 390))
assert at(3) == 12 and 100 - 3 == 97 == 24 * 4 + 1 and 24 * 20 == 480 and 12 + 480 == 492 == at(99)
said('jump', 97, 24, 480, 492, 494); unsaid(['intro', 'question', 'asked', 'loop'], 494)
assert (at(4), at(8), at(12)) == (14, 34, 54) and 100 // 4 == 25 and 14 + 24 * 20 == 494
said('sol2', 14, 34, 54, 24, 494)
assert at(99) == 492 and at(101) == 498 and 496 not in A and 5 * 100 == 500 and (2 + 4 + 8 + 6) / 4 == 5 and all(x % 10 for x in A)
said('traps', *CH)
B = seq(7, 60); assert B[:6] == [7, 14, 18, 26, 32, 34] and [x % 10 for x in B[1:9]] == [4, 8, 6, 2] * 2
assert B[1] == 14 and 40 - 2 == 38 == 9 * 4 + 2 and 9 * 20 == 180 and B[37] == 194 and B[38] == 198 and B[39] == 206
said('variant-answer', *B[:6]); said('variant-answer', 38, 9, 180, 194, 198, 206); unsaid(['variant', 'try2'], 206)
print('ok: 494 (B), variant 206')
