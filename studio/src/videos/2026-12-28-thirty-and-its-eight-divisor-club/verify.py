#!/usr/bin/env python3
"""Verify amc_practice_amc10_number_theory_template:c4-001 and every number the narration states."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json')

def divs(n): return [k for k in range(1, n + 1) if n % k == 0]
D = {n: len(divs(n)) for n in range(1, 1000)}
P = [p for p in range(2, 400) if D[p] == 2]
def primes(a, b): return [p for p in P if a <= p <= b]
N = 300

# --- main question: brute force ---
CHOICES, CORRECT = [44, 47, 49, 52, 55], 2
sols = [n for n in range(1, N + 1) if D[n] == 8]
assert len(sols) == 49 == CHOICES[CORRECT]
if BANK.exists():
    d = json.loads(BANK.read_text())
    q = next(q for q in (d['questions'] if isinstance(d, dict) else d) if q['id'] == 'c4-001')
    assert q['correct_index'] == CORRECT and [int(c.strip('\\()')) for c in q['choices']] == CHOICES

# intro, asked, rule
assert divs(30) == [1, 2, 3, 5, 6, 10, 15, 30]
assert divs(12) == [1, 2, 3, 4, 6, 12] and 12 == 2**2 * 3 and (2 + 1) * (1 + 1) == 6
# shapes: multiplications (factors >= 2) that make 8
assert [(a, b) for a in range(2, 9) for b in range(2, a + 1) if a * b == 8] == [(4, 2)] and 2 * 2 * 2 == 8

# shape 1: p^7
s7 = [p**7 for p in P if p**7 <= N]
assert s7 == [128] and 3**7 == 2187 > 2000

# shape 2: p^3 q
cube = {p: [q for q in P if q != p and p**3 * q <= N] for p in P}
assert 37 < N / 8 == 37.5 and cube[2] == primes(3, 37) and len(cube[2]) == 11
assert cube[3] == [2, 5, 7, 11] and cube[5] == [2] and 7**3 == 343 > N
s3 = [p**3 * q for p in P for q in cube[p]]
assert len(s3) == 11 + 4 + 1 == 16

# shape 3: p < q < r
trio = {}
for p in P:
    for q in P:
        rs = [r for r in P if p < q < r and p * q * r <= N]
        if rs: trio[p, q] = rs
assert N / 6 == 50
assert trio == {(2, 3): primes(5, 47), (2, 5): primes(7, 29), (2, 7): [11, 13, 17, 19], (2, 11): [13],
                (3, 5): primes(7, 19), (3, 7): [11, 13]}
assert [len(v) for v in trio.values()] == [13, 7, 4, 1, 5, 2] and 13 + 7 + 4 + 1 + 5 + 2 == 32
assert min(2 * 13 * 17, 3 * 11 * 13, 5 * 7 * 11) == 385 > N  # every other starting pair, with the next prime
s1 = [p * q * r for (p, q), rs in trio.items() for r in rs]
assert sorted(s7 + s3 + s1) == sols and 1 + 16 + 32 == 49  # no overlap, nothing missing

# solution 2: sort by twos
def twos(n):
    k = 0
    while n % 2 == 0: n //= 2; k += 1
    return k
by = {k: [n for n in sols if twos(n) == k] for k in range(9)}
assert [len(by[k]) for k in range(9)] == [10, 27, 0, 11, 0, 0, 0, 1, 0] and 10 + 27 + 11 + 1 == 49
assert len([n for n in by[0] if n % 27]) == 5 + 2 and [n for n in by[0] if n % 27 == 0] == [27 * 5, 27 * 7, 27 * 11]
assert all(D[2**k * m] == (k + 1) * D[m] for k in range(1, 8) for m in range(1, 999 // 2**k + 1, 2))
odd4 = [m for m in range(1, 151, 2) if D[m] == 4]
assert [2 * m for m in odd4] == by[1] and D[150] != 4 and max(odd4) < 150
semi = [[p * q for q in P if q > p and p * q <= 150] for p in (3, 5, 7, 11, 13)]
assert [len(s) for s in semi] == [13, 7, 4, 1, 0]
assert sorted(sum(semi, []) + [27, 125]) == odd4 and 13 + 7 + 4 + 1 + 2 == 27
assert by[3] == [8 * p for p in primes(3, 37)] and by[7] == [128]

# traps
assert 1 + 11 + 32 == 44 and len(cube[3]) + len(cube[5]) == 5                 # A: only 2 cubed
assert 49 - len({2**7, 5**3 * 2}) == 47                                       # B: missed 128 and 250
def nxt(p, used): return next(q for q in P if q > p and q not in used)
far3 = [p**3 * nxt(max(cube[p]), {p}) for p in (2, 3, 5)]
assert far3 == [8 * 41, 27 * 13, 125 * 3] == [328, 351, 375] and min(far3) > N and 49 + 3 == 52  # D
far1 = [p * q * nxt(max(rs), {p, q}) for (p, q), rs in trio.items()]
assert far1 == [6 * 53, 10 * 31, 14 * 23, 22 * 17, 15 * 23, 21 * 17] == [318, 310, 322, 374, 345, 357]
assert min(far1) > N and 49 + 6 == 55                                         # E

# variant: exactly 6 divisors, up to 100
v = [n for n in range(1, 101) if D[n] == 6]
sq = {p: [q for q in P if q != p and p * p * q <= 100] for p in P}
assert 2**5 == 32 and 3**5 == 243 > 100
assert sq[2] == primes(3, 23) and len(sq[2]) == 8
assert sq[3] == [2, 5, 7, 11] and sq[5] == [2, 3] and sq[7] == [2] and not sq[11]
assert sorted([32] + [p * p * q for p in P for q in sq[p]]) == v
VARIANT = len(v)
assert VARIANT == 1 + 8 + 4 + 2 + 1 == 16

lines = [l for s in json.loads((HERE / 'narration.json').read_text())['scenes'] for l in s['lines']]
assert len(lines) <= 58
print('OK: answer', CHOICES[CORRECT], '(C), variant', VARIANT, '| lines', len(lines))
