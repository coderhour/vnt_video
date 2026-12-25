"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from fractions import Fraction as F
from itertools import combinations, combinations_with_replacement as cwr
from pathlib import Path

# --- bank question, brute force
def sets(avg, cap, pick=combinations):
    return [t for t in pick(range(1, cap + 1), 3) if sum(F(1, x) for x in t) == F(3, avg)]

SIX = [(6, 20, 30), (6, 21, 28), (7, 14, 28), (8, 12, 24), (9, 12, 18), (10, 12, 15)]
assert sets(12, 30) == SIX
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c7-010' and 'prompt' in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                if (r := find(v)):
                    return r
    q = find(json.loads(bank.read_text()))
    assert q['choices'][q['correct_index']] == r'\(6\)'

# --- wrong choices
rep = sets(12, 30, cwr)
assert len(rep) == 10                                             # D: all repeats allowed
assert [t for t in rep if len(set(t)) == 2] == [(6, 24, 24), (8, 16, 16), (10, 10, 20)]  # C: 6 + 3
assert (12, 12, 12) in rep
def solve_c(a, b, avg):                                           # exact last speed, None if no time left
    left = F(3, avg) - F(1, a) - F(1, b)
    return 1 / left if left > 0 else None
nocap = [(a, b, int(c)) for a in range(5, 12) for b in range(a + 1, 41)
         if (c := solve_c(a, b, 12)) and c.denominator == 1 and c > b]   # b < 40 as 1/b > (1/4 - 1/5)/2
assert len(nocap) == 22                                           # E: no 30 limit
assert sum(t[0] <= 8 for t in SIX) == 4                           # A: stop after slowest = 8

# --- intro guess: 10, 12, 14
mins = [F(60, v) for v in (10, 12, 14)]
assert mins == [6, 5, 4 + F(2, 7)] and sum(mins) == 15 + F(2, 7) > 15
assert 11.7 < 180 / sum(mins) < 11.8

# --- solution 1 in minutes (1 km parts): windows for the middle speed
def windows(avg, cap):
    total, least = F(180, avg), F(60, cap)
    out = {}
    for a in range(1, cap + 1):
        t = F(60, a)
        if total / 3 < t < total - 2 * least:
            left = total - t
            out[a] = [b for b in range(a + 1, cap + 1) if left / 2 < F(60, b) <= left - least]
    return out
W = windows(12, 30)
assert {a: (b[0], b[-1]) for a, b in W.items()} == {
    6: (20, 23), 7: (14, 18), 8: (11, 15), 9: (10, 14), 10: (11, 13), 11: (12, 12)}
hits = [(a, b, int(solve_c(a, b, 12))) for a in W for b in W[a] if solve_c(a, b, 12).denominator == 1]
assert hits == SIX and sum(map(len, W.values())) == 23
print('last speed for each test:')
for a in W:
    print(' ', a, 'uses', F(60, a), 'min, left', 15 - F(60, a), {b: str(solve_c(a, b, 12)) for b in W[a]})

# --- solution 2: prime families, speeds 5..30 (1..4 already use up the whole 1/4)
Q = F(1, 4)
def subsets(fam):
    return [t for n in (1, 2, 3) for t in combinations(fam, n)]
for p, fam in {11: [11, 22], 13: [13, 26], 17: [17], 19: [19], 23: [23], 29: [29], 25: [25], 27: [27], 16: [16]}.items():
    for t in subsets(fam):
        assert sum(F(1, x) for x in t).denominator % p == 0
assert F(1, 11) + F(1, 22) == F(3, 22) and F(1, 13) + F(1, 26) == F(3, 26)
five = {5: 12, 10: 6, 15: 4, 20: 3, 30: 2}
assert all(F(n, 60) == F(1, v) for v, n in five.items())
ok5 = [t for t in subsets(five) if sum(five[v] for v in t) % 5 == 0]
assert ok5 == [(5, 20), (10, 15), (20, 30), (5, 10, 30)]
assert F(15, 60) == Q and Q - F(10, 60) == F(1, 12) and Q - F(5, 60) == F(1, 6) and 12 + 6 + 2 == 20 > 15
seven = {7: 12, 14: 6, 21: 4, 28: 3}
assert all(F(n, 84) == F(1, v) for v, n in seven.items())
ok7 = [t for t in subsets(seven) if sum(seven[v] for v in t) % 7 == 0]
assert ok7 == [(21, 28), (7, 14, 28)] and Q - F(7, 84) == F(1, 6) and F(21, 84) == Q
assert F(1, 8) + F(1, 24) == F(1, 6) and Q - F(1, 6) == F(1, 12)
rest = [v for v in range(5, 31) if v not in five and v not in seven and v not in (8, 24)
        and v not in (11, 22, 13, 26, 17, 19, 23, 29, 25, 27, 16)]
assert rest == [6, 9, 12, 18] and [36 // v for v in rest] == [6, 4, 3, 2]
assert [t for t in combinations(rest, 3) if sum(F(1, x) for x in t) == Q] == [(9, 12, 18)]

# --- variant: average 6, limit 15
assert sets(6, 15) == [(3, 10, 15), (4, 6, 12)]
assert windows(6, 15) == {3: [10, 11], 4: [6, 7], 5: [6]}
print('variant:', {a: {b: str(solve_c(a, b, 6)) for b in bs} for a, bs in windows(6, 15).items()})

# --- script limits
n = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines)
assert all(len(n['captions'].get(l, l)) <= 105 for l in lines), [l for l in lines if len(n['captions'].get(l, l)) > 105]
print(len(lines), 'lines, all checks pass; answer 6 (B), variant 2')
