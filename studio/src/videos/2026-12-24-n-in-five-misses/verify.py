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
from fractions import Fraction as F
CHOICES, CORRECT = [21, 22, 23, 24, 25], 1
said('question', seq(CHOICES, ', or '))
def fits(lo, miss, hi, N=5000): return [n for n in range(N) if lo < F(n, n + miss) < hi]
A, Z, H = F(1, 3), F(5, 6), F(5, 2)
G = fits(A, 5, Z)
assert G == list(range(3, 25)) and len(G) == CHOICES[CORRECT] == 22 == 24 - 3 + 1
said('sol1-count', 'from three up to twenty-four', 'Twenty-two numbers! Choice B')
for n in range(5000):   # each rule on its own, as cleared in the script (true for every n, so the tail is settled)
    assert (A < F(n, n + 5)) == (n + 5 < 3 * n) == (5 < 2 * n) == (n > H)
    assert (F(n, n + 5) < Z) == (6 * n < 5 * n + 25) == (n < 25)
assert F(25, 30) == Z == F(25, 25 + 5)
# solution 2: ins against misses
assert F(1, 1 + 2) == A and F(5, 2) / (F(5, 2) + 5) == A and F(5, 5 + 1) == Z and 5 * 5 == 25
# traps
assert F(2, 6) == A and F(2, 7) < A
trap('C', 23, len([2] + G)); trap('D', 24, max(G)); trap('A', 21, 24 - 3); trap('E', 25, 25)
# variant
V = fits(F(1, 4), 3, F(4, 5))
assert V == list(range(2, 12)) and len(V) == 10 == 11 - 2 + 1 and F(1, 4) == F(1, 1 + 3) and F(12, 15) == F(4, 5)
said('variant-answer', 'starts at two', 'stops at eleven', 'Ten numbers')
print('OK', len(G), 'variant', len(V))
