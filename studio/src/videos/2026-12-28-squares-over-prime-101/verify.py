"""Verify every number in narration.json for amc_practice_amc10_mock_test_template:c2-046."""
import json
from fractions import Fraction as F
from pathlib import Path

choices = [3250, 3299, 3300, 3301, 3350]
correct_index = 2
N, P = 100, 101
ks = range(1, N + 1)
rem = {k: k * k % P for k in ks}

# answer by brute force; 101 is prime
S = sum(k * k // P for k in ks)
assert S == 3300 == choices[correct_index]
assert all(P % d for d in range(2, 11))
# intro: three choices one apart, one hundred terms
assert choices[1] + 1 == choices[2] == choices[3] - 1 and len(ks) == 100

# asked: 50^2/101 between 24 and 25
assert 24 < F(50 * 50, P) < 25 and 50 * 50 // P == 24

# sol1-split
assert 30 * 30 == 900 and divmod(900, P) == (8, 92) and F(900 - 92, P) == 8
assert all(k * k // P == F(k * k - rem[k], P) for k in ks)
# sol1-squares
SQ = sum(k * k for k in ks)
assert SQ == F(100 * 101 * 201, 6) == 338350 == 101 * 3350
# sol1-mirror
assert all(rem[P - k] == rem[k] and (P - k) ** 2 - k * k == P * (P - 2 * k) for k in ks)
# sol1-partners
assert 10 * 10 == 100 == P - 1 and rem[1] == 1 and rem[10] == 100
assert rem[2] == 4 and 20 * 20 == 400 and rem[20] == 97 and 4 + 97 == P
assert all((10 * k) ** 2 == 100 * k * k == P * k * k - k * k for k in ks)
assert all(rem[k] + (10 * k) ** 2 % P == P for k in ks)
assert all(rem[k] != 0 for k in ks)


def partner(k):
    """Ten times k, minus 101s, then the mirror if past fifty."""
    m = 10 * k % P
    return m if m <= 50 else P - m


assert 7 * 10 == 70 and P - 70 == 31 == partner(7)
assert 12 * 10 == 120 and 120 - P == 19 == partner(12) and rem[12] == 43 and rem[19] == 58
assert partner(1) == 10 and partner(10) == P - 100 == 1  # partners point back
assert all(1 <= partner(k) <= 50 and partner(k) != k and partner(partner(k)) == k for k in range(1, 51))
pairs = {frozenset((k, partner(k))) for k in range(1, 51)}
assert len(pairs) == 25 and all(sum(rem[x] for x in p) == P for p in pairs)
assert sum(rem[k] for k in range(1, 51)) == 25 * P == 2525
R = sum(rem.values())
assert R == 2 * 2525 == 5050
# sol1-answer
assert SQ - R == 333300 == P * 3300

# sol2
assert sum(F(k * k, P) for k in ks) == 3350
parts = [F(rem[k], P) for k in ks]
assert sum(parts) == 50 and 3350 - 50 == S and sum(parts) / 100 == F(1, 2)

# traps
assert F(SQ, P) == 3350 == choices[4]              # E: no rounding down
assert F(SQ - 2 * R, P) == 3250 == choices[0]      # A: remainders twice
assert 3350 - 100 == 3250 and all(0 < x < 1 for x in parts)  # A: a full one off every term
assert F(SQ - 51 * P, P) == 3299 == choices[1]     # B: fifty-one pairs taken away
assert F(SQ - 49 * P, P) == 3301 == choices[3]     # D: forty-nine pairs taken away
assert R == 50 * P                                 # exactly fifty pairs

# variant: floor(k^2/29), k = 1..28 (parent uses 17)
q = 29
vk = range(1, q)
V = sum(k * k // q for k in vk)
assert V == 252 and V != S and q != 17
assert 12 * 12 == 144 == 145 - 1 and 145 == 5 * q
assert all(k * k % q + (12 * k) ** 2 % q == q for k in vk)
RV = sum(k * k % q for k in vk)
assert len(vk) == 28 and RV == 14 * q
SQV = sum(k * k for k in vk)
assert SQV == 7714 == 266 * q and 266 - 14 == V

# contract: size and leftovers from the parent
nar = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(nar['captions']) <= set(lines)
for bad in ('Uma', 'seventeen', 'eighty-three', 'sixty-eight', 'Choice D.', 'ninety-six'):
    assert not any(bad in l for l in lines), bad
print('all checks pass: answer', S, 'variant', V, 'lines', len(lines))
