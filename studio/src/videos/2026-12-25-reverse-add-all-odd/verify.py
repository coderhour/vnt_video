"""Checks every number spoken in narration.json. Run from anywhere."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
rev = lambda n: int(str(n)[::-1])
digits = lambda n: [int(d) for d in str(n)]
NUMS = [n for n in range(100, 1000) if n % 10]
allodd = lambda s: all(d % 2 for d in digits(s))
alleven = lambda s: all(d % 2 == 0 for d in digits(s))
good = [n for n in NUMS if allodd(n + rev(n))]
split = lambda ns: ({(n // 100, n % 10) for n in ns}, {n // 10 % 10 for n in ns})

# Main question, against the bank entry
CHOICES = [20, 50, 80, 100, 120]
assert CHOICES[3] == len(good) == 100
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json')
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get('id') == 'c1-746' and 'prompt' in x:
                return x
            x = list(x.values())
        if isinstance(x, list):
            return next((r for r in map(find, x) if r), None)
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 3 and [int(c.strip('\\()')) for c in q['choices']] == CHOICES

# Examples
assert 348 + rev(348) == 1191 and allodd(1191)
assert 123 + rev(123) == 444 and not allodd(444)
assert 358 + rev(358) == 1211 and not allodd(1211)

# Solution 1: outer pairs x middle digits
pairs, mids = split(good)
count = lambda ps, t: sum(a + c == t for a, c in ps)
assert {a + c for a, c in pairs} == {11, 13, 15, 17}
assert [count(pairs, t) for t in (11, 13, 15, 17)] == [8, 6, 4, 2] and len(pairs) == 20
assert mids == {0, 1, 2, 3, 4} and len(pairs) * len(mids) == 100

# Solution 2: 101 x outer total + 20 x middle
for n in NUMS:
    a, b, c = digits(n)
    assert n + rev(n) == 101 * (a + c) + 20 * b
    if a + c < 10:
        assert (n + rev(n)) // 10 % 10 % 2 == 0
for t in (11, 13, 15, 17):
    s = [101 * t + 20 * b for b in range(10)]
    assert [x // 10 % 10 for x in s[:5]] == [1, 3, 5, 7, 9]
    assert all(map(allodd, s[:5])) and not any(map(allodd, s[5:]))
    assert all(x // 100 % 10 == t - 10 + 1 for x in s[5:])   # hundreds digit is even from step 5 on
assert [101 * 11 + 20 * b for b in range(6)] == [1111, 1131, 1151, 1171, 1191, 1211]
assert [5 * k for k in (8, 6, 4, 2)] == [40, 30, 20, 10]

# Wrong choices
assert len(pairs) == 20                                   # A
assert len({frozenset(p) for p in pairs}) * 5 == 50       # B: order ignored
assert len(pairs) * 4 == 80 and len(pairs) * 6 == 120     # C, E

# Variant: every digit of the sum even
v = [n for n in NUMS if alleven(n + rev(n))]
vp, vm = split(v)
assert {a + c for a, c in vp} == {2, 4, 6, 8}
assert [count(vp, t) for t in (2, 4, 6, 8)] == [1, 3, 5, 7] and len(vp) == 16
assert vm == {0, 1, 2, 3, 4} and len(v) == 80 == 16 * 5

lines = [l for s in json.loads((HERE / 'narration.json').read_text())['scenes'] for l in s['lines']]
assert len(lines) <= 60 and max(map(len, lines)) <= 112, (len(lines), max(lines, key=len))
print('ok:', len(good), 'variant', len(v), 'lines', len(lines))
