"""Check every number in the divisor-sum-is-a-power-of-2 video: brute force, both solutions, traps, variant, bank answer."""
import json
from itertools import combinations
from math import prod
from pathlib import Path

HERE = Path(__file__).resolve().parent
QID = 'c4-065'


def sigma(n):  # naive on purpose: independent of the bracket rule
    return sum(k for k in range(1, n + 1) if n % k == 0)


def pow2(m):
    return m > 0 and m & (m - 1) == 0


def prime(n):
    return n > 1 and all(n % k for k in range(2, int(n ** .5) + 1))


def hits(lo, hi):
    return [n for n in range(lo, hi + 1) if pow2(sigma(n))]


# Brute force
assert sigma(6) == 12 and not pow2(12)
ANS = hits(2, 100)
assert ANS == [3, 7, 21, 31, 93]
assert [sigma(n) for n in ANS] == [4, 8, 32, 32, 128]

# Bracket rule: 21, 12, and every n <= 400
assert sigma(21) == 1 + 3 + 7 + 21 == 32 == (1 + 3) * (1 + 7)
assert (1 + 3) + 7 * (1 + 3) == 32


def powers(n):
    out, p = [], 2
    while n > 1:
        k = 0
        while n % p == 0:
            n, k = n // p, k + 1
        if k:
            out.append((p, k))
        p += 1
    return out


for n in range(2, 401):
    br = [sum(p ** i for i in range(k + 1)) for p, k in powers(n)]
    assert sigma(n) == prod(br)
    assert pow2(sigma(n)) == all(map(pow2, br))  # whole is a power of 2 <=> every bracket is

# Solution 1: twos bracket always odd, bigger than 1
assert [sigma(2 ** k) for k in (1, 2, 3)] == [3, 7, 15]
assert all(sigma(2 ** k) % 2 for k in range(1, 10))
# every repeated odd prime power up to 100
rep = {p ** k: sigma(p ** k) for p in range(3, 100) if prime(p) for k in range(2, 7) if p ** k <= 100}
assert rep == {9: 13, 25: 31, 49: 57, 81: 121, 27: 40} and not any(map(pow2, rep.values()))
# one less than a power of 2
assert [2 ** k - 1 for k in range(2, 7)] == [3, 7, 15, 31, 63]
P = [m for m in (3, 7, 15, 31, 63) if prime(m)]
assert P == [3, 7, 31] and 128 - 1 == 127 > 100
assert P == [p for p in range(2, 101) if prime(p) and pow2(p + 1)]
assert (3 * 7, 3 * 31, 7 * 31) == (21, 93, 217) and 3 * 7 * 31 == 651
assert sorted(prod(c) for r in (1, 2, 3) for c in combinations(P, r) if prod(c) <= 100) == ANS

# Solution 2: at most two odd primes, so the sum stays under double n, so under 200
assert 3 * 5 * 7 == 105 > 100
assert all(3 * (p + 1) <= 4 * p for p in range(3, 101)) and 16 / 9 < 2
one = [n for n in range(3, 101, 2) if all(k == 1 for _, k in powers(n))]
assert all(len(powers(n)) <= 2 and sigma(n) < 2 * n <= 200 for n in one)
split = {}
for t in (4, 8, 16, 32, 64, 128):
    pw = [2 ** k for k in range(2, 8)]
    split[t] = [(a,) for a in pw if a == t and prime(a - 1) and a - 1 <= 100]
    split[t] += [(a, b) for a in pw for b in pw if a < b and a * b == t and prime(a - 1) and prime(b - 1)]
assert split == {4: [(4,)], 8: [(8,)], 16: [], 32: [(32,), (4, 8)], 64: [], 128: [(4, 32)]}
assert sorted(prod(x - 1 for x in s) for v in split.values() for s in v) == ANS

# Traps
assert len(P) == 3                                   # A
assert len(ANS) - 1 == 4                             # B: 93 missing
assert sigma(93) == 1 + 3 + 31 + 93 == 128
assert len(hits(1, 100)) == 6 and sigma(1) == 1      # D: counts n = 1
assert len(set(ANS) | {1, 15, 63}) == 8              # E: adds 1, 15 and 63
assert sigma(15) == 1 + 3 + 5 + 15 == 24 == 4 * 6 and sigma(63) == 104 == 13 * 8

# Variant: 100 to 400
assert hits(100, 400) == [127, 217, 381] and [sigma(n) for n in (127, 217, 381)] == [128, 256, 512]
assert prime(127) and 255 == 5 * 51 and 2 ** 9 - 1 == 511 > 400
assert (7 * 31, 3 * 127, 7 * 127) == (217, 381, 889)
odd_rep = {p ** k: sigma(p ** k) for p in range(3, 21) if prime(p) for k in (3, 5) if p ** k <= 400}
assert odd_rep == {27: 40, 125: 156, 243: 364, 343: 400} and not any(map(pow2, odd_rep.values()))
assert all(sigma(p ** k) % 2 for p in range(3, 21) if prime(p) for k in (2, 4) if p ** k <= 400)

# Bank answer (skipped when the vnt repo isn't there)
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == QID and 'choices' in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                r = find(v)
                if r:
                    return r
    q = find(json.loads(bank.read_text()))
    assert q['choices'][q['correct_index']] == r'\(5\)' and q['correct_index'] == 2

# Script limits
nar = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 60 and len(nar['title']) <= 60
assert set(nar['captions']) <= set(lines)
assert all(len(nar['captions'].get(l, l)) <= 105 for l in lines), [l for l in lines if len(l) > 105]
assert sum('Vantee' in l for l in lines) == 1 and "Hi, I'm Vantee." in lines
print('all checks pass:', len(lines), 'lines')
