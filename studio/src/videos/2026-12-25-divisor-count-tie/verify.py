"""Checks for amc_practice_amc10_number_theory_template:c2-045 and every number the script says. Run from anywhere."""
import json
from collections import Counter
from fractions import Fraction as F
from itertools import product
from math import isqrt, prod
from pathlib import Path

HERE = Path(__file__).resolve().parent


def tau(n):
    return sum((1 if d * d == n else 2) for d in range(1, isqrt(n) + 1) if n % d == 0)


def pairs(N):
    ds = {e for d in range(1, isqrt(N) + 1) if N % d == 0 for e in (d, N // d)}
    return sorted((a, N // a) for a in ds if tau(a) == tau(N // a))


# main answer, straight from the definition
P = pairs(30**4)
assert 30**4 == 810_000 == 2**4 * 3**4 * 5**4 and len(P) == 13
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c2-045':
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert '30^4' in q['prompt'] and q['choices'][q['correct_index']] == r'\(13\)'

# hook + divisor rule example
assert tau(144) == tau(5625) == 15 == 5 * 3 and 144 * 5625 == 30**4
assert 144 == 2**4 * 3**2 and 5625 == 3**2 * 5**4
assert (144, 5625) in P and (5625, 144) in P
assert (900, 900) in P and 900 == 30**2 == 2**2 * 3**2 * 5**2 and tau(900) == 27

# solution 1: scores
score = {e: F(e + 1, 5 - e) for e in range(5)}
assert list(score.values()) == [F(1, 5), F(1, 2), 1, 2, 5]
good = [t for t in product(range(5), repeat=3) if prod(score[e] for e in t) == 1]
assert sorted(2**x * 3**y * 5**z for x, y, z in good) == [a for a, _ in P]
for t in good:  # the scores that aren't 1 cancel in a pair, so at least one score is 1
    rest = [score[e] for e in t if score[e] != 1]
    assert rest == [] or (len(rest) == 2 and rest[0] * rest[1] == 1)
assert sum(all(score[e] == 1 for e in t) for t in good) == 1
assert sum(any(score[e] != 1 for e in t) for t in good) == 12 == 3 * 4
assert [score[e] for e in (0, 2, 4)] == [F(1, 5), 1, 5]  # a = 5625

# solution 2: the two counts multiply to a perfect square
two = {e: (e + 1) * (5 - e) for e in range(5)}
assert list(two.values()) == [5, 8, 9, 8, 5]
sq = {tuple(sorted(t)) for t in product((5, 8, 9), repeat=3) if isqrt(prod(t)) ** 2 == prod(t)}
assert sq == {(9, 9, 9), (5, 5, 9), (8, 8, 9)}
assert Counter(tuple(sorted(two[e] for e in t)) for t in good) == {(9, 9, 9): 1, (5, 5, 9): 6, (8, 8, 9): 6}
assert (9 * 5 * 5, 9 * 8 * 8, 9 * 9 * 9) == (15**2, 24**2, 27**2)
assert {tau(a) for a, _ in P} == {15, 24, 27}
assert (3 * 1 * 1, 3 * 5 * 5) == (3, 75)  # both fives the same way: 3 against 75, no tie

# traps
un = {frozenset(p) for p in P}
assert sum(a == b for a, b in P) == 1  # A
assert sum(len(s) == 2 for s in un) == 6  # B
assert len(un) == 7  # C
assert sum(a != b for a, b in P) == 12  # D

# variant: ab = 210^2
V = pairs(210**2)
assert 210 == 2 * 3 * 5 * 7 and 210**2 == 44_100 and len(V) == 19
s2 = {e: F(e + 1, 3 - e) for e in range(3)}
assert list(s2.values()) == [F(1, 3), 1, 3]
kinds = Counter(sum(s2[e] != 1 for e in t) for t in product(range(3), repeat=4) if prod(s2[e] for e in t) == 1)
assert kinds == {0: 1, 2: 12, 4: 6} and 1 + 12 + 6 == 19

# script shape
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines)
print('all checks pass;', len(lines), 'lines;', P)
