"""c1-655: 3 quarters, 5 dimes, 2 nickels, different exact amounts. Answer 27 (C). Variant (2Q, 3D, 1N): 17."""
import json, os
from itertools import product, combinations
_n = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
SC = {s['id']: ' '.join(s['lines']).lower() for s in _n['scenes']}
ORDER = [s['id'] for s in _n['scenes']]
U = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TT = '. . twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n < 20: return U[n]
    if n < 100: return TT[n // 10] + ('-' + U[n % 10] if n % 10 else '')
    return U[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
def said(scene, text):
    """the spoken scene contains this text, built from computed numbers"""
    assert text.lower() in SC[scene], (scene, text)
def ls(xs, sep=', ', last=None):
    xs = [w(x) for x in xs]
    return sep.join(xs) if last is None else sep.join(xs[:-1]) + last + xs[-1]
def hidden(n, scenes, phrase):
    for s in scenes: assert phrase.lower() not in SC[s], ('leak', s, n)
CH = [24, 26, 27, 28, 71]
def amounts(q, d, n): return sorted({25 * a + 10 * b + 5 * c for a in range(q + 1) for b in range(d + 1) for c in range(n + 1)})
A = amounts(3, 5, 2); ans = len(A) - 1
assert A[0] == 0 and ans == 27 == CH[2] and A[1:] == list(range(5, 136, 5)) and 3 + 5 + 2 == 10
said('question', ls(CH, last=', or '))
hidden(27, ORDER[ORDER.index('asked'):ORDER.index('sol1-quarters')], 'twenty-seven')
# solution 1
assert [10 * k for k in range(1, 6)] == [10, 20, 30, 40, 50]; said('sol1-small', ls([10, 20, 30, 40, 50], last=' or '))
assert [10 * k + 5 for k in range(6)] == [5, 15, 25, 35, 45, 55] and 50 + 10 == 60
small = amounts(0, 5, 2); assert small == list(range(0, 61, 5))
st = [(25 * k, 25 * k + 60) for k in range(4)]
assert st == [(0, 60), (25, 85), (50, 110), (75, 135)] and all(b[0] <= a[1] + 5 for a, b in zip(st, st[1:]))
said('sol1-quarters', f'{w(50)} to {w(110)}'); said('sol1-quarters', f'{w(75)} to {w(135)}')
# solution 2: keep k, pay 135 - k
T = 75 + 50 + 10; assert T == 135 and T // 5 == 27
pay = {T - k for k in small if k}; assert pay == set(range(75, 131, 5))
left = sorted(set(A[1:]) - set(small) - pay - {T}); assert left == [65, 70] == [25 + 40, 25 + 45]
said('sol2', 'only ' + ls(left, last=' and '))
# traps
assert 4 * 6 * 3 == 72 and 72 - 1 == 71 == CH[4]
assert len(A) == 28 == CH[3] and ans - 1 == 26 == CH[1] and 4 * 6 == 24 == CH[0]
# variant
B = amounts(2, 3, 1); assert len(B) - 1 == 17 and B == list(range(0, 86, 5)) and 85 // 5 == 17
assert amounts(0, 3, 1) == list(range(0, 36, 5)) and [(25 * k, 25 * k + 35) for k in (1, 2)] == [(25, 60), (50, 85)]
assert all(c % 5 == 0 for c in (25, 10, 5)); said('sol1-quarters', 'every coin is worth a multiple of five')
said('variant-answer', f'{w(25)} to {w(60)}'); said('variant-answer', f'{w(50)} to {w(85)}'); hidden(17, ['variant', 'try2'], 'seventeen')
print('OK')
