"""Checks for k^20 leaving remainder 1 by 100 (answer 40) and the variant k^10 (answer 20)."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json')


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-420' and 'prompt' in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


K = range(1, 101)
win = [k for k in K if k**20 % 100 == 1]
assert len(win) == 40
q = find(json.loads(BANK.read_text()))
CHOICES = [20, 40, 50, 60, 80]
assert [int(c.strip('\\()')) for c in q['choices']] == CHOICES
assert CHOICES[q['correct_index']] == 40

# Solution 1
assert win == [k for k in K if k % 10 in (1, 3, 7, 9)]
assert all(k**20 % 2 == 0 for k in K if k % 2 == 0)
assert all(k**20 % 10 == 5 for k in K if k % 10 == 5)
assert 3**4 == 81 and 3**20 == 81**5 == 3486784401
assert [81**j % 100 for j in range(1, 6)] == [81, 61, 41, 21, 1]
assert [a * 81 for a in (81, 61, 41, 21)] == [6561, 4941, 3321, 1701]
assert [8 * j for j in range(1, 6)] == [8, 16, 24, 32, 40]
for n in range(1, 2000, 10):  # the rule, for numbers ending in 1
    if n // 10 % 2 == 0:
        assert n**5 % 100 == 1
assert 23**2 == 400 + 60 + 60 + 9 == 529
assert [d * d for d in (1, 3, 5, 7, 9)] == [1, 9, 25, 49, 81]
assert all(k * k // 10 % 2 == 0 for k in range(1, 2000, 2))
assert all(k**2 % 10 in (1, 9) and k**4 % 10 == 1 and k**4 // 10 % 2 == 0 for k in win)
assert all(sum(k in win for k in range(10 * g + 1, 10 * g + 11)) == 4 for g in range(10))

# Solution 2
assert all((k - 1) * (k + 1) % 4 == 0 and k**20 % 4 == 1 for k in range(1, 100, 2))
top = [n for n in range(1, 25) if n % 5]
assert len(top) == 20
bottom = [3 * n % 25 for n in top]
print('shuffle row:', bottom)
assert bottom == [3, 6, 9, 12, 18, 21, 24, 2, 8, 11, 14, 17, 23, 1, 4, 7, 13, 16, 19, 22]
for k in K:
    if k % 5:
        assert sorted(k * n % 25 for n in top) == top and k**20 % 25 == 1
P = 1
for n in top:
    P *= n
assert P % 5 and P * (3**20 - 1) % 25 == 0
assert len([k for k in K if k % 2]) == 50 and len([k for k in K if k % 10 == 5]) == 10

# Traps
assert len([k for k in win if k <= 50]) == 20
assert 50 + 10 == 60 == 100 - len(win)
assert len([k for k in K if k % 5]) == 80
assert 2**20 == 1048576 and 5**20 % 100 == 25 and 15**20 % 100 == 25

# Variant: k^10
var = [k for k in K if k**10 % 100 == 1]
assert len(var) == 20 and var == [k for k in K if k % 10 in (1, 9)]
assert 3**10 == 59049 and 7**10 == 282475249 and 9**10 == 3486784401
assert [9**j % 10 for j in range(1, 6)] == [9, 1, 9, 1, 9]
assert all(k**10 % 10 == 9 for k in K if k % 10 in (3, 7))

# Script and package limits
script = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in script['scenes'] for l in s['lines']]
assert len(lines) <= 60 and max(map(len, lines)) <= 100
meta = json.loads((HERE.parents[3] / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60 and '\n0:00 The question' in meta['description']
print('all checks pass;', len(lines), 'lines; title', len(meta['title']), 'chars')
