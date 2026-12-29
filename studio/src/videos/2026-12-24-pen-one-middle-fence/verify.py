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

CH = [400, 414, 416, 450, 625]; CI = 2
def pens(F): return {W_: (F - 3 * W_) // 2 for W_ in range(1, F) if F - 3 * W_ > 0 and (F - 3 * W_) % 2 == 0}
def best(F): return max(w * l for w, l in pens(F).items())
P = pens(100); A = {w: w * l for w, l in P.items()}
assert best(100) == CH[CI] == 416 and [w for w in A if A[w] == 416] == [16] and P[16] == 26
assert all(w % 2 == 0 for w in P)
said('sol1-list', 10, 30, 70, P[10], A[10], P[12], A[12], P[14], A[14])
said('sol1-peak', P[16], 2 * P[16], 3 * 14, P[18], 2 * P[18], 3 * 16, A[16])
unsaid(['intro', 'question', 'asked', 'sol1-list'], 416)
ws = sorted(P); gains = [2 * P[b] for a, b in zip(ws, ws[1:])]; losses = [3 * a for a in ws[:-1]]
for i, (a, b) in enumerate(zip(ws, ws[1:])):
    assert b == a + 2 and P[b] == P[a] - 3 and A[b] - A[a] == gains[i] - losses[i]
    assert (A[b] > A[a]) == (b <= 16)                       # climbs to 16, then only falls
assert gains == sorted(gains, reverse=True) and losses == sorted(losses)
assert A[16] - A[14] == 10 and A[18] - A[16] == -2
# solution 2
assert all(3 * w * 2 * l == 6 * w * l and 3 * w + 2 * l == 100 for w, l in P.items())
assert max(x * (100 - x) for x in range(101)) == 2500 and 48 * 52 == 2500 - 4 == 2496 == 6 * 416
assert min(range(6, 100, 6), key=lambda m: abs(m - 50)) == 48 and abs(54 - 50) > 2
said('sol2', 48, 52, 2496, 416, 'two thousand five hundred')
# traps
assert A[20] == 400 and P[20] == 20; assert A[18] == 414 and P[18] == 23
assert 6 * 450 == 2700 > 2500; assert 25 * 25 == 625 and 4 * 25 == 100
said('traps', 400, 414, 23, 450, 625, 'two thousand seven hundred')
# variant
Q = pens(70); assert best(70) == 204 == 12 * 17 and Q[12] == 17 and 3 * 12 == 36 and 2 * 17 == 34
assert min(range(6, 70, 6), key=lambda m: abs(m - 35)) == 36
assert [w for w in Q if w * Q[w] == 204] == [12] and all(w % 2 == 0 for w in Q)
said('variant-answer', 35, 36, 12, 34, 17, 204); unsaid(['variant', 'try2'], 204)
# off-scale figures in brief.md: a kid who measures L / W = 744 / 310 and uses the fence total lands nearest 400, not 416
for F, a in ((100, 416), (70, 204)):
    r = 744 / 310; w = F / (2 * r + 3); est = r * w * w
    if F == 100: assert min(CH, key=lambda c: abs(c - est)) == 400, est
assert 728 * 16 == 448 * 26 and 714 * 12 == 504 * 17      # true-scale figures
print('ok: 416 (C), variant 204')
assert abs(520 / 217 - 744 / 310) < 0.01 and abs(480 / 200 - 744 / 310) < 0.04      # the drawn off-scale figures keep F1's shape
# every true-scale pen in Composition.tsx: the drawn sides match the stated sides, and its fence adds up to the total
SRC = open(HERE + '/Composition.tsx').read()
big = {(int(w), int(h)) for w, h in re.findall(r'<Pen x=\{160\} y=\{2\d0\} w=\{(\d+)\} h=\{(\d+)\}', SRC)}
assert big == {(728, 448), (714, 504)} and 728 == 28 * 26 and 448 == 28 * 16 and 714 == 42 * 17 and 504 == 42 * 12
assert 3 * 16 + 2 * 26 == 100 and 3 * 12 + 2 * 17 == 70
traps = [(int(w), int(l)) for w, l in re.findall(r'<TrapPen [^>]*?Wm=\{(\d+)\} Lm=\{(\d+)\} u=\{TU\}', SRC)]
assert traps == [(20, 20), (18, 23), (25, 25)] and all(3 * w + 2 * l == 100 for w, l in traps[:2]) and 3 * 25 + 2 * 25 == 125 > 100
strips = [(int(w), int(l)) for w, l in re.findall(r'<Strips W0=\{(\d+)\} L1=\{(\d+)\}', SRC)]
assert strips == [(14, 26), (16, 23)] and all(P[w] - 3 == l and P[w + 2] == l for w, l in strips)
rows = [(int(w), int(l)) for w, l in re.findall(r"w: \[\['(\d+)', .*?l: \[\['(\d+)'", SRC)]
assert len(rows) == 8 and all(P[w] == l for w, l in rows)
print('ok: drawn pens')
