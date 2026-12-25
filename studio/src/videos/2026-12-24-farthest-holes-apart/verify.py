"""verify.py for 2026-12-24-farthest-holes-apart (amc_practice_amc8_geometry_template:c1-929).
Everything is computed from a fold model; say() then checks that the narration speaks the computed numbers."""
import json, os, re
from fractions import Fraction as F

bank = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json'))
qs = bank['questions'] if isinstance(bank, dict) else bank
q = next(x for x in qs if x['id'] == 'c1-929')
choices = [int(re.sub(r'\D', '', c)) for c in q['choices']]
ANSWER = choices[q['correct_index']]
TEXT = [l for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))['scenes'] for l in s['lines']]
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()

def w(n):
    n = int(n)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    return ONES[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')

def say(pattern, *nums):
    """Some narration line contains the pattern with the COMPUTED numbers filled in as words."""
    s = pattern.format(*map(w, nums))
    assert any(s.lower() in t.lower() for t in TEXT), 'not spoken: ' + s

say('{}, {}, {}, {}, or {}?', *choices)

from itertools import combinations
def holes(a, b): return [(sx * a, sy * b) for sx in (1, -1) for sy in (1, -1)]     # center of the sheet = (0, 0)
def d2(p, r): return (p[0] - r[0]) ** 2 + (p[1] - r[1]) ** 2
def root(n):
    r = round(n ** 0.5); assert r * r == n; return r
def dists(a, b): return sorted(root(d2(p, r)) for p, r in combinations(holes(a, b), 2))
hs = holes(3, 4); D = dists(3, 4)
assert D == [6, 6, 8, 8, 10, 10] and D[-1] == ANSWER == 10 and q['correct_index'] == 3
assert dists(4, 3) == D and all(abs(x) < 10 and abs(y) < 10 for x, y in hs)                  # which fold is which doesn't matter
assert '3 from the left fold and 4 from the bottom fold' in q['figure']
say('{} plus {}: those two holes are {} apart', 3, 3, D[0]); say('{} plus {} is {}.', 4, 4, D[2]); say('{} wide and {} tall', D[0], D[2])
say("{} squared is {}, and {} squared is {}. Together, that's {}", 6, 36, 8, 64, 36 + 64); assert 6 * 6 == 36 and 8 * 8 == 64 and 10 * 10 == 100
say('{}, choice D', D[-1])
c = {root(d2(p, (0, 0))) for p in hs}; assert c == {5}
say('is {} plus {}, {}', 3 * 3, 4 * 4, 3 * 3 + 4 * 4); say('the hole is {} from the center', *c)
for p, r in combinations(hs, 2):
    if root(d2(p, r)) == 10: assert (p[0] + r[0], p[1] + r[1]) == (0, 0)                     # opposite holes: center is the midpoint
say('{} plus {} is {} again', 5, 5, D[-1])
# traps
assert choices == [5, 3 + 4, D[2], D[-1], D[0] + D[2]]
say('Choice A, {}', 5); say('Choice B, {}', 3 + 4); say('Choice C, {}', D[2]); say('Choice E, {}, adds the two gaps: {} plus {}', D[0] + D[2], D[0], D[2])
# variant
V = dists(5, 12); assert V == [10, 10, 24, 24, 26, 26] and V[-1] not in choices and 12 < 15
say("is {} plus {}, {}. Across the other, it's {} plus {}, {}", 5, 5, V[0], 12, 12, V[2])
say('{} squared is {}. {} squared is {}. Add them: {}', V[0], V[0] ** 2, V[2], V[2] ** 2, V[-1] ** 2); assert V[0] ** 2 + V[2] ** 2 == V[-1] ** 2
say('{} units!', V[-1]); r = root(5 * 5 + 12 * 12); say('{}, {}, {} is a right triangle. {} plus {} is {}', 5, 12, r, r, r, V[-1])
# pre-pause figure (bank proportions): the asked distance isn't drawn. The one hole is 5 from the folds' corner, nearest to a wrong choice
assert min(choices, key=lambda x: abs(x - root(3 * 3 + 4 * 4))) == 5 != ANSWER
for (a, b), V_ in (((3, 4), 10), ((5, 12), 26)):                 # via the center every pair is V_ long; only opposite holes are straight
    for p, r in combinations(holes(a, b), 2):
        opp = (p[0] + r[0], p[1] + r[1]) == (0, 0); cross = p[0] * r[1] - p[1] * r[0]
        assert root(d2(p, (0, 0))) + root(d2(r, (0, 0))) == V_ and opp == (cross == 0) == (root(d2(p, r)) == V_)
say('the path through the center is still {}', 10)
print('ALL OK')
