"""c1-675: convex polygon, every angle 150 or 100, both used. Sides? -> 7 (C). Variant 160 or 70 -> 9."""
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
CHOICES = [5, 6, 7, 8, 12]

def solve(a, b, both=True):
    """every (sides, #a, #b) whose inside angles add to (n-2)*180"""
    lo = 1 if both else 0
    return [(x + y, x, y) for x in range(lo, 100) for y in range(lo, 100)
            if x + y >= 3 and a * x + b * y == 180 * (x + y - 2)]

assert solve(150, 100) == [(7, 4, 3)] and CHOICES.index(7) == 2
small, big = 180 - 150, 180 - 100
said('question', 3, 150, 100); said('question', 5, *CHOICES)
said('sol1', 2, 180); said('sol1', 3, 150, small); said('sol1', 4, 100, big); said('sol1', 5, 360)
left = {k: 360 - big * k for k in range(1, 6)}
assert [k for k in left if left[k] > 0 and left[k] % small == 0] == [3] and left[4] > 0 > left[5]
said('sol1', 6, 1, left[1]); said('sol1', 7, 2, 2 * big, left[2]); said('sol1', 8, 3, 3 * big, left[3], left[3] // small)
said('sol1', 9, 4, left[4], 5, 5 * big); said('sol1', 10, 3, 4); said('sol1', 11, 7)
# solution 2: start with all 100s, each swap adds 50
short = {n: (n - 2) * 180 - 100 * n for n in CHOICES}
assert short == {5: 40, 6: 120, 7: 200, 8: 280, 12: 600}
said('sol2', 2, 100, 150, 50); said('sol2', 3, 5, 3, 540, 500); said('sol2', 4, short[5], 50)
said('sol2', 5, 6, 720, 600, short[6]); said('sol2', 6, 7, 900, 700, short[7], short[7] // 50); said('sol2', 7, 4, 3, 7)
said('sol2', 8, 8, short[8], 12); assert short[8] % 50 and short[12] == 50 * 12   # 12: no 100 left
assert [n for n in CHOICES if short[n] % 50 == 0 and 0 < short[n] // 50 < n] == [7]
# traps
assert solve(150, 100, both=False) == [(7, 4, 3), (12, 12, 0)] and 12 * small == 360 and short[12] // 50 == 12
said('traps', 1, 12, 150, 30)
assert 3 * small + 3 * big == 330 and 360 / big == 4.5 and 5 * big == 400 and 4 * big + small == 350
said('traps', 3, 6, 3, 330); said('traps', 4, 5, 360, 80); said('traps', 5, 400, 350); said('traps', 6, 8, 1080, 800, short[8])
# variant
assert solve(160, 70) == [(9, 7, 2)] == solve(160, 70, both=True) and 2 * 70 + 7 * 160 == 7 * 180
vl = {k: 360 - 110 * k for k in range(1, 5)}
assert [k for k in vl if vl[k] > 0 and vl[k] % 20 == 0] == [2] and vl[3] > 0 > vl[4]
said('variant', 1, 160, 70); said('variant-answer', 1, 20, 110); said('variant-answer', 2, vl[1]); said('variant-answer', 3, 220, vl[2], 7)
said('variant-answer', 4, vl[3], 4, 2, 7); said('variant-answer', 5, 9)
# figure before the pause: 4 corners visible (two of each size), the rest behind a cloud
assert nearest(4, CHOICES) == 5
print('OK 7 (C), variant 9')
