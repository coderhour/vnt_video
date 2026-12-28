"""Verify amc_practice_amc10_mock_test_template:c1-536: how many k in 1..100 are never the number of end zeros of n! (19, index 2)."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
v5 = lambda n: 0 if n % 5 else 1 + v5(n // 5)
v2 = lambda n: 0 if n % 2 else 1 + v2(n // 2)

# brute force: end zeros of n! itself, for n = 1..700 (counts never go down, so this covers k up to 150)
Z, f, twos, fives = {0: 0}, 1, 0, 0
for n in range(1, 701):
    f *= n
    s = str(f)
    Z[n] = len(s) - len(s.rstrip('0'))
    twos, fives = twos + v2(n), fives + v5(n)
    assert Z[n] == fives <= twos                     # fives decide
    assert Z[n] - Z[n - 1] == v5(n)                  # changes only at multiples of five, always up
assert Z[700] > 150
reached = set(Z[n] for n in range(1, 701))
missing = [k for k in range(1, 101) if k not in reached]
CHOICES = [16, 17, 19, 20, 24]
assert len(missing) == 19 == CHOICES[2]
assert missing == [5, 11, 17, 23, 29, 30, 36, 42, 48, 54, 60, 61, 67, 73, 79, 85, 91, 92, 98]

# solution 1
assert (Z[5], Z[10], Z[20]) == (1, 2, 4)
assert (Z[24], Z[25], Z[49], Z[50]) == (4, 6, 10, 12) and v5(25) == 2
assert (Z[74], Z[75], Z[99], Z[100]) == (16, 18, 22, 24)
assert v5(125) == 3 and (Z[124], Z[125]) == (28, 31)
assert 500 // 5 == 100 and Z[500] > 100
assert (400 // 5, 400 // 25, 400 // 125) == (80, 16, 3) and 80 + 16 + 3 == 99 == Z[400]
assert Z[405] == 100 and Z[404] == 99
m25 = range(25, 401, 25)
assert len(m25) == 16 and [m for m in m25 if v5(m) == 3] == [125, 250, 375] and max(v5(m) for m in m25) == 3
assert sum(v5(m) - 1 for m in m25) == 16 + 3 == 19
assert [k for m in m25 for k in range(Z[m - 1] + 1, Z[m])] == missing     # which jump skips which numbers

# solution 2
up = {Z[m] for m in range(5, 406, 5)}
assert len(up) == 81 == 405 // 5 and min(up) == 1 and max(up) == 100 and 100 - 81 == 19
assert Z[4] == 0

# wrong choices
assert len(m25) == 16 == CHOICES[0]                                       # one skip per multiple of 25
assert 16 + 1 == 17 == CHOICES[1] and 17 + 2 == 19                        # extra skip for 125 only
stop400 = {Z[n] for n in range(1, 401)}
assert len([k for k in range(1, 101) if k not in stop400]) == 20 == CHOICES[3] and 100 not in stop400
assert Z[100] == 24 == CHOICES[4]

# variant: 1..150
assert (600 // 5, 600 // 25, 600 // 125) == (120, 24, 4) and 120 + 24 + 4 == 148 == Z[600]
assert (Z[605], Z[610]) == (149, 150) and 610 // 5 == 122 and 150 - 122 == 28 == 24 + 4
assert len([k for k in range(1, 151) if k not in reached]) == 28
assert [m for m in range(125, 611, 125)] == [125, 250, 375, 500] and len(range(25, 611, 25)) == 24

# files
scenes = json.loads((HERE / 'narration.json').read_text())['scenes']
assert sum(len(s['lines']) for s in scenes) <= 58
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c1-536': return o
            o = list(o.values())
        return next((r for x in o if (r := find(x))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 2 and [int(c.strip('\\()')) for c in q['choices']] == CHOICES
print('OK: answer 19 (C), variant 28')
