import json, os
SCRIPT = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
SC = {s['id']: ' '.join(s['lines']).lower() for s in SCRIPT['scenes']}
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split()
def say(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    return ONES[n // 100] + ' hundred' + (' ' + say(n % 100) if n % 100 else '')
def seq(L, last=', '): return ', '.join(map(say, L[:-1])) + last + say(L[-1])
def said(scene, *parts):
    """the scene's spoken text contains each part; an int is turned into words"""
    for p in parts:
        p = say(p) if isinstance(p, int) else p
        assert p.lower() in SC[scene], (scene, p)
def trap(letter, value, story):
    """the story's result is this wrong choice, and the script names it"""
    i = 'ABCDE'.index(letter)
    assert CHOICES[i] == value == story and i != CORRECT, (letter, value, story)
    said('traps', f'choice {letter}, {say(value)}')
from math import lcm
CHOICES, CORRECT = [8, 16, 17, 33, 34], 2
said('question', seq(CHOICES, ', or '))
G = [n for n in range(1, 501) if n % 6 == 5 and n % 10 == 7]
assert len(G) == CHOICES[CORRECT] == 17 and G == list(range(17, 501, 30)) and G[-1] == 497 and lcm(6, 10) == 30
said('sol1-count', 'Seventeen numbers! Choice C', seq(G[:3]))
ends7 = [n for n in range(1, 48) if n % 10 == 7]
said('sol1-first', seq(ends7)); assert [n % 6 for n in ends7] == [1, 5, 3, 1, 5] and 17 == 2 * 6 + 5
assert 30 == 5 * 6 == 3 * 10 and 16 * 30 == 480 and 480 + 17 == 497 and 497 + 30 == 527 > 500
said('sol1-count', 480, 497, 527)
# solution 2
assert [n for n in range(1, 31) if n % 10 == 7] == [7, 17, 27]
for b in range(16): assert len([n for n in G if 30 * b < n <= 30 * b + 30]) == 1
assert 500 - 480 == 20 and [n for n in G if n > 480] == [497]
# traps
trap('B', 16, len(G[:-1])); assert (G[-1] - G[0]) // 30 == 16
trap('A', 8, 500 // (6 * 10))
trap('D', 33, len(range(17, 498, 15))); assert range(17, 498, 15)[-1] == 497 and 17 + 15 == 32
trap('E', 34, len(range(2, 498, 15))); assert range(2, 498, 15)[1] == 17 and 2 % 6 == 2 % 10 == 2
# variant
V = [n for n in range(1, 301) if n % 8 == 3 and n % 6 == 1]
assert V == list(range(19, 301, 24)) and len(V) == 12 and lcm(8, 6) == 24 and V[-1] == 283 == 19 + 11 * 24 and 11 * 24 == 264 and 283 + 24 == 307
assert [n for n in range(1, 25) if n % 8 == 3] == [3, 11, 19] and [n % 6 for n in (3, 11, 19)] == [3, 5, 1]
said('variant-answer', seq([3, 11, 19]), 264, 283, 307, 'Twelve numbers')
assert SC['variant-answer'].count('twelve') == 1
print('OK', len(G), 'variant', len(V))
