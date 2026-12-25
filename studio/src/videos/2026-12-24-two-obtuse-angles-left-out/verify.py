"""c1-130: convex polygon, all angles but two sum to 1500, the two are equal and obtuse. Sides? -> 12 (C). Variant 1200 -> 10."""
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
CHOICES = [10, 11, 12, 13, 14]

def solve(rest):
    """every (n, x): (n-2)*180 = rest + 2x, 90 < x < 180, and the other n-2 angles can all be under 180"""
    return [(n, x) for n in range(3, 400) for x in [((n - 2) * 180 - rest) / 2]
            if 90 < x < 180 and 0 < rest / (n - 2) < 180]

assert solve(1500) == [(12, 150)] and CHOICES.index(12) == 2
# a real example: the other ten angles average 150, so the regular 12-gon does it; outside turns close the lap
assert 1500 / 10 == 150 and 12 * (180 - 150) == 360
said('question', 3, 1500); said('question', 5, *CHOICES)
lo, hi = 1500 + 2 * 90, 1500 + 2 * 180
said('sol1', 4, 90, 180); said('sol1', 5, 180, 360); said('sol1', 6, lo, hi)
said('sol1', 7, 9, 9 * 180); assert 9 * 180 < lo
said('sol1', 8, 10, 10 * 180, 11, 11 * 180); assert lo < 10 * 180 < hi < 11 * 180
assert [k for k in range(1, 100) if lo < 180 * k < hi] == [10]
said('sol1', 9, 10); said('sol1', 10, 12); said('sol1', 11, 1800 - 1500, 150)
# solution 2
full, left = divmod(1500, 180)
assert (full, left) == (8, 60)
said('sol2', 2, full, full * 180, left); said('sol2', 3, 180 - left, (180 - left) // 2)
said('sol2', 4, 10, 120, 180, 300); said('sol2', 5, 150, (11 * 180 - 1500) // 2); said('sol2', 6, 10, 12)
assert (11 * 180 - 1500) / 2 == 240 > 180
# traps: the pair of angles each choice would force
each = {n: ((n - 2) * 180 - 1500) / 2 for n in CHOICES}
assert each == {10: -30, 11: 60, 12: 150, 13: 240, 14: 330}
said('traps', 1, 10); said('traps', 2, 11, 9); said('traps', 3, 60); said('traps', 4, 13, 11, 240); said('traps', 5, 14, 330)
assert min(k for k in range(100) if 180 * k > 1500) == 9
# variant
assert solve(1200) == [(10, 120)]
lo, hi = 1200 + 180, 1200 + 360
assert [k for k in range(100) if lo < 180 * k < hi] == [8]
said('variant', 1, 1200); said('variant-answer', 1, 180, 360); said('variant-answer', 2, lo, hi); said('variant-answer', 3, 8, 1440)
said('variant-answer', 5, 10); said('variant-answer', 6, 240, 120)
assert 1200 / 8 < 180
# figure before the pause: only 4 corners visible, the two missing angles drawn at 115, not 150
assert nearest(4, CHOICES) != 12
drawn_n = 360 / (180 - 115)
assert nearest(drawn_n, CHOICES) != 12
print('OK 12 (C), variant 10')
