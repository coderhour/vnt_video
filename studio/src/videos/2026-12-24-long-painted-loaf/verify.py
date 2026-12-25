"""c1-782: 2 x 2 x n box painted and cut, 40 cubes with exactly two painted faces. Total? -> 48 (D). Variant 64 -> 72."""
import json, os
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
LINES = {s['id']: s['lines'] for s in N['scenes']}
ONES = ('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen '
        'seventeen eighteen nineteen').split()
TENS = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split()

def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
    return w(n // 1000) + ' thousand' + (' ' + w(n % 1000) if n % 1000 else '')

def said(scene, line, *nums):
    """The 1-based line of the scene really says these computed numbers."""
    t = LINES[scene][line - 1].lower()
    for n in nums:
        assert w(n) in t, (scene, line, n, t)

def nearest(x, choices):
    return min(choices, key=lambda c: abs(c - x))
from collections import Counter
from itertools import product
CHOICES = [36, 40, 44, 48, 52]

def paint(n, a=2, b=2):
    """number of painted faces -> how many unit cubes, and the same per slice"""
    per = [Counter((x == 0) + (x == a - 1) + (y == 0) + (y == b - 1) + (z == 0) + (z == n - 1)
                   for x, y in product(range(a), range(b))) for z in range(n)]
    return sum(per, Counter()), per

def solve(two):
    return [n for n in range(1, 300) if paint(n)[0][2] == two]

assert solve(40) == [12] and CHOICES.index(4 * 12) == 3
tot, per = paint(12)
assert tot == {2: 40, 3: 8}                                    # nothing hidden, no other kind
assert per[0] == per[-1] == {3: 4} and all(p == {2: 4} for p in per[1:-1]) and len(per[1:-1]) == 10
said('question', 2, 2, 6); said('question', 3, 40, 2); said('question', 5, *CHOICES)
said('sol1', 1, 2, 4); said('sol1', 3, 2, 6 - 2); said('sol1', 4, 2, 4); said('sol1', 5, 3); said('sol1', 6, 40, 4, 40 // 4)
said('sol1', 7, 2, 10 + 2); said('sol1', 8, 12, 4); said('sol1', 9, 48)
said('sol2', 3, 3, tot[3]); said('sol2', 4, 2, tot[2]); said('sol2', 5, 40, 8, 48)
# traps
assert 4 * (10 + 1) == 44 and 40 - 4 == 36 < 40 and 52 // 4 == 13 and paint(13)[0][2] == 44 == 4 * 11
said('traps', 1, 40, 2, 8); said('traps', 2, 44, 1); said('traps', 3, 36, 4); said('traps', 4, 40); said('traps', 5, 52, 13, 11); said('traps', 6, 11, 4, 44, 40)
# variant
assert solve(64) == [18] and 4 * 18 == 72 == 64 + 8
said('variant', 2, 64); said('variant-answer', 1, 4, 64, 16); said('variant-answer', 2, 18); said('variant-answer', 4, 72); said('variant-answer', 5, 64, 8, 72)
# figure before the pause: plain box, length 5 x its width with no grid -> would read as n = 10, 40 cubes (choice B)
assert nearest(4 * (5 * 2), CHOICES) == 40
# n = 1 has cubes with 4 painted faces and none with 2, so it cannot fit the question
assert paint(1)[0] == {4: 4}
print('OK 48 (D), variant 72')
