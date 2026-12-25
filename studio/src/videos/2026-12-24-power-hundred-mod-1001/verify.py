"""Checks for 2^100 mod 1001 (answer 562) and the variant 2^90 mod 1001 (answer 155)."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json')


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-422' and 'prompt' in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


# Direct answers
assert 7 * 11 * 13 == 1001
assert 2**100 % 1001 == 562 and 2**90 % 1001 == 155
assert len(str(2**100)) == 31 and str(2**100) == '1267650600228229401496703205376'
q = find(json.loads(BANK.read_text()))
CHOICES = [2, 53, 443, 562, 947]
assert [int(c.strip('\\()')) for c in q['choices']] == CHOICES
assert q['correct_index'] == 3

# Solution 1: loops of doubling (keep the remainder)
LOOPS = {7: [2, 4, 1], 11: [2, 4, 8, 5, 10, 9, 7, 3, 6, 1],
         13: [2, 4, 8, 3, 6, 12, 11, 9, 5, 10, 7, 1]}
for m, loop in LOOPS.items():
    assert loop == [2**k % m for k in range(1, len(loop) + 1)]
    assert loop.index(1) == len(loop) - 1
assert 100 == 33 * 3 + 1 == 10 * 10 == 8 * 12 + 4
assert [2**100 % m for m in (7, 11, 13)] == [2, 1, 3]

# Combine
assert [n % 7 for n in (1, 12, 23)] == [1, 5, 2]
fit = [n for n in range(1001) if n % 7 == 2 and n % 11 == 1]
assert fit == [23 + 77 * j for j in range(13)] and fit[-1] == 947
assert 77 == 6 * 13 - 1
assert [n % 13 for n in fit] == [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 12, 11]
assert 7 * 77 == 539 and 23 + 539 == 562 == 43 * 13 + 3
assert [n for n in fit if n % 13 == 3] == [562]

# Solution 2: squaring
assert 1024 == 1001 + 23 and 23 * 23 == 529
assert 529 * 529 == 279841 == 279 * 1001 + 562 and 279 * 1001 == 279279
assert 562 * 529 == 297298 == 297 * 1001 + 1 and 297 * 1001 == 297297
assert [2**k % 1001 for k in (10, 20, 40, 60, 100)] == [23, 529, 562, 1, 562]

# Trap table: remainders by 7, 11, 13
assert [[c % m for m in (7, 11, 13)] for c in CHOICES] == [
    [2, 2, 2], [4, 9, 1], [2, 3, 1], [2, 1, 3], [2, 1, 11]]

# Variant
assert 90 == 30 * 3 == 9 * 10 == 7 * 12 + 6
assert [2**90 % m for m in (7, 11, 13)] == [1, 1, 12]
assert [n % 13 for n in (1, 78, 155)] == [1, 0, 12]
assert [n for n in range(1001) if (n % 7, n % 11, n % 13) == (1, 1, 12)] == [155]

# Script and package limits
script = json.loads((HERE / 'narration.json').read_text())
n = sum(len(s['lines']) for s in script['scenes'])
assert n <= 62
assert all(len(l) <= 105 for s in script['scenes'] for l in s['lines'])
meta = json.loads((HERE.parents[3] / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60
print('all checks pass;', n, 'lines; title', len(meta['title']), 'chars')
