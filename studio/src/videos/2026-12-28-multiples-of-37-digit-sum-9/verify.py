"""Verify 2026-12-28-multiples-of-37-digit-sum-9 (amc_practice_amc10_number_theory_template:c2-067).
How many positive integers less than 1,000,000 are divisible by 37 and have digits that add up to 9?"""
import json
from math import gcd
from pathlib import Path

def ds(n): return sum(map(int, str(n)))
def blocks(n): return divmod(n, 1000)

choices, correct_index = [48, 56, 63, 64, 72], 3
S = [n for n in range(37, 10**6, 37) if ds(n) == 9]
assert len(S) == choices[correct_index] == 4**3 == 64

# solution 1
assert gcd(9, 37) == 1 and 9 * 37 == 333 and 999 == 3 * 333 and 1000 % 333 == 1
assert all(n % 333 == 0 and sum(blocks(n)) == 333 for n in S)
assert all((n - sum(blocks(n))) % 333 == 0 for n in range(10**6))
assert 8 + 6 == 14 and ds(14) == 5 == 14 - 9
for n in S:                                                   # no carry in any column
    a, b = blocks(n)
    assert all(int(x) + int(y) == 3 for x, y in zip(f'{a:03}', f'{b:03}'))
assert [m for m in range(1, 1000) if m % 333 == 0] == [333, 666, 999]
assert [ds(m) for m in (333, 666, 999)] == [9, 18, 27]
assert 120 + 213 == 333 and 120213 in S
assert [(x, y) for x in range(10) for y in range(10) if x + y == 3] == [(0, 3), (1, 2), (2, 1), (3, 0)]

# solution 2: left block with digits 0-3, right block forced
built = [int(f'{a}{b}{c}{3-a}{3-b}{3-c}') for a in range(4) for b in range(4) for c in range(4)]
assert sorted(built) == S
assert 102 + 231 == 333 and 102231 in S
assert 140 + 193 == 333 and ds(140) + ds(193) == 18 and 140193 % 37 == 0
assert all(ds(a) + ds(333 - a) > 9 for a in range(334) if max(map(int, str(a))) > 3)

def borrows(a, b):
    return sum((a % 10**k) + (b % 10**k) >= 10**k for k in (1, 2))
assert all(ds(a) + ds(333 - a) == 9 + 9 * borrows(a, 333 - a) for a in range(334))
assert all(borrows(a, 333 - a) > 0 for a in range(334) if max(map(int, str(a))) > 3)

# traps
assert sum(n >= 10**5 for n in S) == 3 * 4 * 4 == choices[0]          # A: six-digit numbers only
assert 10323 in S
assert len([n for n in S if n != 333]) == choices[2]                 # C: leaves out 333
assert [n for n in S if n < 1000] == [333]
z3 = [n for n in S if set(str(n)) <= {'0', '3'}]
assert len(z3) == 2**3 == 8 and 303030 in z3
assert len(S) - len(z3) == choices[1] and len(S) + len(z3) == choices[4]   # B: left out, E: counted twice

# variant: digit sum 6
V = [n for n in range(37, 10**6, 37) if ds(n) == 6]
assert len(V) == 3**3 == 27 and 27 not in choices
assert 3 * 37 == 111 and 999 == 9 * 111 and 1000 % 111 == 1
assert all(sum(blocks(n)) == 222 for n in V)
assert [m for m in range(111, 1000, 111) if ds(m) == 6] == [222]
assert len([x for x in range(10) if 0 <= 2 - x <= 9]) == 3

# the script itself
N = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in N['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(N['captions']) <= set(lines)
print('ALL OK: answer', len(S), '| variant', len(V), '| lines', len(lines))
