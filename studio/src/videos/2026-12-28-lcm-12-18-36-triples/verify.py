"""Asserts every number used in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json, re
from itertools import product
from math import lcm
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def divs(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def triples(ab, bc, ac):
    # a divides ab, b divides ab, c divides bc: nothing else can work
    return [t for t in product(divs(ab), divs(ab), divs(bc)) if (lcm(t[0], t[1]), lcm(t[1], t[2]), lcm(t[0], t[2])) == (ab, bc, ac)]


def exps(ab, bc, ac):
    m = max(ab, bc, ac)
    return {t for t in product(range(m + 1), repeat=3) if (max(t[0], t[1]), max(t[1], t[2]), max(t[0], t[2])) == (ab, bc, ac)}


# the question: full brute force over 1..36, then the divisor version
R = range(1, 37)
brute = [(a, b, c) for a in R for b in R if lcm(a, b) == 12 for c in R if lcm(b, c) == 18 and lcm(a, c) == 36]
T = triples(12, 18, 36)
assert sorted(T) == sorted(brute) and len(T) == 9
# hook: a is ALWAYS a multiple of 4, b and c never
assert all(a % 4 == 0 and b % 4 and c % 4 for a, b, c in T)
assert (4, 6, 9) in T
assert lcm(4, 10) == 20  # side example in `asked`

# solution 1, counts in order (a, b, c)
assert (12, 18, 36) == (2**2 * 3, 2 * 3**2, 2**2 * 3**2)
assert exps(2, 1, 2) == {(2, 1, 0), (2, 0, 1), (2, 1, 1)}  # twos
assert exps(1, 2, 2) == {(1, 0, 2), (0, 1, 2), (1, 1, 2)}  # threes
assert 3 * 3 == 9

# solution 2: grid[a, c] = the values of b
assert [d for d in divs(12) if d % 4 == 0] == [4, 12] and [d for d in divs(18) if d % 9 == 0] == [9, 18]
assert set(divs(12)) & set(divs(18)) == set(divs(6)) == {1, 2, 3, 6}
assert {t[0] for t in T} == {4, 12} and {t[2] for t in T} == {9, 18} and {t[1] for t in T} == {1, 2, 3, 6}
assert all(lcm(a, c) == 36 for a in (4, 12) for c in (9, 18))
B = {(a, c): [t[1] for t in T if t[0] == a and t[2] == c] for a in (4, 12) for c in (9, 18)}
assert B == {(4, 9): [6], (4, 18): [3, 6], (12, 9): [2, 6], (12, 18): [1, 2, 3, 6]}
assert [len(v) for v in B.values()] == [1, 2, 2, 4] and 1 + 2 + 2 + 4 == 9

# traps: ways for the two numbers that are not locked, when their clue needs one
right = {(1, 0), (0, 1), (1, 1)}
story = {
    'A': len(right),  # only the twos
    'B': len(right) * len(right - {(1, 1)}),  # "from both" forgotten for one prime
    'D': len(right) * len(right | {(0, 0)}),  # nobody has a 3 let in
    'E': len(right) * len(right) * 3,  # three extra ways for the 36 clue
}

# variant: three primes, each locks a different number
V = triples(300, 450, 180)
assert (300, 450, 180) == (2**2 * 3 * 5**2, 2 * 3**2 * 5**2, 2**2 * 3**2 * 5)
assert exps(2, 1, 2) == {(2, 1, 0), (2, 0, 1), (2, 1, 1)}  # twos, a locked
assert exps(1, 2, 2) == {(1, 0, 2), (0, 1, 2), (1, 1, 2)}  # threes, c locked
assert exps(2, 2, 1) == {(1, 2, 0), (0, 2, 1), (1, 2, 1)}  # fives, b locked
assert len(V) == 27 == 3 * 3 * 3 and all(a % 4 == 0 and b % 25 == 0 and c % 9 == 0 for a, b, c in V)

# recap rule: the clue with fewer locks the outside number; if it needs just one, three ways are left
for lo in range(4):
    for hi in range(lo + 1, 5):
        assert all(t[0] == hi for t in exps(hi, lo, hi))
        assert lo != 1 or len(exps(hi, lo, hi)) == 3

# bank key
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c1-378' and 'choices' in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    vals = [int(re.search(r'\d+', c).group()) for c in q['choices']]
    assert vals == [3, 6, 9, 12, 27] and vals[q['correct_index']] == len(T)
    assert story == {k: v for k, v in zip('ABCDE', vals) if k != 'C'}

# script and meta shape
N = json.loads((HERE / 'narration.json').read_text())
L = [l for s in N['scenes'] for l in s['lines']]
assert len(L) <= 58 and set(N['captions']) <= set(L)
assert not [l for l in L if len(N['captions'].get(l, l)) > 96]
assert not [l for l in L if re.search(r'\d', l.replace('AMC 10-style', ''))]
M = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert M['title'] == N['title'] and len(M['title']) <= 60
print('ok:', len(L), 'lines,', sum(len(l.split()) for l in L), 'words')
