"""Checks for amc_practice_amc10_number_theory_template:c1-643 and every number the script says. Run from anywhere."""
import json
from math import factorial, isqrt, prod
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
QID = 'amc_practice_amc10_number_theory_template:c1-643'


def exps(n):
    """Prime exponents of n (n only has primes 2, 3, 5, 7)."""
    out = {}
    for p in (2, 3, 5, 7):
        out[p] = 0
        while n % p == 0:
            n //= p
            out[p] += 1
    assert n == 1
    return out


def square_divisors(n):
    """Straight from the definition: test every root r <= sqrt(n)."""
    return sum(n % (r * r) == 0 for r in range(1, isqrt(n) + 1))


def smooth(limit):
    """All 7-smooth numbers <= limit (a root of a divisor of our products has no other prime)."""
    out = [1]
    for p in (2, 3, 5, 7):
        out = [m * p**e for m in out for e in range(limit.bit_length()) if m * p**e <= limit]
    return out


def stack(n):
    return prod(factorial(k) for k in range(1, n + 1))


M = stack(9)
hits = sorted(r for r in smooth(isqrt(M)) if M % (r * r) == 0)
assert len(hits) == len(set(hits)) == 672 and hits[0] == 1
# the smooth shortcut agrees with testing every root on the smaller stacks
for n in range(1, 8):
    assert square_divisors(stack(n)) == sum(stack(n) % (r * r) == 0 for r in smooth(isqrt(stack(n))))

bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c1-643':
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert '9!' in q['prompt'] and q['choices'][q['correct_index']] == r'\(672\)'

# staircase: 45 blocks, block k appears 10 - k times, product has 22 digits
blocks = [k for row in range(1, 10) for k in range(1, row + 1)]
assert len(blocks) == 45 and prod(blocks) == M and len(str(M)) == 22
assert all(blocks.count(k) == 10 - k for k in range(1, 10))
assert 36 == 2 * 2 * 3 * 3 == 6 * 6

# solution 1
assert exps(M) == {2: 30, 3: 13, 5: 5, 7: 3}
assert [blocks.count(k) * exps(k)[2] for k in (2, 4, 6, 8)] == [8, 12, 4, 6] and 8 + 12 + 4 + 6 == 30
assert [blocks.count(k) * exps(k)[3] for k in (3, 6, 9)] == [7, 4, 2] and 7 + 4 + 2 == 13
evens = {p: len(range(0, e + 1, 2)) for p, e in exps(M).items()}
assert evens == {2: 16, 3: 7, 5: 3, 7: 2}
assert 16 * 7 == 112 and 3 * 2 == 6 and 112 * 6 == 672

# solution 2: pair the rows
f = factorial
for a in (8, 6, 4, 2):
    assert f(a) * f(a + 1) == f(a) ** 2 * (a + 1)
assert M == (f(8) * f(6) * f(4) * f(2)) ** 2 * 9 * 7 * 5 * 3
R = 3 * f(8) * f(6) * f(4) * f(2)
assert M == R**2 * 7 * 5 * 3
assert all(R % r == 0 for r in hits) and sum(R % r == 0 for r in smooth(R)) == 672
assert [exps(f(a))[2] for a in (8, 6, 4, 2)] == [7, 4, 3, 1]
assert [exps(x)[3] for x in (3, f(8), f(6), f(4), f(2))] == [1, 2, 2, 1, 0]
assert [exps(x)[5] for x in (f(8), f(6), f(4), f(2))] == [1, 1, 0, 0]
assert exps(R) == {2: 15, 3: 6, 5: 2, 7: 1}

# traps
assert 16 * 7 * 3 == 336              # A: sevens left out
assert 30 - 8 == 22 and len(range(0, 23, 2)) == 12 and 12 * 7 * 3 * 2 == 504  # B: the block-2 copies forgotten
assert 720 % 7 and 672 == 7 * 96      # D: not a multiple of 7
assert 16 * 7 * 3 * 4 == 1344         # E: 0, 1, 2 or 3 sevens

# variant: seven rows
V = stack(7)
assert exps(V) == {2: 16, 3: 7, 5: 3, 7: 1}
vb = [k for row in range(1, 8) for k in range(1, row + 1)]
assert [vb.count(k) for k in (2, 4, 6, 3, 5, 7)] == [6, 4, 2, 5, 3, 1] and len(vb) == 28
assert 6 + 8 + 2 == 16 and 5 + 2 == 7
assert square_divisors(V) == 72 == 9 * 4 * 2 * 1

# files
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines)
assert len(set(lines)) == len(lines)
assert all(len(n['captions'].get(l, l)) <= 104 for l in lines), [l for l in lines if len(n['captions'].get(l, l)) > 104]
assert all(('Vantee' not in l) or l == "Hi, I'm Vantee." for l in lines)
m = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert len(m['title']) <= 60 and m['question_id'] == QID and '672' not in m['title'] and 'CHAPTERS' not in m['description'] and '\n0:00 The question' in m['description']
print('all checks pass:', len(lines), 'lines')
