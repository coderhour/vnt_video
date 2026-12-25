"""Asserts every number used in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json, re
from itertools import product
from math import lcm
from pathlib import Path

HERE = Path(__file__).resolve().parent


def triples(ab, bc, ca):
    top = max(ab, bc, ca)
    d = [n for n in range(1, top + 1) if top % n == 0 or ab % n == 0 or bc % n == 0]
    return [t for t in product(d, repeat=3) if (lcm(t[0], t[1]), lcm(t[1], t[2]), lcm(t[2], t[0])) == (ab, bc, ca)]


def exps(ab, bc, ca):
    m = max(ab, bc, ca)
    return [t for t in product(range(m + 1), repeat=3)
            if (max(t[0], t[1]), max(t[1], t[2]), max(t[2], t[0])) == (ab, bc, ca)]


# the question
T = triples(60, 90, 180)
assert len(T) == 36
assert {t[0] for t in T} == {4, 12, 20, 60} and {t[2] for t in T} == {9, 18, 45, 90}
assert {t[1] for t in T} == {1, 2, 3, 5, 6, 10, 15, 30}
# hook: a is ALWAYS a multiple of 4, b and c never
assert all(a % 4 == 0 and b % 4 and c % 4 for a, b, c in T)
assert (12, 30, 45) in T

# solution 1, scores in order (a, b, c)
assert (60, 90, 180) == (2**2 * 3 * 5, 2 * 3**2 * 5, 2**2 * 3**2 * 5)
assert set(exps(2, 1, 2)) == {(2, 1, 0), (2, 0, 1), (2, 1, 1)}  # twos
assert set(exps(1, 2, 2)) == {(1, 0, 2), (0, 1, 2), (1, 1, 2)}  # threes
assert set(exps(1, 1, 1)) == {(1, 1, 1), (0, 1, 1), (1, 0, 1), (1, 1, 0)}  # fives
assert 3 * 3 * 4 == 36

# solution 2: grid[a][c] = how many b
grid = [[sum(t[0] == a and t[2] == c for t in T) for c in (9, 18, 45, 90)] for a in (4, 12, 20, 60)]
assert grid == [[0, 0, 1, 2], [0, 0, 2, 4], [1, 2, 2, 4], [2, 4, 4, 8]]
assert [sum(r) for r in grid] == [3, 6, 9, 18]
# halving rule: every prime b must bring halves the 8 divisors of 30
for i, a in enumerate((4, 12, 20, 60)):
    for j, c in enumerate((9, 18, 45, 90)):
        forced = (a % 3 != 0) + (c % 2 != 0) + (a % 5 != 0 or c % 5 != 0)
        assert grid[i][j] == (0 if a % 5 and c % 5 else 8 // 2**forced)

# traps
assert (3 * 3 * 3, 4 * 3 * 4, 4 * 4 * 4, 3 * 3 * 3 * 3) == (27, 48, 64, 81)

# variant
V = triples(36, 12, 36)
assert len(exps(2, 1, 2)) == 3 and len(exps(2, 2, 2)) == 7 and len(V) == 21 == 3 * 7
assert {t[0] for t in V} == {9, 18, 36}

# recap rule: the clue with fewer locks the outside number at the other clues' count
for lo in range(4):
    for hi in range(lo + 1, 5):
        assert all(t[0] == hi for t in exps(hi, lo, hi))

# bank key
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c4-031' and 'choices' in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert re.search(r'\d+', q['choices'][q['correct_index']]).group() == '36'

# script shape
N = json.loads((HERE / 'narration.json').read_text())
L = [l for s in N['scenes'] for l in s['lines']]
assert len(L) <= 60 and set(N['captions']) <= set(L)
assert not [l for l in L if len(N['captions'].get(l, l)) > 105]
assert not [l for l in L if re.search(r'\d', l.replace('AMC 10-style', ''))]
print('ok:', len(L), 'lines,', sum(len(l.split()) for l in L), 'words')
