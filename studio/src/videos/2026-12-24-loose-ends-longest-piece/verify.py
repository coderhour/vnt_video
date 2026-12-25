"""verify.py for 2026-12-24-loose-ends-longest-piece (amc_practice_amc8_geometry_template:c1-937).
Everything is computed from a fold model; say() then checks that the narration speaks the computed numbers."""
import json, os, re
from fractions import Fraction as F

bank = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json'))
qs = bank['questions'] if isinstance(bank, dict) else bank
q = next(x for x in qs if x['id'] == 'c1-937')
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

def fold_strip(L, folds):
    """1-D model. The open strip is cut into tiny exact cells; a fold sends packet point y to its mirror image.
    folds: 'half' or 'letter'. Returns (map from strip to packet, packet interval, creases on the open strip)."""
    a, b, maps, creases = F(0), F(L), [], []
    preimages = lambda p: sorted({x for x in cand if apply(x) == p})
    cand = [F(L) * i / 1296 for i in range(1297)]        # contains every crease of 'half' x4 and 'letter' x2
    def apply(x):
        for f in maps: x = f(x)
        return x
    for kind in folds:
        cr = [(a + b) / 2] if kind == 'half' else [a + (b - a) / 3, a + (b - a) * 2 / 3]
        new = [x for p in cr for x in preimages(p)]
        lo, hi = (a, cr[0]) if kind == 'half' else (cr[0], cr[1])
        maps.append(lambda y, lo=lo, hi=hi: 2 * hi - y if y > hi else (2 * lo - y if y < lo else y))
        creases.append(new); a, b = lo, hi
    return apply, (a, b), creases

def marks(L, folds, positions):
    """All points of the open strip that lie under a cut (positions = fractions of the packet), solved cell by cell."""
    f, (a, b), creases = fold_strip(L, folds)
    ends = sorted({F(0), F(L), *[c for cs in creases for c in cs]})
    out = []
    for x0, x1 in zip(ends, ends[1:]):                    # f is linear between neighbouring creases
        y0, y1 = f(x0), f(x1)
        assert {y0, y1} == {a, b}                         # each part is one full layer
        for t in positions:
            c = a + (b - a) * t
            out.append(x0 + (c - y0) * (x1 - x0) / (y1 - y0))
    return sorted(out), creases, len(ends) - 1            # marks, creases per fold, layers

def pieces(L, ms):
    e = [F(0), *ms, F(L)]
    return [y - x for x, y in zip(e, e[1:])]


def solve(L, d):
    folded = F(L, 4)
    ms, cr, layers = marks(L, ['half', 'half'], [F(d) / folded])
    f, (a, b), _ = fold_strip(L, ['half', 'half'])
    assert f(F(0)) == f(F(L)) == f(F(L, 2)) == a and b - a == folded    # both loose ends AND the middle crease at end a
    assert {f(c) for c in cr[1]} == {b}
    return ms, pieces(L, ms), cr, layers
ms, ps, cr, layers = solve(24, 1)
assert ms == [1, 11, 13, 23] and ps == [1, 10, 2, 10, 1] and max(ps) == ANSWER == 10 and q['correct_index'] == 3
assert layers == 4 and cr == [[12], [6, 18]]
say('from zero to {}', 24); say('at the middle, {}', cr[0][0]); say('makes the stack {} long', F(24, 4)); say('{} out to the far end, then {} back', cr[1][0], cr[0][0] - cr[1][0])
say("That's at {}, and at {}", ms[0], ms[3]); say('at {}, and at {}', ms[1], ms[2]); say('{} layers, {} marks', layers, len(ms))
say('end pieces are {} long', ps[0]); say('{} to {}, is {}', ms[1], ms[2], ps[2]); say('{} to {}, and {} to {}', ms[0], ms[1], ms[2], ms[3])
say('{} centimeters! Choice D', max(ps)); say('{}, {}, {}, {} and {} add up to {}', *ps, sum(ps))
# solution 2
big = F(24, 4) - 1
say('{} over four, {} long', 24, F(24, 4)); say('bigger part of the stack is {} long', big); say('{} plus {}, {} again', big, big, 2 * big); assert 2 * big == max(ps)
say('one plus one, {}', ps[2])
# traps
assert choices == [ps[2], F(24, 4), max(solve(24, 2)[1]), max(ps), F(24, 2)]
m2 = solve(24, 2)[0]; say('with marks at {} and {}', m2[0], m2[1]); assert m2[1] - m2[0] == 8 == max(solve(24, 2)[1])
say('Choice A, {}', ps[2]); say('Choice B, {}', F(24, 4)); say('Choice C, {}', max(solve(24, 2)[1])); say('Choice E, {}', 12); assert 12 - 1 - 1 == ANSWER
# variant
vm, vp, _, _ = solve(40, 3); assert max(vp) == 14 and 14 not in choices
say('{} over four, {} long. Snip off three, and the bigger part is {} long', 40, 10, 40 // 4 - 3); assert 2 * (40 // 4 - 3) == max(vp)
say('{} centimeters!', max(vp)); say('at {}, {}, {} and {}', *vm); say('{}, {}, {}, {} and {}. Together they make {}', *vp, sum(vp))
# pre-pause figure is off-scale: the cut is drawn at 0.3 of the packet; rulers built on the labels 1 and 24 don't point at the answer
near = lambda v: min(choices, key=lambda c: abs(c - v))
assert near(2 * F(7, 10) / F(3, 10)) == 6 and near(2 * F(7, 10) * 6) == 8
for L_, d_ in ((24, 1), (40, 3)):                               # solution 2: the snipped-off bits (at most 2d) are shorter than the far pieces
    assert 2 * d_ < 2 * (F(L_, 4) - d_) == max(solve(L_, d_)[1])
print('ALL OK')
