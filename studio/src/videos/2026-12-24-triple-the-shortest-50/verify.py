"""Verify c1-570: whole sides, perimeter 50, longest = 3 x shortest. Numbers are derived by brute force, then matched against the narration text."""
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

def sols(P):  # brute force over all triangles
    return [(a, b, c) for a in range(1, P) for b in range(a, P) for c in [P - a - b] if c >= b and a + b > c and c == 3 * a]
choices = [5, 6, 7, 8, 10]; ci = 3
assert sols(50) == [(8, 18, 24)] and choices[ci] == 8
has('sol1-answer', lst(sols(50)[0]), f'{say(8)} plus {say(18)} is {say(26)}')
mid = lambda a, P=50: P - 4 * a
for a in (5, 6, 7): assert mid(a) > 3 * a
has('sol1-test', f'the longest is {say(15)}, and fifty minus {say(20)} leaves {say(mid(5))}', f'the longest is {say(18)}, and {say(mid(6))} is left',
    f'the longest is {say(21)}, and {say(mid(7))} is left', f'the longest is {say(27)}, and only {say(mid(9))} is left')
assert mid(7) - 21 == 1 and 9 + mid(9) == 23 < 27
assert all(mid(a) > 3 * a for a in range(1, 8)) and all(mid(a) > mid(a + 1) for a in range(1, 12))
assert all(a + mid(a) <= 3 * a for a in range(9, 13))      # past 12 nothing is left for the middle side
assert mid(12) == 2 and mid(13) < 0
# solution 2
assert [a for a in range(1, 50) if 7 * a >= 50 and 6 * a < 50] == [8] and 7 * 7 == 49 and 6 * 9 == 54
# traps
assert 50 / (1 + 1 + 3) == 10 and mid(10) == 10 and 10 + 10 == 20 < 30
closes = [a for a in range(1, 13) for t in [sorted((a, 3 * a, mid(a)))] if t[0] + t[1] > t[2]]
assert closes == [7, 8] and closes[0] == choices[2]       # check two alone: seven is the first one that closes
has('traps', 'its sides are ' + lst([7, 21, mid(7)]))
assert 7 + 21 > 22 and max(7, 21, mid(7)) == 22
assert 5 + 15 == 20 < 30 and 6 + 18 == 24 < 26
# variant
assert sols(60) == [(9, 24, 27)] and 7 * 8 == 56 and 6 * 10 == 60 and 9 + 24 == 33 > 27
has('variant-answer', lst(sols(60)[0]), f'{say(9)} it is')
# figure 1 : 1.7 : 2.3 closes, and its shortest side is not nearest the answer
s = 50 * 300 / (300 + 510 + 690)
assert 300 + 510 > 690 and min(choices, key=lambda c: abs(c - s)) == 10
print('ok: 8 (D), variant 9')
