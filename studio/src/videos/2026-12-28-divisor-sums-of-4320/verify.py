"""verify.py for 2026-12-28-divisor-sums-of-4320 (amc_practice_amc10_number_theory_template:c1-129).
Brute force: for how many divisors d of 2^5*3^3*5 is the divisor sum of d odd? Checks every number the narration says."""
import json
from pathlib import Path


def divs(n): return [k for k in range(1, n + 1) if n % k == 0]
def sigma(n): return sum(divs(n))
def is_square(n): return round(n ** 0.5) ** 2 == n
def odd_sums(n): return [d for d in divs(n) if sigma(d) % 2]


N = 2 ** 5 * 3 ** 3 * 5
choices = [6, 8, 12, 16, 24]
odd = odd_sums(N)
assert N == 4320 and len(odd) == choices[2] == 12

# bank question (skipped if the vnt repo isn't there)
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json')
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get('id') == 'c1-129' and 'choices' in x: return x
            x = list(x.values())
        if isinstance(x, list):
            for y in x:
                r = find(y)
                if r: return r
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 2 and q['choices'] == [f'\\({c}\\)' for c in choices]

# asked
assert 4 in divs(N) and divs(4) == [1, 2, 4] and sigma(4) == 7

# sol1-grid: 6 columns x 8 rows
rows = [1, 3, 9, 27, 5, 15, 45, 135]
assert rows == [3 ** b * 5 ** c for c in (0, 1) for b in range(4)] and len(rows) == 4 * 2 == 8
assert sorted(rows) == [d for d in divs(N) if d % 2]
assert sorted(r * 2 ** a for r in rows for a in range(6)) == divs(N) and len(divs(N)) == 6 * 8 == 48

# sol1-odd
assert [sigma(r) for r in rows] == [1, 4, 13, 40, 6, 24, 78, 240]
assert [r for r in rows if sigma(r) % 2] == [1, 9]
assert divs(3) == [1, 3] and divs(9) == [1, 3, 9] and divs(5) == [1, 5]
for r in rows:
    assert sigma(r) % 2 == len(divs(r)) % 2
    if r % 5 == 0:   # with a five the terms pair up d <-> 5d
        assert sorted(x for d in divs(r // 5) for x in (d, 5 * d)) == divs(r)
assert [(d, 5 * d) for d in divs(9)] == [(1, 5), (3, 15), (9, 45)] and sorted([1, 5, 3, 15, 9, 45]) == divs(45)
assert set(divs(18)) - set(divs(9)) == {2, 6, 18} and sigma(18) == 39
for r in rows:       # a whole row matches its first cell
    assert len({sigma(r * 2 ** a) % 2 for a in range(6)}) == 1

# sol1-count
assert sorted(odd) == sorted(r * 2 ** a for r in (1, 9) for a in range(6)) and 2 * 6 == 12

# sol2
assert 108 in divs(N) and 108 == 2 ** 2 * 3 ** 3
assert divs(108) == sorted(a * b for a in (1, 2, 4) for b in (1, 3, 9, 27))
assert sigma(108) == (1 + 2 + 4) * (1 + 3 + 9 + 27) == 7 * 40 == 280
for a in range(6):
    for b in range(4):
        for c in range(2):
            s2, s3, s5 = sigma(2 ** a), sigma(3 ** b), sigma(5 ** c)
            assert sigma(2 ** a * 3 ** b * 5 ** c) == s2 * s3 * s5
            assert s2 % 2 == 1 and (s3 % 2 == 1) == (b in (0, 2)) and (s5 % 2 == 1) == (c == 0)
assert sigma(5) == 6 and 6 * 2 * 1 == 12

# traps
E_ = [2 ** a * 3 ** b * 5 ** c for a in range(6) for b in (0, 2) for c in (0, 1)]
assert len(E_) == 6 * 2 * 2 == choices[4]                                    # E: the five stays
A_ = [2 ** a for a in range(6)]
assert len(A_) == choices[0]                                                 # A: only the first row
squares = [d for d in divs(N) if is_square(d)]
assert squares == [1, 4, 9, 16, 36, 144] and len(squares) == 3 * 2 == choices[0]  # A again: squares
assert sigma(2) == 3 and not is_square(2)
assert len(rows) == choices[1] and sigma(3) == 4                             # B: the odd divisors
D_ = set(rows) | {2 * r for r in rows}
assert len(D_) == 8 * 2 == choices[3] and 3 in D_ and D_ <= set(divs(N))      # D: those and their doubles

# variant
V = 3600
assert V == 2 ** 4 * 3 ** 2 * 5 ** 2 and len(odd_sums(V)) == 5 * 2 * 2 == 20
assert sorted(odd_sums(V)) == sorted(2 ** a * 3 ** b * 5 ** c for a in range(5) for b in (0, 2) for c in (0, 2))

# script limits
nar = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
assert sum(len(s['lines']) for s in nar['scenes']) <= 58

print('answer 12 = choice C; variant 20; all checks pass')
