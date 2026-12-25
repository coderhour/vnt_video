"""Brute force: numbers whose digits form an arithmetic sequence, every spoken count, the traps and the variant."""
import json, os, re
from itertools import combinations, permutations, product
from math import comb, factorial

QID = 'amc_practice_amc8_mock_test_template:c2-754'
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


def step(s):
    g = {int(b) - int(a) for a, b in zip(s, s[1:])}
    return g.pop() if len(g) == 1 else None


def by_step(lo, hi):
    t = {}
    for n in range(lo, hi):
        d = step(str(n))
        if d is not None: t.setdefault(d, []).append(n)
    return t


T, V = by_step(1000, 10000), by_step(100, 1000)
c = {d: len(v) for d, v in T.items()}
total, vtotal = sum(c.values()), sum(map(len, V.values()))
reveal(total, 'sol1-down', 'variant-answer', vtotal)
said('question', f'{dig(1357)} and {dig(5555)}')
assert step('1357') == 2 and step('5555') == 0 and step('8765') == -1
said('asked', f'in {dig(1357)}, the step is up two', dig(8765))
first = lambda d: [n // 1000 for n in T[d]]
assert set(c) == {0, 1, 2, -1, -2, -3} and T[0][0] == 1111 and T[0][-1] == 9999
up, down = c[1] + c[2], c[-1] + c[-2] + c[-3]
said('sol1-up', f'{dig(1111)}, up to {dig(9999)}. that\'s {w(c[0])} numbers', f'start at {w(min(first(1)))} to {w(max(first(1)))}. {w(c[1])} numbers',
     f'start at {lst(first(2), "or")}. {w(c[2])} numbers', f'{w(c[1])} plus {w(c[2])} is {w(up)} climbing')
said('sol1-down', f'start at {w(min(first(-1)))} to {w(max(first(-1)))}. that\'s {w(c[-1])} numbers, and the smallest is {dig(T[-1][0])}',
     f'start at {w(min(first(-2)))} to {w(max(first(-2)))}. {w(c[-2])} numbers', f'just {dig(T[-3][0])}. one number', 'start at ' + w(3 * 4),
     f'{w(c[-1])} plus {w(c[-2])} plus {w(c[-3])} is {w(down)}', f'{w(c[0])} that stay flat, {w(up)} that climb, and {w(down)} that fall')
assert c[-3] == 1 and total == c[0] + up + down
# solution 2: the two ends decide the number
ends = {(n // 1000, n % 10) for v in T.values() for n in v}
assert len(ends) == total and ends == {(a, b) for a in range(1, 10) for b in range(10) if (a - b) % 3 == 0} and (1, 7) in ends
last = {a: [b for b in range(10) if (a, b) in ends] for a in range(1, 10)}
three, four = [a for a in last if len(last[a]) == 3], [a for a in last if len(last[a]) == 4]
assert all(last[a] == [0, 3, 6, 9] for a in four) and len(three) + len(four) == 9
said('sol2', 'the last can be ' + lst(last[1], 'or'), lst([a for a in three if a != 1]) + ' get three', f'but {lst(four)} get four choices: {lst(last[3], "or")}',
     f'{w(len(three))} digits times three is {w(3 * len(three))}. {w(len(four))} digits times four is {w(4 * len(four))}')
# traps, as spoken
assert A == total - c[0] and B < c[0] + down + c[1] == 27 and E == 9 * 4
lead = [f'{n:04d}' for n in range(1, 1000) if step(f'{n:04d}') is not None]
assert D == total + len(lead)
said('traps', w(27), 'if you let in ' + f'{dig(lead[0][0])} {dig(lead[0][1:])}, {" ".join(w(int(x)) for x in lead[1])} and {" ".join(w(int(x)) for x in lead[2])}')
# variant
ve = {(n // 100, n % 10) for v in V.values() for n in v}
assert len(ve) == vtotal and ve == {(a, b) for a in range(1, 10) for b in range(10) if (a - b) % 2 == 0}
odd, even = sum(a % 2 for a, _ in ve), sum(a % 2 == 0 for a, _ in ve)
assert odd == 5 * 5 and even == 4 * 5
said('variant-answer', f"that's {w(odd)}", f"that's {w(even)}", f'{w(odd)} plus {w(even)} makes')
print('ok', c, total, vtotal)
