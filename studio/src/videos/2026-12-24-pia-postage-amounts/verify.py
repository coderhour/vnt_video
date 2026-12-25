"""c1-630: four 5c and three 8c stamps, different totals with one or more stamps. Answer 19 (E). Variant (five 3c, two 6c): 9."""
import json, os
from itertools import product, combinations
_n = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
SC = {s['id']: ' '.join(s['lines']).lower() for s in _n['scenes']}
ORDER = [s['id'] for s in _n['scenes']]
U = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TT = '. . twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n < 20: return U[n]
    if n < 100: return TT[n // 10] + ('-' + U[n % 10] if n % 10 else '')
    return U[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
def said(scene, text):
    """the spoken scene contains this text, built from computed numbers"""
    assert text.lower() in SC[scene], (scene, text)
def ls(xs, sep=', ', last=None):
    xs = [w(x) for x in xs]
    return sep.join(xs) if last is None else sep.join(xs[:-1]) + last + xs[-1]
def hidden(n, scenes, phrase):
    for s in scenes: assert phrase.lower() not in SC[s], ('leak', s, n)
CH = [7, 12, 17, 18, 19]
grid = [[5 * f + 8 * e for f in range(5)] for e in range(4)]
flat = [x for r in grid for x in r]
ans = len({x for x in flat if x})
assert ans == 19 == CH[4] and len(flat) == 20 == len(set(flat))
said('question', ls(CH, last=', or '))
said('asked', 'a five and an eight make ' + w(13)); assert 5 + 8 == 13
# table rows as spoken
for r in grid: said('sol1-fill', ls(r))
ends = [sorted({x % 10 for x in r}) for r in grid]
assert ends == [[0, 5], [3, 8], [1, 6], [4, 9]] and len({d for e in ends for d in e}) == 8
said('sol1-count', 'zeros and fives, then threes and eights, then ones and sixes, then fours and nines')
said('sol1-count', 'four rows of five boxes make twenty')
hidden(19, ORDER[ORDER.index('asked'):ORDER.index('sol1-count')], 'nineteen')
# solution 2: extra eights are never worth a multiple of five
extra = [8 * k for k in range(1, 4)]
assert all(x % 5 for x in extra); said('sol2', ls(extra, last=' or '))
assert 5 * 4 - 1 == ans
# traps
one_kind = len([1 for f, e in product(range(5), range(4)) if (f == 0) != (e == 0)])
both = len([1 for f, e in product(range(5), range(4)) if f and e])
assert one_kind == 4 + 3 == CH[0] and both == 4 * 3 == CH[1]
assert ans - 1 == CH[3] and ans - 2 == CH[2]       # one / two pairs believed equal
# variant
mix = [3 * a + 6 * b for a, b in product(range(6), range(3))]
v = sorted({x for x in mix if x})
assert len(v) == 9 and v == list(range(3, 28, 3)) and len(mix) == 18 and max(v) == 15 + 12 == 27 and 27 // 3 == 9
assert {3 * a for a in range(1, 6)} == set(range(3, 16, 3))
assert [x for x in v if x > 15] == [18, 21, 24, 27] and {15 + 3, 15 + 6} == {18, 21} and {12 + 6, 15 + 6} == {18, 21} and {12 + 12, 15 + 12} == {24, 27}
# spoken arithmetic of the variant and the traps
said('variant-answer', f'{w(15)} plus {w(12)}'); said('variant-answer', f'{w(27)} divided by {w(3)}')
said('traps', 'seven is four plus three'); said('traps', 'twelve is four times three')
hidden(9, ['variant', 'try2'], 'nine')
print('OK')
