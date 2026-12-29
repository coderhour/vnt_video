"""Brute force: groups of 4 from 6 pairs of twins, every spoken number, the traps and the variant."""
import json, os, re
from itertools import combinations, product

QID = 'amc_practice_amc8_counting_template:c1-307'
HERE = os.path.dirname(os.path.abspath(__file__))
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()


def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    return ONES[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')


N = json.load(open(HERE + '/narration.json'))
SAID = {s['id']: re.sub(r'<[^>]+> ', '', ' '.join(s['lines'])).lower() for s in N['scenes']}


def said(scene, *phrases):
    for p in phrases:
        assert p.lower() in SAID[scene], (scene, p)


bank, qid = QID.split(':')
q = next(x for x in json.load(open(f'/home/brad/code/vnt/priv/quiz_banks/{bank}.json'))['questions'] if x['id'] == qid)
CH = [int(re.sub(r'\D', '', c)) for c in q['choices']]
OK = q['correct_index']


def check_reveal(scene, total, stop=None):
    """The answer is the bank's, is a line of its own, and is not said in any earlier line (the choice list aside)."""
    assert CH[OK] == total
    said('question', w(CH[0]) + ', ' + w(CH[1]))
    for s in N['scenes']:
        for l in s['lines']:
            if s['id'] == scene and l.lower().startswith(w(total)):
                assert 'ABCDE'[OK] in l or 'choice' not in l
                return
            assert s['id'] == 'question' or not re.search(r'(?<![\w-])' + w(total) + r'(?![\w-])', re.sub(stop, '', l.lower()) if stop else l.lower()), l
    raise AssertionError('no reveal line')


def groups(pairs, kids=4):
    """Number of full twin pairs in each group of 4; kid k belongs to pair k // 2."""
    out = {}
    for g in combinations(range(2 * pairs), kids):
        full = sum(2 * p in g and 2 * p + 1 in g for p in range(pairs))
        out[full] = out.get(full, 0) + 1
    return out


g = groups(6)
total = g[1]
check_reveal('sol1', total)
said('question', ', '.join(w(c) for c in CH[:-1]) + ', or ' + w(CH[-1]))
rest = list(combinations(range(10), 2))                       # the last two kids, from the other 5 pairs
ok = [r for r in rest if r[0] // 2 != r[1] // 2]
two_pairs = [sum(1 for a, b in combinations(range(5), 2) if a == i) for i in range(4)]
assert two_pairs == [4, 3, 2, 1] and sum(two_pairs) == 10 and len(ok) == 10 * 2 * 2 == 40 and 6 * len(ok) == total
said('sol1', ', plus '.join(map(w, two_pairs)) + ". that's " + w(sum(two_pairs)), f'ten times four, or {w(len(ok))}', f'six times {w(len(ok))} makes')
ordered = [(a, b) for a, b in product(range(10), repeat=2) if a // 2 != b // 2]
assert len(ordered) == 10 * 8 == 80 == 2 * len(ok)
said('sol2', f'ten times eight is {w(len(ordered))}', 'only eight choices')
# traps, as spoken
twins = len(rest) - len(ok)
assert (len(rest), twins) == (10 * 9 // 2, 5) and CH[3] == 6 * len(rest)
assert CH[4] == sum(g.values()) and CH[0] == 6 * sum(two_pairs) * 2 and g[2] == 15 and CH[1] == total - g[2]
said('traps', f'ten times nine, cut in half, is {w(10 * 9 // 2)} ways. then times six', f'{w(twins)} of those {w(len(rest))} are twin pairs', f'{w(len(list(combinations(range(6), 2))))} is how many ways to pick two full pairs')
# variant
v = groups(7)[1]
row = [5, 4, 3, 2, 1]
assert sum(row) == len(list(combinations(range(6), 2))) == 15 and 15 * 4 == 60 == 12 * 10 // 2 and 7 * 60 == v
said('variant-answer', ', plus '.join(map(w, row)) + '. fifteen ways', 'seven times sixty makes', w(v) + ' ways!')
# the example groups drawn in the tray (kid k belongs to pair k // 2) hold as many full pairs as their labels say
for kids, full in [((0, 1, 2, 4), 1), ((0, 1, 2, 5), 1), ((0, 1, 3, 4), 1), ((0, 1, 3, 5), 1), ((0, 1, 2, 3), 2), ((0, 2, 4, 6), 0)]:
    assert sum(2 * p in kids and 2 * p + 1 in kids for p in range(6)) == full, kids
print('ok', g, v)
