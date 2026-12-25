"""Brute force: numbers AB2BA divisible by 9, every spoken number, the traps and the variant."""
import json, os, re
from itertools import combinations, product

QID = 'amc_practice_amc8_number_theory_template:c1-045'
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


def number(a, m, b):
    return int(f'{a}{b}{m}{b}{a}')


def good(m, a_from=1):
    return [(a, b) for a in range(a_from, 10) for b in range(10) if number(a, m, b) % 9 == 0]


G = good(2)
check_reveal('sol1-list', len(G), 'the ten$')
said('question', ', '.join(w(c) for c in CH[:-1]) + ', or ' + w(CH[-1]))
assert number(3, 2, 4) == 34243
# solution 1
sums = {2 * a + 2 * b + 2 for a in range(1, 10) for b in range(10)}
assert all(s % 2 == 0 for s in sums) and max(sums) == 38
mult = [k for k in range(9, 39, 9)]
even = [k for k in mult if k % 2 == 0]
assert even == [18, 36] == sorted(s for s in sums if s % 9 == 0)
said('sol1', w(max(sums)), ', '.join(map(w, mult[:-1])) + ', and ' + w(mult[-1]), 'only eighteen and thirty-six are even')
by = {t: [p for p in G if sum(p) == t] for t in {sum(p) for p in G}}
assert set(by) == {(k - 2) // 2 for k in even} == {8, 17}
assert [p[0] for p in by[8]] == list(range(1, 9)) and by[17] == [(8, 9), (9, 8)]
said('sol1-list', w(18 - 2) + ' is left', w(36 - 2) + ' is left', 'half of that is seventeen', f'{w(len(by[8]))} plus {w(len(by[17]))} makes')
# solution 2
per = {a: [b for x, b in G if x == a] for a in range(1, 10)}
assert all(per[a] == [8 - a] for a in range(1, 8)) and per[8] == [0, 9] and per[9] == [8] and 17 - 1 == 16
said('sol2', 'seven, plus two, plus one. that\'s ten')
# traps, as spoken
with0 = good(2, 0)
assert CH[0] == len(by[8]) and CH[1] == sum(sum(p) == 8 for p in with0) and CH[3] == len(with0) and CH[4] == 2 * len(G)
assert [p for p in with0 if p[0] == 0] == [(0, 8)] and len(str(number(0, 2, 8))) == 4
assert (1, 7) in G and (7, 1) in G
# variant
D = [(a, b) for a, b in good(5) if a != b]
vs = {2 * a + 2 * b + 5 for a, b in product(range(10), repeat=2)}
assert all(s % 2 for s in vs) and max(vs) == 41 and [k for k in range(9, max(vs) + 1, 9) if k % 2] == [9, 27]
assert (1, 1) in good(5) and [p for p in D if sum(p) == 2] == [(2, 0)]
e = [p for p in D if sum(p) == 11]
assert [p[0] for p in e] == list(range(2, 10)) and len(e) == 8 and len(D) == 1 + len(e) == 9
said('variant-answer', 'never more than ' + w(max(vs)), 'eleven. that\'s odd', 'two to nine: eight ways', 'one plus eight makes', w(len(D)) + ' numbers!')
print('ok', G, len(D))
