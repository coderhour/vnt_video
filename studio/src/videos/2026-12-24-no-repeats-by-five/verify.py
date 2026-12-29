"""c2-270: three-digit multiples of 5 with three different digits. Answer 136 (B). Variant (between 400 and 1000): 88."""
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
CH = [128, 136, 144, 152, 180]
ok = lambda n: len(set(str(n))) == 3
M = range(100, 1000, 5); G = [n for n in M if ok(n)]; ans = len(G)
assert ans == 136 == CH[1]
said('question', ', '.join(map(w, CH[:4])) + ', or ' + w(CH[4]))
assert 235 in G and 225 % 5 == 0 and 225 not in G and 520 in G
hidden(136, ORDER[ORDER.index('asked'):ORDER.index('sol1-five')], w(136))
# solution 1: by last digit
z = [n for n in G if n % 10 == 0]; f = [n for n in G if n % 10 == 5]
assert len(z) == 9 * 8 == 72 and len(f) == 8 * 8 == 64 and 72 + 64 == ans
assert {n // 100 for n in z} == set(range(1, 10)) and {n // 100 for n in f} == set(range(1, 10)) - {5}
assert all(sum(n // 100 == h for n in z) == 8 for h in range(1, 10)) and all(sum(n // 100 == h for n in f) == 8 for h in range(1, 10) if h != 5)
said('sol1-five', f'{w(72)} plus {w(64)}')
# solution 2: by first digit
a = [n for n in G if n // 100 != 5]; b = [n for n in G if n // 100 == 5]
assert len(a) == 8 * 2 * 8 == 128 and len(b) == 8 and all(n % 10 == 0 for n in b)
# traps
assert len(a) == CH[0] and 72 + 72 == 144 == CH[2]
m = [n for n in M if n % 10 == 5 and n // 100 != 5]     # middle digit free before a five
assert len(m) == 80 == 8 * 10 and 225 in m and 80 + 72 == 152 == CH[3]
assert sum(n // 10 % 10 != 5 for n in m) == 8 * 9 == 72 != 80     # forgetting only one of the middle digit's two rules is not trap D
said('traps', w(152) + " is what you'd get if the middle digit could be anything in the second case")
assert len(M) == 180 == CH[4]
# variant
V = [n for n in G if 400 < n < 1000]
assert len(V) == 88 and sum(n % 10 == 0 for n in V) == 6 * 8 == 48 and sum(n % 10 == 5 for n in V) == 5 * 8 == 40
said('traps', 'eight times ten, plus ' + w(72)); said('traps', w(72) + ' plus ' + w(72)); hidden(88, ['variant', 'try2'], w(88))
print('OK')
