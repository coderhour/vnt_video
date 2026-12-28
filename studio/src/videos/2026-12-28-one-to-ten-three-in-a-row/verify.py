"""Verify every number in 2026-12-28-one-to-ten-three-in-a-row (bank amc_practice_amc10_counting_template:c1-453).

Q: how many subsets of {1..10} contain three consecutive integers? 464, 504, 512, 520, 560; correct_index 3 -> 520.
Variant: subsets of {1..6} containing at least two numbers in a row -> 43.
"""
import json
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES, CORRECT_INDEX = [464, 504, 512, 520, 560], 3
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json')
if bank.exists():
    raw = json.loads(bank.read_text())
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c1-453': return o
            o = list(o.values())
        if isinstance(o, list):
            for x in o:
                r = find(x)
                if r: return r
    q = find(raw)
    assert [int(c.strip('\\()')) for c in q['choices']] == CHOICES and q['correct_index'] == CORRECT_INDEX


def picks(n):  # '1' = number is in the subset
    return [''.join(p) for p in product('01', repeat=n)]

def good(n, k=3):
    return [s for s in picks(n) if '1' * k not in s]

def rows(n_max, k):
    out = {}
    for n in range(1, n_max + 1):
        c = [0] * k
        for s in good(n, k):
            c[len(s) - len(s.rstrip('1'))] += 1
        out[n] = c
    return out

# answer, brute force
bad = [s for s in picks(10) if '111' in s]
assert 2 ** 10 == 1024 and len(good(10)) == 504 and len(bad) == 520 == CHOICES[CORRECT_INDEX]

# Solution 1: the streak table as spoken
r = rows(10, 3)
assert r == {1: [1, 1, 0], 2: [2, 1, 1], 3: [4, 2, 1], 4: [7, 4, 2], 5: [13, 7, 4], 6: [24, 13, 7],
             7: [44, 24, 13], 8: [81, 44, 24], 9: [149, 81, 44], 10: [274, 149, 81]}
t = {0: 1, **{n: sum(c) for n, c in r.items()}}
assert [t[n] for n in range(1, 11)] == [2, 4, 7, 13, 24, 44, 81, 149, 274, 504]
for n in range(2, 11):
    assert r[n] == [t[n - 1], r[n - 1][0], r[n - 1][1]]
for n in range(4, 11):
    assert t[n] == t[n - 1] + t[n - 2] + t[n - 3]
assert set(picks(3)) - set(good(3)) == {'111'}
assert 1024 - 504 == 520
assert '111' not in '0110110000'  # asked: the pick 2, 3, 5, 6 does not count

# Solution 2: by where the first run of three starts
first = {s: sum(p.find('111') == s - 1 for p in bad) for s in range(1, 9)}
assert first == {1: 128, 2: 64, 3: 64, 4: 64, 5: 56, 6: 52, 7: 48, 8: 44}
assert (2 ** 7, 2 ** 6, 2 * 32, 4 * 16, 7 * 8, 13 * 4, 24 * 2, 44) == tuple(first.values())
assert (t[3], t[4], t[5], t[6]) == (7, 13, 24, 44)
assert 128 + 3 * 64 + 56 + 52 + 48 + 44 == 520

# traps
assert 1024 // 2 == 512 == CHOICES[2] and t[10] == 504 == CHOICES[1]
def runs(p):
    return sum(len(x) >= 3 for x in p.split('0'))
assert {runs(p) for p in bad} == {1, 2}
twice = [p for p in bad if runs(p) == 2]
assert '1110111000' in twice and len(twice) == 56          # 1,2,3,5,6,7
assert 128 + 7 * 64 == 576 == sum(map(runs, bad))          # counted once per run start, front not checked
assert 576 - 56 == 520 and 520 - 56 == 464 == CHOICES[0]   # taken away twice: only one-run subsets left
assert sum(runs(p) == 1 for p in bad) == 464
assert 1024 - 464 == 560 == CHOICES[4]

# variant: {1..6}, at least two in a row
v = rows(6, 2)
assert v == {1: [1, 1], 2: [2, 1], 3: [3, 2], 4: [5, 3], 5: [8, 5], 6: [13, 8]}
assert [sum(v[n]) for n in range(1, 7)] == [2, 3, 5, 8, 13, 21]
assert 2 ** 6 == 64 and sum('11' in p for p in picks(6)) == 43 == 64 - 21 and 43 not in CHOICES

# script format
n = json.loads((HERE / 'narration.json').read_text())
lines = [x for s in n['scenes'] for x in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
print('answer 520 | variant 43 |', len(lines), 'lines | all checks pass')
