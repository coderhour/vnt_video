"""Checks for 2^2024 mod 2024 (answer 1864, choice E) and the variant 2^1000 mod 2024 (answer 1024)."""
import json
import re
from math import gcd
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json')
MODS = (8, 11, 23)


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c4-073' and 'prompt' in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


def fits(*r):
    return [n for n in range(2024) if tuple(n % m for m in MODS) == r]


# Direct answers: exact big integers, and by doubling one step at a time
assert 8 * 11 * 23 == 2024 and gcd(8, 11) == gcd(8, 23) == gcd(11, 23) == 1
assert 2**2024 % 2024 == 1864 and 2**1000 % 2024 == 1024 == 2**10
r = 1
for _ in range(2024):
    r = r * 2 % 2024
assert r == 1864
assert len(str(2**2024)) == 610
q = find(json.loads(BANK.read_text()))
CHOICES = [16, 24, 93, 1288, 1864]
assert [int(c.strip('\\()')) for c in q['choices']] == CHOICES
assert q['correct_index'] == 4

# Solution 1: doubling, keeping the remainder
assert [2**k % 8 for k in range(1, 7)] == [2, 4, 0, 0, 0, 0]
LOOPS = {11: [2, 4, 8, 5, 10, 9, 7, 3, 6, 1], 23: [2, 4, 8, 16, 9, 18, 13, 3, 6, 12, 1]}
for m, loop in LOOPS.items():
    assert loop == [2**k % m for k in range(1, len(loop) + 1)]
    assert loop.index(1) == len(loop) - 1
assert 2024 == 202 * 10 + 4 == 184 * 11
assert 16 == 11 + 5 and 2**11 == 2048 == 89 * 23 + 1
assert [2**2024 % m for m in MODS] == [0, 5, 1]

# Combine
assert 23 == 2 * 11 + 1
assert [(1 + 23 * j, (1 + 23 * j) % 11) for j in range(5)] == [(1, 1), (24, 2), (47, 3), (70, 4), (93, 5)]
assert 11 * 23 == 253 == 31 * 8 + 5 and 93 == 11 * 8 + 5
fit = [n for n in range(2024) if n % 11 == 5 and n % 23 == 1]
assert fit == [93, 346, 599, 852, 1105, 1358, 1611, 1864]
assert [n % 8 for n in fit] == [5, 2, 7, 4, 1, 6, 3, 0]
assert 7 * 253 == 1771 and 1771 + 93 == 1864 and 1864 + 2024 == 3888
assert fits(0, 5, 1) == [1864]

# Solution 2: the loop of 24
assert 2048 == 2024 + 24 and 24 * 24 == 576
P24 = [24**k % 2024 for k in range(1, 12)]
assert P24 == [24, 576, 1680, 1864, 208, 944, 392, 1312, 1128, 760, 24] and len(set(P24)) == 10
assert 576 * 24 == 13824 == 6 * 2024 + 1680 and 1680 * 24 == 40320 == 19 * 2024 + 1864
assert 760 * 24 == 18240 == 9 * 2024 + 24
assert 184 == 18 * 10 + 4 and 24**184 % 2024 == 1864

# Trap table: remainders by 8, 11, 23, and the story of each wrong choice
assert [[c % m for m in MODS] for c in CHOICES] == [[0, 5, 16], [0, 2, 1], [5, 5, 1], [0, 1, 0], [0, 5, 1]]
assert min(n for n in range(2024) if n % 8 == 0 and n % 11 == 5) == 16   # forgets 23
assert min(n for n in range(1, 2024) if n % 8 == 0 and n % 23 == 1) == 24  # forgets 11
assert min(fit) == 93                                                    # forgets 8
assert fits(0, 1, 0) == [1288] and 1288 == 56 * 23 == 117 * 11 + 1

# Variant
assert 1000 == 100 * 10 == 90 * 11 + 10 and LOOPS[23][9] == 12
assert [2**1000 % m for m in MODS] == [0, 1, 12] == [1024 % m for m in MODS]
assert 12 == 11 + 1 == 8 + 4
assert [12 + 253 * j for j in range(5)] == [12, 265, 518, 771, 1024]
assert [(12 + 253 * j) % 8 for j in range(5)] == [4, 1, 6, 3, 0]
assert 4 * 253 == 1012 and fits(0, 1, 12) == [1024]

# Script and package limits
script = json.loads((HERE / 'narration.json').read_text())
lines = [re.sub(r'<[^>]+> ?', '', l) for s in script['scenes'] for l in s['lines']]
assert len(lines) <= 58, len(lines)
assert max(map(len, lines)) <= 105, max(lines, key=len)
meta = json.loads((HERE.parents[3] / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60
print('all checks pass;', len(lines), 'lines; title', len(meta['title']), 'chars; longest', sorted(((len(l), l) for l in lines))[-5:])
