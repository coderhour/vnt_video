"""Verify c1-561: isosceles, whole sides, perimeter 35, equal sides longer than the base. Numbers are derived by brute force, then matched against the narration text."""
import json, os
D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
S = {s['id']: s['lines'] for s in D['scenes']}
W = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
def say(n):
    if n < 20: return W[n]
    if n < 100: return 'twenty thirty forty fifty sixty seventy eighty ninety'.split()[n // 10 - 2] + ('-' + W[n % 10] if n % 10 else '')
    return W[n // 100] + ' hundred' + (' ' + say(n % 100) if n % 100 else '')
def lst(v, j='and'):
    v = [say(x) for x in v]
    return v[0] if len(v) == 1 else ', '.join(v[:-1]) + f' {j} ' + v[-1]
def has(scene, *parts):  # phrase (built from computed numbers) is spoken in that scene
    text = ' '.join(S[scene]).lower()
    for p in parts: assert p.lower() in text, (scene, p)

def legs(P, rule): return [a for a in range(1, P) for b in [P - 2 * a] if b >= 1 and rule(a, b)]
choices = [5, 6, 8, 9, 17]; ci = 1
ok = legs(35, lambda a, b: a > b and 2 * a > b)
# independent count over all triples
from itertools import product
tri = {tuple(sorted((a, b, 35 - a - b))) for a, b in product(range(1, 35), repeat=2) if 35 - a - b > 0}
good = [t for t in tri if t[0] + t[1] > t[2] and t[1] == t[2] and t[0] < t[1]]
assert len(ok) == len(good) == choices[ci] == 6
assert legs(35, lambda a, b: a > b) == ok              # closing is automatic
has('sol1-answer', lst(ok), say(len(ok)) + ' triangles')
has('sol1-start', f'two legs of {say(18)} make {say(36)}', f'the longest legs are {say(max(ok))}', f'make {say(34)}, and the base is {say(35 - 34)}')
for a in range(11, 17): has('sol1-list', f'legs of {say(a)}: the base is {say(35 - 2 * a)}')
assert 35 - 2 * 11 > 11 and 35 - 2 * 12 < 12
# solution 2
lo = min(a for a in range(1, 40) if 3 * a > 35); hi = max(a for a in range(1, 40) if 2 * a < 35)
assert (lo, hi) == (min(ok), max(ok)) and hi - lo + 1 == 6
has('sol2', f'three elevens make only {say(33)}, but three twelves make {say(36)}', f'at least {say(lo)}', f'at most {say(hi)}')
# traps
close = legs(35, lambda a, b: 2 * a > b)
assert len(close) == 9 == choices[3]
extra = [a for a in close if a not in ok]
has('traps', 'legs of ' + lst(extra), 'bases are ' + lst([35 - 2 * a for a in extra]))
assert max(close) - min(close) == 8 == choices[2] and min(close) == 9
assert len(legs(35, lambda a, b: True)) == 17 == choices[4] and 35 - 2 * 1 == 33
assert hi - lo == 5 == choices[0]
has('traps', f'did {say(max(close))} minus {say(min(close))} without adding one', f'every leg from one to {say(17)}', f'legs of one would leave a base of {say(35 - 2)}', f'did {say(hi)} minus {say(lo)}')
assert 1 + 1 < 33
# variant
v = legs(41, lambda a, b: a > b)
assert v == list(range(14, 21)) and 3 * 13 == 39 and 3 * 14 == 42 and 2 * 20 == 40
has('variant-answer', f'three {say(13)}s make only {say(3 * 13)}. and three {say(14)}s make {say(3 * 14)}', f'two twenties make {say(2 * 20)}', f'from {say(v[0])} to {say(v[-1])}', say(len(v)) + ' triangles')
# figure: legs 420 px, base 300 px is not one of the counted shapes
r = 300 / (150 ** 2 + 392 ** 2) ** .5
assert all(abs(r - (35 - 2 * a) / a) > .01 for a in ok)
print('ok: 6 (B), variant', len(v))
