"""Asserts every number used in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json, re
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent


def v3(n):
    k = 0
    while n % 3 == 0:
        n, k = n // 3, k + 1
    return k


# the question
N = 2**243 + 1
assert len(str(N)) == 74 and v3(N) == 6
assert 3**6 == 729 and N % 729 == 0 and N % 3**7 != 0
assert v3(18) == 2

# solution 1: the ladder
assert (2**1 + 1, 2**3 + 1, 2**9 + 1, 27 * 19) == (3, 9, 513, 513)
assert [v3(2**e + 1) for e in (1, 3, 9, 27, 81, 243)] == [1, 2, 3, 4, 5, 6]
for x in range(-60, 60):
    assert x**3 + 1 == (x + 1) * (x * x - x + 1) and x * x - x + 1 == (x + 1) ** 2 - 3 * x
    if (x + 1) % 3 == 0 and x != -1:  # recap rule
        assert v3(x * x - x + 1) == 1 and v3(x**3 + 1) == v3(x + 1) + 1
assert 9**2 - 3 * 8 == 81 - 24 == 57 == 3 * 19 and 9 * 57 == 513

# solution 2: (9 - 1)^81 + 1, piece j = choose j nines
assert 243 == 3 * 81 and 2**243 == 8**81
P = [comb(81, j) * 9**j * (-1) ** (81 - j) for j in range(82)]
assert sum(P) + 1 == N and P[0] == -1 and P[1] == 729
assert comb(81, 2) == 81 * 80 // 2 == 81 * 40 == 3240 and v3(P[2]) == 8 and P[2] < 0
assert comb(81, 3) == 81 * 80 * 79 // 6 == 27 * 3160 == 85320 and v3(3160) == 0 and v3(P[3]) == 9
assert all(v3(p) >= 8 for p in P[2:])
assert 2**45 == 8**15 and 15 * 9 == 135 == 27 * 5 and v3(2**45 + 1) == 3
assert all(v3(comb(15, j) * 9**j) > 3 for j in range(2, 16))

# traps
assert 5 == len((3, 9, 27, 81, 243)) and 5 * 2 == 10

# variant
assert v3(17 + 1) == 2 and v3(17**27 + 1) == 5 and [v3(17**e + 1) for e in (1, 3, 9, 27)] == [2, 3, 4, 5]

# bank key
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c4-085' and 'choices' in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert re.search(r'\d+', q['choices'][q['correct_index']]).group() == '6'

# script shape
D = json.loads((HERE / 'narration.json').read_text())
L = [l for s in D['scenes'] for l in s['lines']]
assert len(L) <= 60 and set(D['captions']) <= set(L) and len(D['title']) <= 60
long = [l for l in L if len(D['captions'].get(l, l)) > 105]
assert not long, long
assert not [l for l in L if re.search(r'\d', l.replace('AMC 10-style', ''))]
print('ok:', len(L), 'lines,', sum(len(l.split()) for l in L), 'words')
