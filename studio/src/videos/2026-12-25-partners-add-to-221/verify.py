"""Checks every number in narration.json. Run: python3 verify.py"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent

def wins(m):
    return [n for n in range(1, m + 1) if (n * n + 1) % m == 0]

# answer and choices
W = wins(221)
assert W == [21, 47, 174, 200] and sum(W) == 442
choices = [21, 68, 221, 442, 663]
assert choices.index(sum(W)) == 3
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json')
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c4-072' and 'prompt' in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (r := find(v)): return r
if bank.exists():
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 3 and [int(c.strip('\\()')) for c in q['choices']] == choices

# solution 1: partners, remainder tables, hunt
assert all((221 - n) ** 2 == 221**2 - 2 * 221 * n + n * n for n in range(222))
assert all(221 - n in W for n in W) and (221**2 + 1) % 221 == 1
assert 13 * 17 == 221
table = [r * r + 1 for r in range(9)]
assert table == [1, 2, 5, 10, 17, 26, 37, 50, 65]
assert [r for r in range(7) if table[r] % 13 == 0] == [5]
assert [r for r in range(9) if table[r] % 17 == 0] == [4]
assert [r for r in range(13) if (r * r + 1) % 13 == 0] == [5, 8]
assert [r for r in range(17) if (r * r + 1) % 17 == 0] == [4, 13]
lst = [n for n in range(1, 111) if n % 17 in (4, 13)]
assert lst == [4, 13, 21, 30, 38, 47, 55, 64, 72, 81, 89, 98, 106]
assert [n % 13 for n in lst] == [4, 0, 8, 4, 12, 8, 3, 12, 7, 3, 11, 7, 2]
assert [n for n in lst if n % 13 in (5, 8)] == [21, 47]
assert 47**2 + 1 == 2210 == 10 * 221
assert 221 - 21 == 200 and 221 - 47 == 174

# solution 2: seats (row = n mod 13, column = n mod 17)
seat = {n: (n % 13, n % 17) for n in range(1, 222)}
assert len(set(seat.values())) == 221
assert {n: seat[n] for n in W} == {21: (8, 4), 47: (8, 13), 174: (5, 4), 200: (5, 13)}
assert {n for n in seat if seat[n][0] in (5, 8) and seat[n][1] in (4, 13)} == set(W)

# traps
assert min(W) == 21 and 21 + 47 == 68 and 3 * 221 == 663

# variant
V = wins(1105)
assert 5 * 13 * 17 == 1105 and len(V) == 8 and sum(V) == 4420 == 4 * 1105
assert [r for r in range(5) if (r * r + 1) % 5 == 0] == [2, 3]
assert all(1105 - n in V for n in V)
assert len({(n % 5, n % 13, n % 17) for n in range(1, 1106)}) == 1105

# narration limits
sc = json.loads((HERE / 'narration.json').read_text())['scenes']
n = sum(len(s['lines']) for s in sc)
assert n <= 60, n
print('all checks pass;', n, 'lines; winners', W, 'sum', sum(W), '| variant', V, sum(V))
