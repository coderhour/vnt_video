"""Brute force: four-digit numbers with digit product 12 (and 8), every spoken set and count, the traps."""
import json, os, re
from itertools import combinations, permutations, product
from math import comb, factorial

QID = 'amc_practice_amc8_mock_test_template:c2-385'
HERE = os.path.dirname(os.path.abspath(__file__))
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()


def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
    return w(n // 1000) + ' thousand' + (' ' + w(n % 1000) if n % 1000 else '')


def dig(n): return ' '.join(w(int(c)) for c in str(n))      # 1357 -> one three five seven
def lst(a, j='and'): return ', '.join(map(w, a[:-1])) + f' {j} ' + w(a[-1])


N = json.load(open(HERE + '/narration.json'))
SAID = {s['id']: re.sub(r'<[^>]+> ', '', ' '.join(s['lines'])).lower() for s in N['scenes']}


def said(scene, *phrases):
    for p in phrases:
        assert p.lower() in SAID[scene], (scene, p)


bank, qid = QID.split(':')
q = next(x for x in json.load(open(f'/home/brad/code/vnt/priv/quiz_banks/{bank}.json'))['questions'] if x['id'] == qid)
CH = [int(re.sub(r'\D', '', c)) for c in q['choices']]
A, B, C, D, E = CH


def reveal(total, scene, vscene, vtotal):
    """Bank answer, its own reveal line, and neither answer spoken before its reveal (the choice list aside)."""
    assert CH[q['correct_index']] == total
    said('question', 'is it ' + ', '.join(map(w, CH[:-1])) + ', or ' + w(E) + '?')
    has = lambda t, n: re.search(r'(?<![\w-])' + w(n) + r'(?![\w-])', t)
    for n, where, letter in ((total, scene, 'ABCDE'[q['correct_index']]), (vtotal, vscene, None)):
        done = False
        for s in N['scenes']:
            for l in s['lines']:
                l = l.lower()
                if s['id'] == where and l.startswith(w(n)):
                    assert letter is None or f'choice {letter.lower()}' in l
                    done = True
                if done: break
                assert s['id'] == 'question' or not has(l, n) or (letter is None and s['id'] not in ('variant', 'try2', vscene)), l
            if done: break
        assert done, 'no reveal line'
    for l, n in zip('ABCDE', CH):
        assert (n == total) == (f'choice {l}, {w(n)}'.lower() not in SAID['traps']), l


def prod(n):
    p = 1
    for c in str(n): p *= int(c)
    return p


def sets(P):
    out = {}
    for n in range(1000, 10000):
        if prod(n) == P: out.setdefault(tuple(sorted(map(int, str(n)))), []).append(n)
    return dict(sorted(out.items(), key=lambda kv: -kv[0][-1]))      # biggest digit first


S, V = sets(12), sets(8)
total, vtotal = sum(map(len, S.values())), sum(map(len, V.values()))
reveal(total, 'sol1-orders', 'variant-answer', vtotal)
said('question', 'product is ' + w(12))
assert prod(1125) == 10
said('asked', w(1125) + ': ' + ' times '.join(w(int(c)) for c in '1125') + ' is ' + w(prod(1125)))
divs = [d for d in range(1, 10) if 12 % d == 0]
said('sol1-sets', f"that leaves {lst(divs)}", f'exactly {w(len(S))} digit sets')
assert [s[-1] for s in S] == [6, 4, 3]                               # one set per biggest digit, none with 2 or 1
for s in S:
    others = f"that's {w(s[0])}, {w(s[1])} and {w(s[2])}"
    said('sol1-sets', f'biggest digit {w(s[-1])}: the other three multiply to {w(12 // s[-1])}', others)
    assert sorted(s.count(d) for d in set(s)) == [1, 1, 2] and len(S[s]) == 12 == 4 * 3    # one pair, two singles
said('sol1-orders', 'the set ' + ', '.join(map(w, (1, 1, 2, 6))), f'four times three is {w(12)} numbers', f'{w(len(S))} sets, with {w(12)} numbers each')
# solution 2: share 2, 2, 3 among four boxes
twos = [z for z in product(range(3), repeat=4) if sum(z) == 2]
same, diff = sum(max(z) == 2 for z in twos), sum(max(z) == 1 for z in twos)
said('sol2', f'both in one box: {w(same)} ways. in two different boxes: {w(diff)} ways. that\'s {w(same + diff)}')
built = {tuple(2 ** z[i] * (3 if i == b else 1) for i in range(4)) for b in range(4) for z in twos if z[b] < 2}
assert {int(''.join(map(str, t))) for t in built} == {n for v in S.values() for n in v}
left = {sum(z[b] < 2 for z in twos) for b in range(4)}
assert left == {9} and len(built) == 4 * 9
said('sol2', f'leaves {w(9)} ways. four times {w(9)} is {w(total)} again')
# traps, as spoken
assert A == total - 12 and B == total - 12 + factorial(4) // 4 and D % 12 and E == total + 12
assert len(set(permutations((1, 1, 2, 2)))) == 6
# variant
assert {s: len(v) for s, v in V.items()} == {(1, 1, 1, 8): 4, (1, 1, 2, 4): 12, (1, 2, 2, 2): 4}
said('variant', 'product is eight')
said('variant-answer', ', '.join(map(w, (1, 1, 2, 4))) + ' has ' + w(12), ', '.join(map(w, (1, 2, 2, 2))), ' plus '.join(w(len(v)) for v in V.values()) + ' makes')
assert [d for d in range(1, 10) if 8 % d == 0] == [1, 2, 4, 8]
print('ok', S.keys(), total, vtotal)
