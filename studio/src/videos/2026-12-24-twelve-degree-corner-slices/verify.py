"""c1-673: regular n-gon, diagonals from one vertex make equal 12 degree angles. Sides? -> 15 (B). Variant 20 -> 9."""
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
import math
CHOICES = [12, 15, 18, 28, 30]

def slices(n):
    """measure the angles at vertex 0 between neighbouring rays, from coordinates"""
    P = [(math.cos(2 * math.pi * k / n), math.sin(2 * math.pi * k / n)) for k in range(n)]
    a = [math.degrees(math.atan2(P[k][1] - P[0][1], P[k][0] - P[0][0])) % 360 for k in range(1, n)]
    return [b - c for c, b in zip(a, a[1:])]

def solve(deg):
    return [n for n in range(4, 200) if all(abs(s - deg) < 1e-6 for s in slices(n))]

assert solve(12) == [15] and CHOICES.index(15) == 1
said('question', 3, 12); said('question', 5, *CHOICES)
S = slices(15)
assert len(S) == 13 and round(sum(S)) == 156 == 13 * 12
assert len(slices(4)) == 2 and len(slices(5)) == 3
for n in range(4, 40):          # both totals, any n
    assert len(slices(n)) == n - 2 and abs(n * sum(slices(n)) - 180 * (n - 2)) < 1e-6
for n in range(4, 40):          # sides not touching vertex 0 = triangles
    assert sum(0 not in (k, (k + 1) % n) for k in range(n)) == n - 2
said('sol1', 2, 2, 3); said('sol1', 4, 12); said('sol1', 7, 180); said('sol1', 9, 12, 180); said('sol1', 10, 180, 12); said('sol1', 11, 15)
said('sol1', 12, 13, 13 * 180, 15, 13 * 180 // 15); said('sol1', 13, 13, 12, 156)
arc = 2 * 12
assert 360 / 15 == arc and 360 // arc == 15
said('sol2', 4, 12, arc); said('sol2', 5, arc, 360); said('sol2', 6, 360, arc, 15)
# traps
assert 360 // 12 == 30 and 30 - 2 == 28 and 180 // 12 + 3 == 18 and 15 - 3 == 12
said('traps', 1, 30, 360, 12); said('traps', 3, 28, 2); said('traps', 4, 18, 15, 3); said('traps', 5, 12)
# variant
assert solve(20) == [9] and 180 // 20 == 9 and 9 * 40 == 360
said('variant', 2, 20); said('variant-answer', 1, 20, 180); said('variant-answer', 3, 9); said('variant-answer', 4, 40, 9, 360)
# figure before the pause: slices drawn 18 degrees wide (would mean 10 sides), 4 visible, the rest behind a cloud
assert solve(18) == [10] and nearest(10, CHOICES) == 12 and nearest(4, CHOICES) == 12
print('OK 15 (B), variant 9')
