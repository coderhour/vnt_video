"""Verify amc_practice_amc10_mixed_template:c4-077: pairs m <= n with gcd + lcm = 2026. Answer 7 (C); variant 62 -> 6."""
import json
from math import gcd, lcm
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json')

def pairs(N):
    return [(a, b) for a in range(1, N) for b in range(a, N) if gcd(a, b) + lcm(a, b) == N]
def fpairs(k): return [(x, k // x) for x in range(1, k + 1) if k % x == 0 and x <= k // x]
def prime(p): return p > 1 and all(p % d for d in range(2, int(p**.5) + 1))
def divisors(k): return [d for d in range(1, k + 1) if k % d == 0]

bank = json.loads(BANK.read_text())
q = next(x for x in (bank['questions'] if isinstance(bank, dict) else bank) if x['id'] == 'c4-077')
choices = [4, 6, 7, 8, 14]
assert [int(c.strip('\\()')) for c in q['choices']] == choices

P = pairs(2026)
assert P == [(1, 2025), (2, 2024), (8, 506), (22, 184), (25, 81), (46, 88), (1013, 1013)]
assert len(P) == 7 == choices[q['correct_index']] and q['correct_index'] == 2

# asked
assert (gcd(6, 9), lcm(6, 9)) == (3, 18) and 3 + 18 == 21

# Solution 1: g(1 + xy) = 2026
assert 2026 == 2 * 1013 and prime(1013) and 31**2 < 1013 < 37**2
assert all(1013 % p for p in (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31))
assert divisors(2026) == [1, 2, 1013, 2026]
assert [2026 // g - 1 for g in divisors(2026)] == [2025, 1012, 1, 0]
f1, f2 = fpairs(2025), fpairs(1012)
assert f1 == [(1, 2025), (3, 675), (5, 405), (9, 225), (15, 135), (25, 81), (27, 75), (45, 45)]
assert [p for p in f1 if gcd(*p) == 1] == [(1, 2025), (25, 81)]
assert all(gcd(*p) % 3 == 0 for p in [(3, 675), (9, 225), (15, 135), (27, 75), (45, 45)]) and gcd(5, 405) == 5
assert 25 == 5**2 and 81 == 3**4
assert 1012 == 2 * 2 * 11 * 23
assert f2 == [(1, 1012), (2, 506), (4, 253), (11, 92), (22, 46), (23, 44)]
good = [p for p in f2 if gcd(*p) == 1]
assert good == [(1, 1012), (4, 253), (11, 92), (23, 44)]
assert all(gcd(*p) == 2 or p == (22, 46) and gcd(*p) % 2 == 0 for p in [(2, 506), (22, 46)])
assert [(2 * x, 2 * y) for x, y in good] == [(2, 2024), (8, 506), (22, 184), (46, 88)]
assert (gcd(8, 506), lcm(8, 506)) == (2, 2024) and 2 + 2024 == 2026
assert 2 + 4 + 1 == 7

# Solution 2: LCM = 2026 - GCD, prime blocks
assert [(2026 - g, (2026 - g) // g) for g in (1, 2, 1013)] == [(2025, 2025), (2024, 1012), (1013, 1)] and 2026 - 2026 == 0
assert 81 * 25 == 2025 and 4 * 11 * 23 == 1012
def splits(blocks):  # deal each block whole to x or y: ordered results
    out = {(1, 1)}
    for b in blocks: out = {r for x, y in out for r in ((x * b, y), (x, y * b))}
    return out
for blocks, n in (((81, 25), 4), ((4, 11, 23), 8), ((2, 3, 5), 8)):
    s = splits(blocks)
    assert len(s) == n and len({tuple(sorted(p)) for p in s}) == n // 2
assert splits(()) == {(1, 1)}

# Traps
assert len([p for p in P if p[0] < p[1]]) == 6 == choices[1] and gcd(1013, 1013) + lcm(1013, 1013) == 2026   # B
assert 45**2 == 2025 and len(P + [(45, 45)]) == 8 == choices[3] and gcd(45, 45) + lcm(45, 45) == 90            # D
per_g = [len([p for p in P if gcd(*p) == g]) for g in divisors(2026)]
assert len(divisors(2026)) == 4 == choices[0] and per_g == [2, 4, 1, 0]                                       # A
assert 2 * 7 == 14 == choices[4]                                                                              # E

# Variant
V = pairs(62)
assert V == [(1, 61), (2, 60), (4, 30), (6, 20), (10, 12), (31, 31)] and len(V) == 6 == 1 + 4 + 1
assert 62 == 2 * 31 and divisors(62) == [1, 2, 31, 62] and [62 // g - 1 for g in divisors(62)] == [61, 30, 1, 0]
assert prime(61) and 30 == 2 * 3 * 5
assert [p for p in V if gcd(*p) == 2] == [(2, 60), (4, 30), (6, 20), (10, 12)]

# Script: length and no leftovers from the parent (GCF + LCM = 50 / 46)
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(n.get('captions', {})) <= set(lines)
for w in ('GCF', 'Lydia', 'fifty.', 'AMC 8', 'forty-eight', 'forty-nine', 'smaller number', 'different'):
    assert not any(w in l for l in lines), w
print(f'all checks pass: answer 7 (C), variant 6, {len(lines)} lines')
