"""verify.py for 2026-12-24-never-square-difference (amc_practice_amc8_mixed_template:c1-433).
How many whole numbers from 1 to 100 cannot be written as a^2 - b^2 (a, b whole, 0 allowed)?  Answer 25; variant 1..50 -> 13."""

CHOICES = [24, 25, 26, 49, 50]
CORRECT_INDEX = 1


def reachable(lo, hi):
    """Numbers in [lo, hi] equal to a^2 - b^2. If a > b then a^2 - b^2 >= 2a - 1, so a <= (hi + 1) / 2 is enough."""
    return {a * a - b * b for a in range(hi + 2) for b in range(a + 1) if lo <= a * a - b * b <= hi}


R = reachable(1, 100)
fails = [n for n in range(1, 101) if n not in R]
assert len(fails) == 25 == CHOICES[CORRECT_INDEX]
assert fails == list(range(2, 101, 4)) and fails[:4] == [2, 6, 10, 14] and fails[-1] == 98
assert R == {n for n in range(1, 101) if n % 2 == 1 or n % 4 == 0}

# asked
assert 9 - 4 == 5 and 5 in R and 4 ** 2 - 0 ** 2 == 16

# sol1-gaps: neighbour gaps are the odd numbers
sq = [k * k for k in range(60)]
assert sq[:5] == [0, 1, 4, 9, 16]
assert [sq[1] - sq[0], sq[2] - sq[1], sq[3] - sq[2]] == [1, 3, 5]
assert [sq[k + 1] - sq[k] for k in range(50)] == list(range(1, 100, 2)) and len(range(1, 100, 2)) == 50
assert 50 ** 2 - 49 ** 2 == 99

# sol1-skip: skipping one square gives the multiples of 4
assert [sq[2] - sq[0], sq[3] - sq[1], sq[4] - sq[2]] == [4, 8, 12]
assert [sq[k + 2] - sq[k] for k in range(25)] == list(range(4, 101, 4))
assert 26 ** 2 - 24 ** 2 == 100

# sol1-never: difference and sum are 2b apart, so they match in parity; the product is odd or a multiple of 4
for a in range(60):
    for b in range(a + 1):
        p, q = a - b, a + b
        assert q - p == 2 * b and p % 2 == q % 2 and p * q == a * a - b * b
        assert (p * q) % 2 == 1 if p % 2 else (p * q) % 4 == 0
assert [(p, 6 // p) for p in (1, 2) if 6 % p == 0] == [(1, 6), (2, 3)]
assert all(p % 2 != (6 // p) % 2 for p in (1, 2))
# groups of four: 1-4, 5-8, ..., 97-100, one failing number in each
groups = [range(s, s + 4) for s in range(1, 101, 4)]
assert groups[-1][-1] == 100 and all(sum(n in fails for n in g) == 1 for g in groups)
assert len(groups) == 100 // 4 == 25

# sol2: leftovers of squares after dividing by 4
assert all((k * k) % 4 == (k % 2) for k in range(1000))
assert 9 == 8 + 1 and 25 == 24 + 1 and 8 % 4 == 24 % 4 == 0
assert {(x - y) % 4 for x in (0, 1) for y in (0, 1)} == {0, 1, 3}
assert 98 - 2 == 96 and 96 // 4 == 24 and 24 + 1 == 25

# traps, as spoken
assert len(range(2, 95, 4)) == 24 == CHOICES[0] and 98 == 96 + 2 and 96 % 4 == 0 and 98 in fails
assert len(range(2, 103, 4)) == 26 == CHOICES[2] and range(2, 103, 4)[-1] == 102 > 100
evens = [n for n in range(1, 101) if n % 2 == 0]
assert len([n for n in evens if n != 4]) == 49 == CHOICES[3] and 4 - 0 == 4 and 9 - 1 == 8
assert len([n for n in range(1, 101) if n % 2]) == 50 == CHOICES[4]

# variant: 1 to 50
RV = reachable(1, 50)
fv = [n for n in range(1, 51) if n not in RV]
assert fv == list(range(2, 51, 4)) and fv[:3] == [2, 6, 10] and fv[-1] == 50
assert len(fv) == 13 and 50 - 2 == 48 == 12 * 4 and 12 + 1 == 13 and 48 % 4 == 0
assert 13 not in CHOICES

# recap: every other whole number can be made (0 included)
assert reachable(0, 200) == {n for n in range(201) if n % 4 != 2}
print("all checks pass: answer 25 (index 1), variant 13")
