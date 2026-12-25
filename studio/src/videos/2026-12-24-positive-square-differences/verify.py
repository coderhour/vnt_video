"""verify.py for 2026-12-24-positive-square-differences (amc_practice_amc8_number_theory_template:c1-872).
How many whole numbers from 1 to 50 are a^2 - b^2 with a, b POSITIVE whole numbers?  Answer 35; variant 1..30 -> 20."""

CHOICES = [24, 34, 35, 36, 37]
CORRECT_INDEX = 2


def reachable(hi, bmin=1):
    """Numbers in [1, hi] equal to a^2 - b^2 with a, b >= bmin. a > b gives a^2 - b^2 >= 2a - 1, so a <= (hi + 1) / 2."""
    return {a * a - b * b for a in range(bmin, hi + 2) for b in range(bmin, a) if a * a - b * b <= hi}


R = reachable(50)
assert len(R) == 35 == CHOICES[CORRECT_INDEX]
odds = [n for n in range(3, 51) if n % 2]
fours = [n for n in range(8, 51) if n % 4 == 0]
assert R == set(odds) | set(fours) and len(odds) == 24 and len(fours) == 11 and 24 + 11 == 35

# asked
assert 9 - 4 == 5 and 5 in R

# sol1-gaps
sq = [k * k for k in range(1, 60)]
assert sq[:5] == [1, 4, 9, 16, 25]
gaps = [sq[k + 1] - sq[k] for k in range(24)]
assert gaps[:4] == [3, 5, 7, 9] and gaps == odds and odds[-1] == 49
assert 25 ** 2 - 24 ** 2 == 49 and len(range(1, 50, 2)) == 25 and 25 - 1 == 24

# sol1-skip
skips = [sq[k + 2] - sq[k] for k in range(11)]
assert skips[:3] == [9 - 1, 16 - 4, 25 - 9] == [8, 12, 16] and skips == fours and fours[-1] == 48
assert 13 ** 2 - 11 ** 2 == 48 and 8 == 2 * 4 and 48 == 12 * 4 and len(range(2, 13)) == 11

# sol1-never
left = [n for n in range(1, 51) if n not in odds and n not in fours]
assert left == sorted([1, 4] + list(range(2, 51, 4))) and left[:2] == [1, 2] and list(range(2, 51, 4))[:4] == [2, 6, 10, 14]
assert not set(left) & R
for a in range(1, 60):
    for b in range(1, a):
        p, q = a - b, a + b
        assert p * q == a * a - b * b and q - p == 2 * b and q > p and p % 2 == q % 2
        assert (p * q) % 2 == 1 if p % 2 else (p * q) % 4 == 0
pairs = lambda n: [(p, n // p) for p in range(1, n + 1) if n % p == 0 and p <= n // p]
assert pairs(1) == [(1, 1)] and pairs(4) == [(1, 4), (2, 2)]
assert not any(p < q and p % 2 == q % 2 for n in (1, 4) for p, q in pairs(n))

# sol2
assert all((k * k) % 4 == (k % 2) for k in range(1000)) and 9 == 8 + 1 and 25 == 24 + 1
assert {(x - y) % 4 for x in (0, 1) for y in (0, 1)} == {0, 1, 3}
two_more = list(range(2, 51, 4))
assert two_more[-1] == 50 and (50 - 2) // 4 == 12 and len(two_more) == 13 == 12 + 1
R0 = reachable(50, bmin=0)
assert sorted(R0 - R) == [1, 4]                     # exactly the two that need zero
assert 13 + 2 == 15 == len(left) and 50 - 15 == 35 and 15 < 35  # fewer fail than work

# traps, as spoken
assert len(odds) == 24 == CHOICES[0] and 9 - 1 == 8
assert 12 - 2 == 10 and 24 + 10 == 34 == CHOICES[1]
assert len(R | {4}) == 36 == CHOICES[3] and 4 - 0 == 4
assert len(R | {1, 4}) == 37 == CHOICES[4] == len(R0)

# variant: 1 to 30
RV = reachable(30)
vo = [n for n in range(3, 31) if n % 2]
vf = [n for n in range(8, 31) if n % 4 == 0]
assert RV == set(vo) | set(vf) and len(range(1, 30, 2)) == 15 and vo[-1] == 29 and len(vo) == 14
assert vf[0] == 8 == 2 * 4 and vf[-1] == 28 == 7 * 4 and len(vf) == 6 == len(range(2, 8))
assert len(RV) == 14 + 6 == 20 and 20 not in CHOICES

# recap: with positive numbers, exactly the odd numbers from 3 and the multiples of 4 from 8
assert reachable(400) == {n for n in range(1, 401) if (n % 2 and n >= 3) or (n % 4 == 0 and n >= 8)}
print("all checks pass: answer 35 (index 2), variant 20")
