"""Checks every number in narration.json. Run: python3 verify.py"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
f = lambda n: n * n + n + 1
wins = lambda m, N: [n for n in range(1, N + 1) if f(n) % m == 0]

# answer and choices
W = wins(91, 1000)
choices = [20, 22, 40, 44, 48]
assert len(W) == 44 == choices[3]
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json')
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c4-076' and 'prompt' in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (r := find(v)): return r
if bank.exists():
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 3 and [int(c.strip('\\()')) for c in q['choices']] == choices

# hook and example
assert f(9) == 81 + 9 + 1 == 91 and f(1) == 3 and 9 in W and 1 not in W

# solution 1: only r matters, table, codes, blocks
for p in (7, 13):
    for k in range(30):
        for r in range(p):
            assert f(p * k + r) == p * (p * k * k + 2 * k * r + k) + f(r)
T = [f(r) for r in range(13)]
assert T == [1, 3, 7, 13, 21, 31, 43, 57, 73, 91, 111, 133, 157]
assert [r for r in range(7) if T[r] % 7 == 0] == [2, 4] and (T[2], T[4]) == (7, 21)
assert [r for r in range(13) if T[r] % 13 == 0] == [3, 9] and (T[3], T[9]) == (13, 91)
assert (9 % 7, 9 % 13) == (2, 9)
assert len({(n % 7, n % 13) for n in range(1, 92)}) == 91 == 7 * 13
B = wins(91, 91)
assert B == [9, 16, 74, 81] and [(n % 7, n % 13) for n in B] == [(2, 9), (2, 3), (4, 9), (4, 3)]
assert 10 * 91 == 910 and 1000 - 910 == 90 and len(wins(91, 910)) == 40 == 10 * 4
assert 1001 == 11 * 91 and (1001 % 7, 1001 % 13) == (0, 0) and f(1001) % 91 == 1
assert [n for n in W if n > 910] == [919, 926, 984, 991] == [910 + n for n in B]

# solution 2: n^2 + n + 1 - 91 = (n - 9)(n + 10), first block n = 1..91
for n in range(1, 1002):
    assert f(n) - 91 == n * n + n - 90 == (n - 9) * (n + 10) and (n + 10) - (n - 9) == 19
low, high = range(1 - 9, 91 - 9 + 1), range(1 + 10, 91 + 10 + 1)
assert [v for v in low if v % 91 == 0] == [0] and [v for v in high if v % 91 == 0] == [91]
m_high = [v for v in high if v % 13 == 0]
assert m_high == [13, 26, 39, 52, 65, 78, 91] and [v - 19 for v in m_high] == [-6, 7, 20, 33, 46, 59, 72]
assert [v for v in m_high if (v - 19) % 7 == 0] == [26] and 26 - 10 == 16 == 7 + 9
m_low = [v for v in low if v % 13 == 0]
assert m_low == [0, 13, 26, 39, 52, 65, 78] and [v + 19 for v in m_low] == [19, 32, 45, 58, 71, 84, 97]
assert [v for v in m_low if (v + 19) % 7 == 0] == [65] and 65 + 9 == 74 == 84 - 10
assert 11 * 4 == 44 == len(wins(91, 1001)) and max(W) == 991

# number chart, 13 per row: (row, column) from 1
assert [((n - 1) // 13 + 1, (n - 1) % 13 + 1) for n in B] == [(1, 9), (2, 3), (6, 9), (7, 3)]

# traps
one = lambda N, r13: [n for n in range(1, N + 1) if n % 7 in (2, 4) and n % 13 == r13]
for r in (3, 9):
    assert len(one(1000, r)) == 22 == 2 * 11 and len(one(910, r)) == 20 == 2 * 10
assert 12 * 4 == 48 and 11 * 91 > 1000

# variant
V = wins(39, 100)
assert V == [16, 22, 55, 61, 94, 100] and len(V) == 6
assert 39 == 3 * 13 and [f(r) for r in range(3)] == [1, 3, 7] and [r for r in range(3) if f(r) % 3 == 0] == [1]
assert wins(39, 39) == [16, 22] and 2 * 39 == 78 and 100 - 78 == 22 and len(wins(39, 78)) == 4
v13 = [n for n in range(1, 23) if f(n) % 13 == 0]
assert v13 == [3, 9, 16, 22] and [n % 3 for n in v13] == [0, 0, 1, 1] and [n for n in V if n > 78] == [94, 100]

# narration format
d = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in d['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(d['captions']) <= set(lines)
assert sum('Vantee' in l for l in lines) == 1 and "Hi, I'm Vantee." in lines
assert not any(ch.isdigit() for l in lines for ch in l)
print('all checks pass:', len(W), 'variant', len(V), 'lines', len(lines))
