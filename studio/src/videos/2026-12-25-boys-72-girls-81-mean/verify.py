"""Checks for 2026-12-25-boys-72-girls-81-mean (amc_practice_amc10_algebra_template:c2-017). Run: python3 verify.py"""
import json
from collections import Counter
from fractions import Fraction as F
from math import gcd
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]

def pairs(limit, lo, hi, more_girls=True):
    """{(boys, girls): class mean} for classes of fewer than `limit` students."""
    out = {}
    for b in range(1, limit):
        for g in range(1, limit - b):
            m = F(lo*b + hi*g, b + g)
            if m.denominator == 1 and (g > b or not more_girls):
                out[b, g] = int(m)
    return out

def pack(m, lo, hi):
    """Smallest boys:girls with class mean m: (m-lo)*boys = (hi-m)*girls."""
    d = gcd(m - lo, hi - m)
    return (hi - m)//d, (m - lo)//d

P = pairs(50, 72, 81)
q = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json')
if q.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c2-017': return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    b = find(json.loads(q.read_text()))
    assert '72' in b['prompt'] and '81' in b['prompt'] and b['correct_index'] == 2
    assert b['choices'] == [rf'\({c}\)' for c in (11, 20, 31, 40, 62)]
assert len(P) == 31

# solution 1: four means, their packs, the pairs in each
assert F(72 + 81, 2) == F(153, 2)                       # 76.5, equal numbers
assert Counter(P.values()) == {77: 5, 78: 16, 79: 5, 80: 5}
assert [pack(m, 72, 81) for m in (77, 78, 79, 80)] == [(4, 5), (1, 2), (2, 7), (1, 8)]
for m in range(77, 81):
    b, g = pack(m, 72, 81)
    assert b*(m - 72) == g*(81 - m)
    assert {k for k, v in P.items() if v == m} == {(b*k, g*k) for k in range(1, 49//(b + g) + 1)}
assert list(range(9, 50, 9)) == [9, 18, 27, 36, 45]
assert len(range(3, 50, 3)) == 16 and max(range(3, 50, 3)) == 48

# solution 2: ways for each class size
W = Counter(b + g for b, g in P)
for n in range(2, 50):
    assert W[n] == (4 if n % 9 == 0 else 1 if n % 3 == 0 else 0)
    if n % 9 == 0:
        assert {g for b, g in P if b + g == n} == {n//9*k for k in (5, 6, 7, 8)}
    elif n % 3 == 0:
        assert {g for b, g in P if b + g == n} == {n//3*2}
assert [g for g in range(1, 13) if 9*g % 12 == 0] == [4, 8, 12]
assert sum(n % 9 != 0 for n in range(3, 50, 3)) == 11 and 11*1 + 5*4 == 31

# traps: A 11, B 20, D 40, E 62
assert sum((b + g) % 9 != 0 for b, g in P) == 11
assert sum((b + g) % 9 == 0 for b, g in P) == 4*5 == 20
A = pairs(50, 72, 81, more_girls=False)
assert len(A) == 62 and all((g, b) in A for b, g in A) and set(A.values()) == set(range(73, 81))
assert sum((b + g) % 9 == 0 for b, g in A) == 8*5 == 40

# variant: under 30, means 70 and 76
V = pairs(30, 70, 76)
assert len(V) == 13 and Counter(V.values()) == {74: 9, 75: 4}
assert pack(73, 70, 76) == (1, 1) and pack(74, 70, 76) == (1, 2) and pack(75, 70, 76) == (1, 5)

n = json.loads((HERE / 'narration.json').read_text())
ls = [l for s in n['scenes'] for l in s['lines']]
assert len(ls) <= 60, len(ls)
assert all(len(l) <= 100 for l in ls), [(len(l), l) for l in ls if len(l) > 100]
meta = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60, len(meta['title'])
print('all checks passed; answer 31 (C), variant 13,', len(ls), 'lines, title', len(meta['title']))
