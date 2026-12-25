"""Checks for 2026-12-25-power-2026-vs-6: a^2026 - a^6 divisible by 13, 1 <= a <= 100."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json')

# Answer by exact brute force
win = [a for a in range(1, 101) if (a**2026 - a**6) % 13 == 0]
assert len(win) == 38
if BANK.exists():
    d = json.loads(BANK.read_text())
    qs = d['questions'] if isinstance(d, dict) else d
    q = next(q for q in qs if q.get('id') == 'c1-423')
    assert q['choices'][q['correct_index']] == r'\(38\)'

# Factoring; the two winning groups never overlap
mult = [a for a in range(1, 101) if a % 13 == 0]
ones = [a for a in range(1, 101) if a**2020 % 13 == 1]
assert mult == [13, 26, 39, 52, 65, 78, 91] and len(ones) == 31
assert sorted(mult + ones) == win
assert 2026 - 6 == 2020

# Swap for the remainder
assert (15 * 3, 2 * 3, 45 - 6) == (45, 6, 39) and 39 % 13 == 0

# Solution 1: the doubling clock (hour h holds 2^h)
clock = [pow(2, h, 13) for h in range(1, 13)]
assert clock == [2, 4, 8, 3, 6, 12, 11, 9, 5, 10, 7, 1]
assert sorted(clock) == list(range(1, 13))
assert 12 * 168 == 2016 and 2020 - 2016 == 4
assert [h for h in range(1, 13) if 4 * h % 12 == 0] == [3, 6, 9, 12]
assert sorted(clock[h - 1] for h in (3, 6, 9, 12)) == [1, 5, 8, 12]
assert {a % 13 for a in ones} == {1, 5, 8, 12}
assert 5**4 == 625 == 13 * 48 + 1
block = [a for a in win if a <= 13]
assert block == [1, 5, 8, 12, 13]
assert 7 * 13 == 91 and 7 * 5 == 35
assert [a for a in win if a > 91] == [92, 96, 99] and 35 + 3 == 38

# Solution 2: Fermat, then a^4 - 1 = (a^2 - 1)(a^2 + 1)
for p in (3, 5, 7, 11, 13):
    assert all(pow(a, p - 1, p) == 1 for a in range(1, p))
assert all(a**4 - 1 == (a*a - 1) * (a*a + 1) for a in range(50))
assert [a * a % 13 for a in range(1, 7)] == [1, 4, 9, 3, 12, 10]
assert all(((13 - a)**2 - a * a) % 13 == 0 for a in range(13))
cols = {r: [a for a in range(1, 101) if a % 13 == r] for r in (1, 5, 8, 12, 0)}
assert [len(c) for c in cols.values()] == [8, 8, 8, 7, 7]
assert [c[-1] for c in cols.values()] == [92, 96, 99, 90, 91]

# Traps: 31 no multiples of 13; 22 only a^2 = 1; 62 losers; 100 everything
assert len(win) - 7 == 31
assert sum(a % 13 in (0, 1, 12) for a in range(1, 101)) == 22 == 8 + 7 + 7
assert 100 - 38 == 62
assert 2**4 == 16 == 13 + 3 and 2 not in win

# Variant: a^2026 - a divisible by 7, 1 <= a <= 50
v = [a for a in range(1, 51) if (a**2026 - a) % 7 == 0]
assert len(v) == 29
assert 2025 == 6 * 337 + 3 and 6 * 337 == 2022
assert [a**3 for a in range(1, 7)] == [1, 8, 27, 64, 125, 216]
assert [a**3 % 7 for a in range(1, 7)] == [1, 1, 6, 1, 6, 6]
assert [a for a in v if a <= 7] == [1, 2, 4, 7]
assert 7 * 7 == 49 and 7 * 4 == 28 and [a for a in v if a > 49] == [50]

# Script shape
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60, len(lines)
assert sum('Vantee' in l for l in lines) == 1 and "Hi, I'm Vantee." in lines
m = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert len(m['title']) <= 60, len(m['title'])
print('ok', len(lines), 'lines,', sum(len(l.split()) for l in lines), 'words, longest',
      max(len(l.split()) for l in lines), '| title', len(m['title']))
