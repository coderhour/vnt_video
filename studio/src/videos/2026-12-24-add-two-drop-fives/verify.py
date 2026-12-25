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

CH = [160, 199, 200, 201, 250]; CI = 2
def seq(a, b, n):
    L = [a, b]
    while len(L) < n: L.append((L[-1] + L[-2]) % 5)
    return L
A = seq(1, 2, 400); ans = sum(A[:100]); assert ans == CH[CI] == 200
words = lambda xs: ', '.join(W(x) for x in xs)
said('question', *CH); said('sol1-list', words(A[:3]) + ', then ' + W(A[3]), words(A[10:20]))
assert A[:10] == [1, 2, 3, 0, 3, 3, 1, 4, 0, 4] and A[20:22] == A[:2]
assert all(A[i] == A[i + 20] for i in range(380)) and not any(A[p:p + 2] == A[:2] for p in range(1, 20))
assert (sum(A[:10]), sum(A[10:20]), sum(A[:20])) == (21, 19, 40) and 100 == 5 * 20
said('sol1-sum', 21, 19, 40, 200); unsaid(['intro', 'asked', 'try1', 'sol1-list'], 200)
col = [A[i] + A[i + 10] for i in range(10)]
assert set(col) == {0, 5} and col.count(0) == 2 and col.count(5) == 8 and list(zip(A[:4], A[10:14])) == [(1, 4), (2, 3), (3, 2), (0, 0)]
assert all(A[i] == A[i + 10] == 0 for i in range(10) if col[i] == 0)
# column argument: two columns that are multiples of 5 force the next one, for any remainders 0..4
R = range(5)
assert all(((a + b) % 5 + (c + d) % 5) in (0, 5) for a in R for b in R for c in R for d in R if (a + c) % 5 == 0 and (b + d) % 5 == 0)
assert col[0] == col[1] == 5 and all((col[i] + col[i + 1] - col[i + 2]) % 5 == 0 for i in range(8))
# traps
assert sum(A[1:100]) == CH[1] and A[0] == 1 and sum(A[:101]) == CH[3] and A[100] == 1
assert 4 * 40 == CH[0] == sum(A[:80]) and [A[:20].count(d) for d in R] == [4] * 5
assert (1 + 2 + 3 + 4) * 100 == CH[4] * 4 and sum(A[:20]) == 2 * 20
said('traps', 160, 199, 201, 250, 80)
# variant
B = seq(1, 3, 200); v = sum(B[:50]); assert v == 124 and B[:6] == [1, 3, 4, 2, 1, 3]
assert all(B[i] == B[i + 4] for i in range(190)) and sum(B[:4]) == 10 and divmod(50, 4) == (12, 2) and B[48:50] == [1, 3] and 12 * 10 + 4 == v
said('variant-answer', 12, 120, 124); unsaid(['variant', 'try2'], 124)
print('ok: 200 (C), variant 124')
