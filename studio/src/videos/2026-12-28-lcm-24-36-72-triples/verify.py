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


# the question: full brute force over 1..72, then the divisor version
R = range(1, 73)
brute = [(a, b, c) for a in R for b in R if lcm(a, b) == 24 for c in R if lcm(b, c) == 36 and lcm(a, c) == 72]
T = triples(24, 36, 72)
assert sorted(T) == sorted(brute) and len(T) == 15
# hook: a is ALWAYS a multiple of 8, b and c never
assert all(a % 8 == 0 and b % 8 and c % 8 for a, b, c in T)
assert (8, 12, 9) in T

# solution 1, counts in order (a, b, c)
assert (24, 36, 72) == (2**3 * 3, 2**2 * 3**2, 2**3 * 3**2)
assert exps(3, 2, 3) == {(3, 2, 0), (3, 2, 1), (3, 2, 2), (3, 0, 2), (3, 1, 2)}  # twos
assert exps(1, 2, 2) == {(1, 0, 2), (0, 1, 2), (1, 1, 2)}  # threes
assert lcm(2, 2) == 2 != 4  # one 2 in each of b and c is not enough
assert 5 * 3 == 15

# solution 2: grid[a][c] = the values of b
assert {t[0] for t in T} == {8, 24} and {t[2] for t in T} == {9, 18, 36}
assert {t[1] for t in T} == set(divs(12)) == {1, 2, 3, 4, 6, 12}
assert set(divs(24)) & set(divs(36)) == set(divs(12))
assert [d for d in divs(24) if d % 8 == 0] == [8, 24] and [d for d in divs(36) if d % 9 == 0] == [9, 18, 36]
assert all(lcm(a, c) == 72 for a in (8, 24) for c in (9, 18, 36))
B = {(a, c): [t[1] for t in T if t[0] == a and t[2] == c] for a in (8, 24) for c in (9, 18, 36)}
assert B == {(8, 9): [12], (8, 18): [12], (8, 36): [3, 6, 12], (24, 9): [4, 12], (24, 18): [4, 12], (24, 36): [1, 2, 3, 4, 6, 12]}
assert [sum(len(B[a, c]) for c in (9, 18, 36)) for a in (8, 24)] == [5, 10]

# traps: (x, y) = counts of the two numbers that are not locked
def tie_twice(top):  # pick who reaches the top, let the other be anything
    return [p for o in range(top + 1) for p in ((top, o), (o, top))]
def right(top): return set(tie_twice(top))
assert (len(right(2)), len(right(1))) == (5, 3)
assert len(tie_twice(2)) == 6 and tie_twice(2).count((2, 2)) == 2 and len(tie_twice(1)) == 4
empty = right(1) | {(0, 0)}  # threes, with "nobody brings the 3" let in
no_tie = right(2) - {(2, 2)}
story = {'B': len(no_tie) * len(empty), 'C': len(tie_twice(2)) * len(right(1)), 'D': len(right(2)) * len(empty), 'E': len(tie_twice(2)) * len(tie_twice(1))}
assert (len(no_tie), len(empty)) == (4, 4)

# variant
V = triples(108, 72, 216)
assert (108, 72, 216) == (2**2 * 3**3, 2**3 * 3**2, 2**3 * 3**3)
assert exps(2, 3, 3) == {(2, 0, 3), (2, 1, 3), (2, 2, 3), (0, 2, 3), (1, 2, 3)}
assert exps(3, 2, 3) == {(3, 2, 0), (3, 2, 1), (3, 2, 2), (3, 0, 2), (3, 1, 2)}
assert len(V) == 25 == 5 * 5 and all(a % 27 == 0 and c % 8 == 0 for a, b, c in V)

# recap rule: the clue with fewer locks the outside number; the other two then have 2 * lo + 1 ways
for lo in range(4):
    for hi in range(lo + 1, 5):
        assert all(t[0] == hi for t in exps(hi, lo, hi)) and len(exps(hi, lo, hi)) == 2 * lo + 1

# bank key
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c1-177' and 'choices' in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    vals = [int(re.search(r'\d+', c).group()) for c in q['choices']]
    assert vals == [15, 16, 18, 20, 24] and vals[q['correct_index']] == 15
    assert story == dict(zip('BCDE', vals[1:]))

# script and meta shape
N = json.loads((HERE / 'narration.json').read_text())
L = [l for s in N['scenes'] for l in s['lines']]
assert len(L) <= 58 and set(N['captions']) <= set(L)
assert not [l for l in L if len(N['captions'].get(l, l)) > 96]
assert not [l for l in L if re.search(r'\d', l.replace('AMC 10-style', ''))]
M = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert M['title'] == N['title'] and len(M['title']) <= 60
print('ok:', len(L), 'lines,', sum(len(l.split()) for l in L), 'words')
