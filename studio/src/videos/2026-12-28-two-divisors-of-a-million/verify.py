"""Verification for 2026-12-28-two-divisors-of-a-million (amc_practice_amc10_counting_template:c5-115)."""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
lines = {s['id']: s['lines'] for s in json.loads((HERE / 'narration.json').read_text())['scenes']}
bank = json.loads(Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json').read_text())
q = next(x for x in bank['questions'] if x['id'] == 'c5-115')


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def brute(n):
    """Ordered pairs, repeats allowed: divisor count, first|second, equal, either way."""
    ds = divisors(n)
    fwd = sum(b % a == 0 for a in ds for b in ds)
    back = sum(a % b == 0 for a in ds for b in ds)
    both = sum(a % b == 0 and b % a == 0 for a in ds for b in ds)
    either = sum(a % b == 0 or b % a == 0 for a in ds for b in ds)
    return len(ds), fwd, back, both, either


# --- main question ---
N = 10**6
assert N == 1_000_000 == 2**6 * 5**6
k, fwd, back, both, either = brute(N)
assert k == 7 * 7 == 49 and k * k == 2401
assert fwd == back == 28 * 28 == 784 and both == 49
assert either == 784 * 2 - 49 == 1519
p = F(either, k * k)
assert p == F(31, 49) and 1519 // 49 == 31 and 2401 // 49 == 49 and 1519 % 49 == 0
assert round(100 * float(p)) == 63
choices = [F(16, 49), F(4, 7), F(31, 49), F(32, 49), F(5, 7)]
for c, t in zip(choices, q['choices']):
    assert t == r'\(\frac{%d}{%d}\)' % (c.numerator, c.denominator)
assert q['correct_index'] == 2 == choices.index(p)

# examples
assert N % 20 == 0 and N // 20 == 50000 and N % 64 == 0 and N // 64 == 15625
assert 20 % 10 == 0 and 64 % 20 and 20 % 64
assert divisors(20) == [1, 2, 4, 5, 10, 20] and 20 == 2**2 * 5 and 3 * 2 == 6
assert all(N % d == 0 for d in divisors(20))

# solution 1: table of divisor counts, rows = fives, columns = twos
table = [[len(divisors(2**a * 5**b)) for a in range(7)] for b in range(7)]
assert table[0] == [1, 2, 3, 4, 5, 6, 7] and sum(table[0]) == 28
assert all(table[b] == [(b + 1) * x for x in table[0]] for b in range(7))
assert [sum(r) for r in table] == [28, 56, 84, 112, 140, 168, 196] and sum(map(sum, table)) == 784
assert table[1][2] == 6  # the cell of 20

# solution 2: one prime at a time
up = sum(a <= c for a in range(7) for c in range(7))
assert up == 7 + 6 + 5 + 4 + 3 + 2 + 1 == 28 and F(up, 49) == F(4, 7)
assert F(4, 7) ** 2 == F(16, 49) == F(fwd, k * k) and F(both, k * k) == F(1, 49)
assert 2 * F(16, 49) - F(1, 49) == p

# traps
assert 2 * F(16, 49) == choices[3]          # D: equal pairs counted twice
assert F(fwd, k * k) == choices[0]          # A: one direction only
assert F(up, 49) == choices[1]              # B: twos alone, one direction
ties = F(sum(a == c for a in range(7) for c in range(7)), 49)
assert ties == F(1, 7) and F(4, 7) + ties == choices[4]  # E: ties for the twos added again

# --- variant: 1000 ---
vk, vf, vb, vs, ve = brute(1000)
assert 1000 == 2**3 * 5**3 and vk == 4 * 4 == 16
assert F(4 + 3 + 2 + 1, 16) == F(5, 8) and F(5, 8) ** 2 == F(25, 64) == F(vf, 256) == F(vb, 256)
assert F(vs, 256) == F(1, 16) == F(4, 64) and 50 - 4 == 46
v = F(ve, 256)
assert v == F(46, 64) == F(23, 32) and v not in choices

# the script says these results, and only at the reveal
assert 'thirty-one over forty-nine!' in lines['sol1-count'][12]
assert 'twenty-three over thirty-two!' in lines['variant-answer'][4]
early = ' '.join(l for s in ('intro', 'asked', 'try1', 'sol1-table') for l in lines[s]) + ' '.join(lines['sol1-count'][:12])
assert 'thirty-one' not in early
assert sum(map(len, lines.values())) <= 58

print('all checks pass: 10^6 ->', p, '; variant 1000 ->', v)
