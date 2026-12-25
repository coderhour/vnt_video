"""Checks every number in narration.json. Run: python3 verify.py"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
wins = lambda m, N: [n for n in range(1, N + 1) if (n * n - 1) % m == 0]
near = lambda n, p: (n - 1) % p == 0 or (n + 1) % p == 0

# answer and choices
W = wins(105, 2024)
choices = [39, 152, 153, 154, 160]
assert len(W) == 154 == choices[3]
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c2-026' and 'prompt' in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (r := find(v)): return r
if bank.exists():
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 3 and [int(c.strip('\\()')) for c in q['choices']] == choices

# hook and example
assert 34**2 - 1 == 1155 == 105 * 11 == 33 * 35
assert (34 % 3, 34 % 5, 34 % 7) == (1, 4, 6)
assert 1 in W and 1**2 - 1 == 105 * 0

# solution 1: remainders, codes, blocks, leftovers
B = wins(105, 105)
assert B == [1, 29, 34, 41, 64, 71, 76, 104]
for p, r in ((3, {1, 2}), (5, {1, 4}), (7, {1, 6})):
    assert {n % p for n in range(1, 106) if near(n, p)} == r
assert len({(n % 3, n % 5, n % 7) for n in range(1, 106)}) == 105 == 3 * 5 * 7
assert B == [n for n in range(1, 106) if n % 3 in (1, 2) and n % 5 in (1, 4) and n % 7 in (1, 6)]
assert 19 * 105 == 1995 and 2024 - 1995 == 29 and 19 * 8 == 152 == len([n for n in W if n <= 1995])
s7 = [n for n in range(1, 30) if near(n, 7)]
assert s7 == [1, 6, 8, 13, 15, 20, 22, 27, 29]
s5 = [n for n in s7 if near(n, 5)]
assert s5 == [1, 6, 29] and [n for n in s5 if near(n, 3)] == [1, 29]
assert [n for n in W if n > 1995] == [1996, 2024]
assert 1995 == 3 * 5 * 7 * 19 and 2023 == 7 * 289 and 2025 == 15 * 135 and 1996**2 - 1 == 1995 * 1997

# solution 2: multiples of two primes, two away from a multiple of the third
def hunt(two, one):
    return [(m, m + d, m + d // 2) for m in range(two, 105, two) for d in (-2, 2) if (m + d) % one == 0]
assert hunt(35, 3) == [(35, 33, 34), (70, 72, 71)]
assert hunt(21, 5) == [(42, 40, 41), (63, 65, 64)]
assert hunt(15, 7) == [(30, 28, 29), (75, 77, 76)]
assert sorted([1, 104] + [t[2] for a in ((35, 3), (21, 5), (15, 7)) for t in hunt(*a)]) == B
assert 20 * 8 == 160 and 20 * 105 == 2100 and 1995 + 29 == 2024
assert [n for n in B if n > 29] == [34, 41, 64, 71, 76, 104] and 160 - 6 == 154
# number chart, 15 per row: winners sit in columns 1, 4, 11, 14
assert [((n - 1) // 15 + 1, (n - 1) % 15 + 1) for n in B] == [(1, 1), (2, 14), (3, 4), (3, 11), (5, 4), (5, 11), (6, 1), (7, 14)]

# traps
assert len([n for n in range(1, 2025) if near(n, 105)]) == 39 and 34 not in [n for n in range(1, 2025) if near(n, 105)]
assert 20 + 19 == 39 and 152 + 1 == 153

# variant
V = wins(77, 500)
assert len(V) == 26 and wins(77, 77) == [1, 34, 43, 76]
assert 6 * 77 == 462 and 500 - 462 == 38 and [n for n in V if n > 462] == [463, 496]
v11 = [n for n in range(1, 39) if near(n, 11)]
assert v11 == [1, 10, 12, 21, 23, 32, 34] and [n for n in v11 if near(n, 7)] == [1, 34]

# narration format
d = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in d['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(d['captions']) <= set(lines)
assert sum('Vantee' in l for l in lines) == 1 and "Hi, I'm Vantee." in lines
assert not any(ch.isdigit() for l in lines for ch in l)
print('all checks pass:', len(W), 'variant', len(V), 'lines', len(lines))
