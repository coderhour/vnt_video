"""Verify every number in narration.json for amc_practice_amc10_algebra_template:c2-052."""
import json
from fractions import Fraction as F
from pathlib import Path

choices = [3250, 3299, 3300, 3325, 3350]
correct_index = 2
N, P = 100, 101
A, B, C, D, E = choices

# brute-force answer
S = sum(k * k // P for k in range(1, N + 1))
assert S == 3300 == choices[correct_index] == C

# asked, sol1-split
assert 24 * 101 < 50 * 50 < 25 * 101
assert 30 * 30 == 900 and divmod(900, 101) == (8, 92) and (900 - 92) == 8 * 101
# sol1-squares
SQ = sum(k * k for k in range(1, N + 1))
assert SQ * 6 == 100 * 101 * 201 and SQ == 338350 == 101 * 3350

# sol1-mirror, sol1-partners
def partner(k, m, p):  # m*k, brought back into 1..p//2 with the mirror
    x = m * k % p
    return min(x, p - x)

def check_pairs(m, p):
    """1..p//2 splits into p//4 pairs whose remainders add to p."""
    half = range(1, p // 2 + 1)
    assert m * m == p - 1
    assert all((p - k) ** 2 % p == k * k % p for k in range(1, p))
    assert all(partner(k, m, p) != k and partner(partner(k, m, p), m, p) == k for k in half)
    pairs = {frozenset((k, partner(k, m, p))) for k in half}
    assert all(sum(x * x % p for x in q) == p for q in pairs)
    return len(pairs)

assert check_pairs(10, P) == 25
assert all(k * k % P + (10 * k) ** 2 % P == 101 for k in range(1, N + 1))
assert 20 * 20 == 400 and 400 % 101 == 97 and 4 + 97 == 101
assert (partner(7, 10, P), 101 - 70) == (31, 31) and (partner(12, 10, P), 120 - 101) == (19, 19)
half = sum(k * k % P for k in range(1, 51))
R = sum(k * k % P for k in range(1, N + 1))
assert half == 25 * 101 == 2525 and R == 2 * half == 5050

# sol1-answer, sol2-parts
assert SQ - R == 333300 == 101 * 3300
assert sum(F(k * k, P) for k in range(1, N + 1)) == 3350
assert sum(F(k * k % P, P) for k in range(1, N + 1)) == 50 and 3350 - 50 == S
assert F(50, 100) == F(1, 2)  # average leftover

# traps
assert F(SQ, 101) == E                                  # E: no rounding down
assert F(SQ - half, 101) == D                           # D: only the remainders from 1 to 50
assert F(SQ - 2 * R, 101) == A == 3350 - 100            # A: remainders twice, or 1 off every term
assert F(SQ - 51 * 101, 101) == B == C - 1              # B: 51 partner pairs instead of 50
assert R == 50 * 101

# variant: floor(k^2/37), k = 1..18 (parent: over 17, k = 1..16)
V = sum(k * k // 37 for k in range(1, 19))
SQV = sum(k * k for k in range(1, 19))
assert check_pairs(6, 37) == 9 and 37 // 2 == 18
assert SQV == 2109 == 57 * 37 and 57 - 9 == V == 48

# the script itself: no parent leftovers, the right letter, size limits
n = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
text = ' '.join(lines) + ' '.join(n['captions'].values())
for bad in ('seventeen', 'Uma', 'Choice D.', 'eighty-three', 'Eighty', 'sixty-eight', '17'):
    assert bad not in text, bad
assert 'Three thousand three hundred! Choice C.' in lines and lines[-1].endswith('Keep exploring!')
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
print('all checks pass: answer', S, 'variant', V, 'lines', len(lines))
