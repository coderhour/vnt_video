"""verify.py for 2026-12-24-folded-strip-two-snips (amc_practice_amc8_geometry_template:c1-927).
Everything is computed from a fold model; say() then checks that the narration speaks the computed numbers."""
import json, os, re
from fractions import Fraction as F

bank = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json'))
qs = bank['questions'] if isinstance(bank, dict) else bank
q = next(x for x in qs if x['id'] == 'c1-927')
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


L = 1296
CUTS = [F(3, 10), F(7, 10)]
ms, cr, layers = marks(L, ['half', 'half'], CUTS)
n = len(pieces(L, ms))
assert n == ANSWER == 9 and layers == 4 and len(set(ms)) == 8
for t in ([F(1, 9), F(1, 8)], [F(1, 3), F(2, 3)], [F(1, 50), F(49, 50)], [F(1, 4), F(3, 4)]):
    assert len(set(marks(L, ['half', 'half'], t)[0])) + 1 == ANSWER
one = [len(marks(L, ['half', 'half'], [t])[0]) for t in CUTS]
assert one == [4, 4]
say('One fold makes {} layers. Two folds make {}', marks(L, ['half'], CUTS)[2], layers)
say('went through {} layers, so it leaves {} marks', layers, one[0]); say("That's {} more marks", one[1])
say('{} plus {} is {} cut marks', *one, len(ms)); say('{} marks make {} plus one', len(ms), len(ms)); say('{} pieces! Choice B', n)
assert q['correct_index'] == 1
# solution 2: sort the open pieces by the packet chunk they lie in
f, (a, b), _ = fold_strip(L, ['half', 'half'])
e = [F(0), *ms, F(L)]; creases = sorted(sum(cr, [])); chunk = {0: [], 1: [], 2: []}
for x0, x1 in zip(e, e[1:]):
    inside = [c for c in creases if x0 < c < x1]
    u = (f(x0 + (x1 - x0) / 1000) - a) / (b - a)
    chunk[sum(u > t for t in CUTS)].append(len(inside))
assert sorted(map(len, chunk.values())) == [2, 3, 4]
loose = chunk[0]; middle = chunk[1]; folded = chunk[2]        # packet point a = strip end 0
assert f(F(0)) == f(F(L)) == f(cr[0][0]) == a and {f(c) for c in cr[1]} == {b}
assert middle == [0] * 4 and folded == [1, 1] and sorted(loose) == [0, 0, 1]
say('come apart: {} pieces', len(middle)); say('joins two layers: {} pieces', len(folded)); say("That's {} pieces", len(loose))
say('{} plus {} plus {} is {} again', len(middle), len(folded), len(loose), n)
# traps
l3 = marks(L, ['half'] * 3, CUTS)[2]; assert l3 == 8
say('Choice A, {}, counts', len(ms)); say('Choice C, {}, adds an extra piece for each cut: {} plus {}', len(ms) + len(CUTS), len(ms), len(CUTS))
say('Choice D, {}, is what you\'d get from {} layers and two cuts', 2 * l3, l3); say('Choice E, {}, uses {} layers too, and adds the one: {} plus one', 2 * l3 + 1, l3, 2 * l3)
assert choices == [len(ms), n, len(ms) + len(CUTS), 2 * l3, 2 * l3 + 1]
# variant
V = [F(1, 10), F(3, 10), F(5, 10), F(8, 10)]
vm, _, vl = marks(L, ['letter'], V); vn = len(pieces(L, vm)); assert vn == 13 and vl == 3 and vn not in choices and len(set(vm)) == 12
say('stacks {} layers, so each cut leaves {} marks', vl, vl); say('four times {} is {} marks', vl, len(vm)); say('{} pieces!', vn)
say('add {} each time: {}, {}, {}, {}', vl, *[len(marks(L, ['letter'], V[:k])[0]) + 1 for k in (1, 2, 3, 4)])
assert [marks(L, ['half'] * k, CUTS)[2] for k in (1, 2, 3)] == [2, 4, 8] and marks(L, ['letter'], CUTS)[2] == 3   # only folds IN HALF double
say('Each fold in half doubles the layers'); say('{} layers would take {} folds in half', 8, 3)
print('ALL OK')
