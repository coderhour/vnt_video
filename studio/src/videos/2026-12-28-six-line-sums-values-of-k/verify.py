"""Checks the answer and every number the narration states. Run: python3 verify.py"""
import json, os, re
from itertools import combinations, permutations

D = os.path.dirname(os.path.abspath(__file__))
N = json.load(open(D + '/narration.json'))
S = {s['id']: s['lines'] for s in N['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json'))['questions'] if q['id'] == 'c1-983')
CH = [int(re.sub(r'\D', '', c)) for c in Q['choices']]
W = ('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen '
     'eighteen nineteen twenty twenty-one twenty-two twenty-three').split()


def sums(g):  # rows of 3, any number of rows
    return [sum(g[i:i + 3]) for i in range(0, len(g), 3)], [sum(g[c::3]) for c in range(3)]


def odd(g):  # (odd rows, odd columns)
    r, c = sums(g)
    return sum(x % 2 for x in r), sum(x % 2 for x in c)


def spoken(scene, i, g):  # line i reads exactly these row and column sums
    r, c = (', '.join(W[x] for x in xs) for xs in sums(g))
    assert S[scene][i].startswith(f'Rows: {r}. Columns: {c}.'), S[scene][i]


# The question: all 9! grids
pairs = {odd(p) for p in permutations(range(1, 10))}
ks = {a + b for a, b in pairs}
assert ks == {2, 4, 6} and pairs == {(a, b) for a in (1, 3) for b in (1, 3)}
assert CH == [1, 2, 3, 4, 7] and len(ks) == CH[Q['correct_index']] == 3 and Q['correct_index'] == 2
assert 'three different values! Choice C.' in S['sol1-build'][-1]

# Solution 1: only the odds matter; five odds in three rows
assert [x for x in range(1, 10) if x % 2] == [1, 3, 5, 7, 9] and 1 + 2 + 4 == 7
for t in combinations(range(1, 10), 3):
    assert sum(t) % 2 == sum(x % 2 for x in t) % 2
splits = [(a, b, c) for a in range(4) for b in range(4) for c in range(4) if a + b + c == 5]
assert {sum(x % 2 for x in t) for t in splits} == {1, 3}  # never 0 or 2 odd rows
assert {a + b for a in (1, 3) for b in (1, 3)} == {2, 4, 6}

k2 = (1, 2, 3, 4, 5, 6, 7, 8, 9)
k4 = (1, 3, 5, 7, 2, 4, 6, 9, 8)
k6 = (1, 3, 5, 7, 2, 4, 9, 6, 8)  # k4 with 6 and 9 swapped
assert sums(k2) == ([6, 15, 24], [12, 15, 18]) and odd(k2) == (1, 1)
assert odd(k4) == (3, 1) and odd(k6) == (3, 3)
assert [{6: 9, 9: 6}.get(x, x) for x in k4] == list(k6)
spoken('sol1-build', 4, k4)
spoken('sol1-build', 6, k6)

# Solution 2
assert sum(k2) == 45 and all(sum(r) == sum(c) == 45 for r, c in map(sums, (k2, k4, k6)))

# Traps: E counts 0..6, D adds zero, A stops after one value, B after two
assert len(range(0, 7)) == CH[4] == 7 and len(ks | {0}) == CH[3] == 4
assert len({2}) == CH[0] and len({2, 4}) == CH[1]
assert not ks & {0, 1, 3, 5}
for i, c in ((0, 'E, seven'), (2, 'D, four'), (4, 'A, one'), (5, 'B, two')):
    assert S['traps'][i].startswith(f'Choice {c},')

# Variant: 1 to 6 in two rows and three columns, k out of 5
vp = {odd(p) for p in permutations(range(1, 7))}
assert vp == {(1, 1), (1, 3)} and {a + b for a, b in vp} == {2, 4} and sum(range(1, 7)) == 21
v4, v2 = (1, 2, 3, 4, 5, 6), (1, 5, 2, 3, 4, 6)
assert sum(odd(v4)) == 4 and sum(odd(v2)) == 2
spoken('variant-answer', 4, v4)
spoken('variant-answer', 6, v2)
assert S['variant-answer'][-1].endswith('two different values!')

assert sum(map(len, S.values())) <= 58 and set(N['captions']) <= {x for v in S.values() for x in v}
print('all checks pass')
