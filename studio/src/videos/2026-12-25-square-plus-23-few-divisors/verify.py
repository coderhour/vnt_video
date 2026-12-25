"""Checks for amc_practice_amc10_number_theory_template:c3-022 and every number the script says. Run from anywhere."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def divs(n):
    small = [d for d in range(1, int(n**0.5) + 1) if n % d == 0]
    return sorted({e for d in small for e in (d, n // d)})


def tau(n):
    return len(divs(n))


N = 10_000
sieve = [False, False] + [True] * (N - 2)
for i in range(2, 101):
    if sieve[i]:
        sieve[i * i::i] = [False] * len(sieve[i * i::i])
primes = [i for i, v in enumerate(sieve) if v]


def good(c, ps=primes):
    return [p for p in ps if tau(p * p + c) <= 12]


# main answer by brute force (the proof below covers every larger prime)
assert good(23, primes[:600]) == [2, 3, 5, 7] and sum([2, 3, 5, 7]) == 17
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c3-022':
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for v in o if (r := find(v))), None)
    q = find(json.loads(bank.read_text()))
    assert '17' in q['choices'][q['correct_index']] and q['correct_index'] == 3

# spoken table: p -> (p^2 + 23, divisor count)
table = {2: (27, 4), 3: (32, 6), 5: (48, 10), 7: (72, 12), 11: (144, 15), 13: (192, 14), 17: (312, 16), 19: (384, 16), 23: (552, 16)}
for p, (n, t) in table.items():
    assert p * p + 23 == n and tau(n) == t
assert [p for p in primes if p <= 23] == list(table)
assert 27 == 3**3 and divs(27) == [1, 3, 9, 27] and 32 == 2**5
assert 48 == 2**4 * 3 and 72 == 2**3 * 3**2 and 144 == 2**4 * 3**2

# solution 1: multiples of 24
assert all((p * p - 1) % 24 == 0 and (p * p + 23) % 24 == 0 and (p * p + 71) % 24 == 0 for p in primes if p > 3)
few = [n for n in range(24, 100_001, 24) if tau(n) <= 12]
assert few == [24, 48, 72, 96] and [tau(n) for n in few] == [8, 10, 12, 12]
assert (tau(192), tau(24 * 9), tau(24 * 6)) == (14, 16, 15)
assert min(tau(24 * k) for k in range(1, 5000) if any(k % q == 0 for q in primes[2:25])) == 16
assert [n - 23 for n in (24, 48, 96, 72)] == [1, 25, 73, 49]

# solution 2: past 24^2, the eight divisors of 24 and their partners are 16 different divisors
assert divs(24) == [1, 2, 3, 4, 6, 8, 12, 24] and 24 * 24 == 576
for n in range(600, 50_000, 24):
    assert len(set(divs(24)) | {n // d for d in divs(24)}) == 16 and min(n // d for d in divs(24)) > 24
assert 23**2 + 23 <= 576 < 29**2 + 23

# traps
assert 2 + 3 + 5 == 10 and 5 + 7 == 12 and 3 + 5 + 7 == 15 and 2 + 3 + 5 + 7 + 11 == 28
assert [p for p in table if table[p][1] < 12] == [2, 3, 5]

# variant: p^2 + 71
assert good(71, primes[:600]) == [2, 3, 5]
assert [(n, tau(n)) for n in (4 + 71, 9 + 71, 25 + 71, 49 + 71)] == [(75, 6), (80, 10), (96, 12), (120, 16)]
assert [n - 71 for n in few] == [-47, -23, 1, 25]

n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines)
print('all checks pass;', len(lines), 'lines,', sum(len(l.split()) for l in lines), 'words')
