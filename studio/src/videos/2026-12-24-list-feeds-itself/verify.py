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

CH = [480, 484, 488, 492, 500]; CI = 2
def seq(a, n):
    L = [a]
    while len(L) < n: L.append(L[-1] + L[-1] % 10)
    return L
A = seq(1, 400); at = lambda k: A[k - 1]; words = lambda xs: ', '.join(map(W, xs))
assert at(100) == CH[CI] == 488
said('question', words(A[:6]), *CH); said('loop', words(A[5:10])); assert A[4] == 16 and A[5] == 22
assert [x % 10 for x in A[1:]] == ([2, 4, 8, 6] * 100)[:399] and 2 + 4 + 8 + 6 == 20
assert all(A[i + 4] - A[i] == 20 for i in range(1, 390)) and all(x % 10 != 1 for x in A[1:])
said('loop', words([A[1], A[5], A[9]]))
assert 100 - 2 == 98 == 24 * 4 + 2 and 24 * 20 == 480 and at(98) == 482 and at(99) == 484 and 484 % 10 == 4
said('jump', 98, 24, 480, 482, 484, 488); unsaid(['intro', 'asked', 'try1', 'loop'], 488)
assert (at(4), at(8), at(12)) == (8, 28, 48) and 100 == 25 * 4 and 8 + 24 * 20 == 488
said('sol2', 8, 28, 48, 25, 24, 488)
# traps
assert at(99) == CH[1] and 24 * 20 == CH[0] and 98 * 5 + 2 == CH[3] and 20 == 4 * 5 and at(101) == 496 and 492 not in A
assert 25 * 20 == CH[4] and all(x % 10 for x in A)
said('traps', 480, 484, 488, 492, 496, 500, 98, 25)
# variant
B = seq(9, 60); assert B[:6] == [9, 18, 26, 32, 34, 38] and [x % 10 for x in B[1:9]] == [8, 6, 2, 4] * 2
assert 50 - 2 == 48 == 12 * 4 and 12 * 20 == 240 and B[49] == 258 == 18 + 240
said('variant-answer', words(B[1:6]), 48, 12, 240, 258); unsaid(['variant', 'try2'], 258)
print('ok: 488 (C), variant 258')
