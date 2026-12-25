"""c2-398: all but one interior angle of a convex polygon sum to 1990. Missing angle? -> 170 (D). Variant 1340 -> 100."""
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
CHOICES = [10, 110, 150, 170, 190]

def solve(s):
    """every (n, x): (n-2)*180 = s + x, 0 < x < 180, the other n-1 angles averaging under 180"""
    return [(n, x) for n in range(3, 400) for x in range(1, 180) if (n - 2) * 180 == s + x and s < 180 * (n - 1)]

assert solve(1990) == [(14, 170)] and CHOICES.index(170) == 3
# a real one exists: the other 13 corners turn 350 in all (each about 27), the last turns 10
assert 13 * 180 - 1990 == 350 and 350 / 13 < 180 and 350 + 10 == 360
said('question', 4, 1990); said('question', 5, *CHOICES)
said('sol1', 2, 3, 4, 180); said('sol1', 4, 10, 1800, 11, 1980); assert 11 * 180 == 1980 < 1990 < 12 * 180 == 2160
said('sol1', 6, 12, 2160, 1990); said('sol1', 8, 2160 - 1990)
said('sol1', 9, 13 * 180); said('sol1', 10, 13 * 180 - 1990)
assert all(180 * k - 1990 >= 350 for k in range(13, 200))
# solution 2: turns of the corners Maria used must lie strictly between 180 and 360
turn = {k: 180 * k - 1990 for k in range(12, 15)}
assert [k for k in range(3, 100) if 180 < 180 * k - 1990 < 360] == [13]
said('sol2', 4, 13, 180, 13 * 180); said('sol2', 5, 1990, turn[13]); said('sol2', 6, 360 - turn[13], 180 - (360 - turn[13]))
said('sol2', 7, 12, turn[12], 14, turn[14]); assert turn[12] < 180 and turn[14] > 360
# traps
assert 1990 - 11 * 180 == 10 and 180 + 10 == 190 and 10 * 180 / 12 == 150 and (1990 + 110) % 180 != 0
said('traps', 1, 10, 11); said('traps', 2, 190, 10, 180); said('traps', 4, 150, 12); said('traps', 6, 110, 1990 + 110)
assert [c for c in CHOICES if (1990 + c) % 180 == 0] == [170]
# variant
assert solve(1340) == [(10, 100)]
said('variant', 2, 1340); said('variant-answer', 1, 7, 7 * 180); said('variant-answer', 2, 8, 8 * 180); said('variant-answer', 3, 100)
said('variant-answer', 4, 9 * 180 - 1340)
# figure before the pause: the skipped corner is drawn 120 wide, 4 corners visible
assert nearest(120, CHOICES) == 110
print('OK 170 (D), variant 100')
