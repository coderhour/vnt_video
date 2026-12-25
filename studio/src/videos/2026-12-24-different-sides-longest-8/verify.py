"""Verify c1-563: three different whole sides, longest 8. Numbers are derived by brute force, then matched against the narration text."""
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

from itertools import combinations
def pairs(L, eq=False, top=None):  # (short, middle)
    top = top or L - 1
    return [(a, b) for b in range(1, top + 1) for a in range(1, b + (1 if eq else 0)) if a + b > L]
choices = [6, 8, 9, 12, 16]; ci = 2
ok = pairs(8)
brute = [t for t in combinations(range(1, 9), 3) if t[2] == 8 and t[0] + t[1] > 8]
assert len(ok) == len(brute) == choices[ci] == 9
row = lambda L, b: [a for a, m in pairs(L) if m == b]
has('sol1-list', f"it's {lst(row(8, 7), 'or')}. that's {say(len(row(8, 7)))} triangles",
    f"middle side six: the short side is {lst(row(8, 6), 'or')}. that's {say(len(row(8, 6)))} more", f"middle side five: the short side must be {lst(row(8, 5))}")
assert len(row(8, 5)) == 1 and all(row(8, b) == [] for b in range(1, 5)) and 8 - 4 + 1 == 5
has('sol1-answer', ', plus '.join(say(len(row(8, b))) for b in (7, 6, 5)), say(9) + ' triangles')
assert all(8 - b + 1 > b for b in range(1, 5))        # middle side 4 or lower: the short side would be longer than it
has('sol1-list', f'middle side four would need a short side of at least {say(8 - 4 + 1)}')
# solution 2
P = list(combinations(range(1, 8), 2))
flip = lambda p: tuple(sorted(8 - x for x in p))
assert len(P) == 21 == 7 * 6 // 2 and all(flip(p) in P and sum(flip(p)) == 16 - sum(p) and flip(flip(p)) == p for p in P)
assert flip((2, 7)) == (1, 6)
tie = [p for p in P if sum(p) == 8]
has('sol2', ', '.join(f'{say(a)} and {say(b)}' for a, b in tie))
assert len(tie) == 3 and (21 - 3) // 2 == 9 and sum(sum(p) < 8 for p in P) == 9
# traps
e = pairs(8, eq=True); assert len(e) == 12 == choices[3]
has('traps', ', '.join(f'{say(a)} and {say(b)}' for a, b in e if a == b))
f = pairs(8, top=8); assert len(f) == 16 == choices[4] and [a for a, b in f if b == 8] == list(range(1, 8))
assert len([p for p in ok if p[1] >= 6]) == 8 == choices[1] and [p for p in ok if p[1] < 6] == [(4, 5)]
assert len([p for p in ok if sum(p) >= 10]) == 6 == choices[0]
assert {p for p in ok if sum(p) == 9} == {(2, 7), (3, 6), (4, 5)}
# variant
v = pairs(12); assert len(v) == 25 and [len(row(12, b)) for b in (11, 10, 9, 8, 7, 6)] == [9, 7, 5, 3, 1, 0]
assert 12 - 6 + 1 == 7 > 6
assert (row(12, 11)[0], row(12, 11)[-1]) == (2, 10) and (row(12, 10)[0], row(12, 10)[-1]) == (3, 9)
assert all((row(12, b)[0], row(12, b)[-1]) == (13 - b, b - 1) for b in range(7, 12)) and not any(row(12, b) for b in range(1, 7))
has('variant-answer', ' plus '.join(say(len(row(12, b))) for b in range(11, 6, -1)), f'middle side six would need a short side of {say(13 - 6)}')
has('variant-answer', say(len(v)) + ' triangles')
# figure off-scale
import math
s1, s2 = math.hypot(380, 370) / 110, math.hypot(500, 370) / 110
assert abs(s1 - round(s1)) > .1 and abs(s2 - round(s2)) > .1
print('ok: 9 (C), variant 25; figure sides', round(s1, 2), round(s2, 2))
