"""verify.py for 2026-12-24-half-half-again-snip (amc_practice_amc8_geometry_template:c1-920).
Everything is computed from a fold model; say() then checks that the narration speaks the computed numbers."""
import json, os, re
from fractions import Fraction as F

bank = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json'))
qs = bank['questions'] if isinstance(bank, dict) else bank
q = next(x for x in qs if x['id'] == 'c1-920')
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
ms, cr, layers = marks(L, ['half', 'half'], [F(3, 10)])
n = len(pieces(L, ms))
assert n == ANSWER == 5 and layers == 4
for t in (F(1, 50), F(1, 3), F(1, 2), F(4, 5), F(49, 50)):      # any position off a crease
    assert len(pieces(L, marks(L, ['half', 'half'], [t])[0])) == ANSWER
say("That's {} layers", len(marks(L, ['half'], [F(1, 3)])[0])); say('{} layers become {} times {}, {}', 2, 2, 2, layers)
say('goes through {} layers', layers); say('shows {} cut marks', len(ms)); say('make {} plus one', len(ms))
say('{} pieces! Choice B', n); assert 'ABCDE'[q['correct_index']] == 'B'
say('{} end pieces, and {} pieces in between', 2, n - 2)
# creases
assert [len(c) for c in cr] == [1, 2]; allc = sorted(sum(cr, []))
assert cr[0] == [F(L, 2)]
assert allc == [F(L) * k / 4 for k in (1, 2, 3)]
say('adds {} more creases. That makes {}', len(cr[1]), len(allc))
e = [0, *allc, L]
assert all(sum(a < m < b for m in ms) == 1 for a, b in zip(e, e[1:]))      # one mark per part
assert all(sum(a < c < b for c in allc) == 1 for a, b in zip(ms, ms[1:]))  # one crease per middle piece
say('{} creases, {} middle pieces. Add the two end pieces: {} plus two, {} again', len(allc), n - 2, len(allc), len(allc) + 2)
# traps
say('Choice A, {}, counts the cut marks', len(ms)); assert choices[0] == len(ms)
say('Choice C, {}, is', layers + 2); assert choices[2] == layers + 2
say('Choice D, {}, is', layers * 2); assert choices[3] == layers * 2
l3 = marks(L, ['half'] * 3, [F(3, 10)])[2]
say('Choice E, {}, comes from using {} layers', l3 + 1, l3); assert choices[4] == l3 + 1
# variant
vm, vc, vl = marks(L, ['half'] * 4, [F(3, 10)]); vn = len(pieces(L, vm))
assert vn == 17 and vn not in choices
say('{}, {}, {}, {}.', *[marks(L, ['half'] * k, [F(3, 10)])[2] for k in (1, 2, 3, 4)])
say('{} layers means {} cut marks', vl, len(vm)); say('{} pieces!', vn)
say("{}, then {} more, {} more, and {} more. That's {}", *map(len, vc), sum(map(len, vc)))
say('{} middle pieces plus two ends: {} again', vn - 2, vn)
print('ALL OK')
