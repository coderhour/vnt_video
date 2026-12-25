"""Checks for amc_practice_amc10_mixed_template:c1-371 and every number the script says. Run from anywhere."""
import json
from itertools import product
from math import gcd, isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent


def sq(n):
    return isqrt(n) ** 2 == n


def pairs(N):
    ds = {e for d in range(1, isqrt(N) + 1) if N % d == 0 for e in (d, N // d)}
    return sorted((a, N // a) for a in ds)


# main answer, straight from the definition
A = pairs(30**4)
P = [p for p in A if sq(gcd(*p))]
assert 30**4 == 810_000 == 2**4 * 3**4 * 5**4 and len(P) == 27
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c1-371':
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert '30^4' in q['prompt'] and q['choices'][q['correct_index']] == r'\(27\)'
    assert [c.strip('\\()') for c in q['choices']] == ['8', '27', '64', '81', '125']

# example floor 18 x 12: side 4 leaves a strip of 2, side 6 is the biggest that fits
assert 18 % 4 == 2 and 12 % 4 == 0 and gcd(18, 12) == 6 == max(t for t in range(1, 13) if 18 % t == 0 == 12 % t)

# solution 1: splits
assert 400 == 2**4 * 5**2 == 20 * 20 and 20 == 2**2 * 5
assert gcd(2**1, 2**3) == 2
good = [e for e in range(5) if min(e, 4 - e) % 2 == 0]
assert good == [0, 2, 4]
assert sorted(2**x * 3**y * 5**z for x, y, z in product(good, repeat=3)) == [a for a, _ in P]
assert 2025 == 3**4 * 5**2 and 400 * 2025 == 30**4 and gcd(400, 2025) == 25 and (400, 2025) in P

# solution 2: both numbers are squares, k * m = 900
assert all(sq(a) and sq(b) for a, b in P) and all(p in P for p in A if sq(p[0]))
assert 900 == 30**2 == 2**2 * 3**2 * 5**2
assert sorted((k * k, m * m) for k, m in pairs(900)) == P

# traps
assert len([t for t in product((0, 4), repeat=3)]) == 8  # A
assert len(A) == 125 == 5**3  # E
assert len([t for t in product((1, 2, 3, 4), repeat=3)]) == 64  # C
assert 3**4 == 81  # D

# variant: ab = 6^5
W = [p for p in pairs(6**5) if sq(gcd(*p))]
assert 6**5 == 7776 and len(W) == 16 and [e for e in range(6) if min(e, 5 - e) % 2 == 0] == [0, 2, 3, 5]
assert not any(sq(a) and sq(b) for a, b in W)

# script shape
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines)
print('all checks pass;', len(lines), 'lines')
