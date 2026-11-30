"""verify.py for 2026-11-29-square-minus-square (amc_practice_amc8_mock_test_template:c2-663).
Run: python3 verify.py  -- every number the narration states is checked here."""

CHOICES = [50, 73, 75, 76, 100]
CORRECT_INDEX = 2


def reachable(lo, hi, bmin=0):
    """Numbers in [lo, hi] equal to a^2 - b^2 with whole a >= b >= bmin (brute force)."""
    out = set()
    for a in range(0, 200):
        for b in range(bmin, a + 1):
            d = a * a - b * b
            if lo <= d <= hi:
                out.add(d)
    return out


R = reachable(1, 100)
assert len(R) == 75 == CHOICES[CORRECT_INDEX]
# characterization: odd or multiple of 4
assert R == {n for n in range(1, 101) if n % 2 == 1 or n % 4 == 0}
fails = [n for n in range(1, 101) if n not in R]
assert fails == list(range(2, 101, 4)) and len(fails) == 25
assert fails[:4] == [2, 6, 10, 14]
assert 100 - 25 == 75

# asked: 9 - 4 = 5, 16 - 0 = 16
assert 9 - 4 == 5 and 4 ** 2 - 0 ** 2 == 16

# sol1-gaps: squares 0,1,4,9,16,25; neighbour gaps 1,3,5,7 ... all odd
sq = [k * k for k in range(60)]
assert sq[:6] == [0, 1, 4, 9, 16, 25]
gaps = [sq[k + 1] - sq[k] for k in range(50)]
assert gaps[:4] == [1, 3, 5, 7] and gaps == list(range(1, 100, 2))
assert 1 - 0 == 1 and 4 - 1 == 3 and 9 - 4 == 5
odds = [n for n in range(1, 101) if n % 2]
assert len(odds) == 50 and odds[-1] == 99 and 50 ** 2 - 49 ** 2 == 99

# sol1-skip: skip one square -> 4, 8, 12, ... = 4n
skips = [sq[k + 2] - sq[k] for k in range(25)]
assert skips[:3] == [4, 8, 12] and skips == list(range(4, 101, 4))
assert 4 - 0 == 4 and 9 - 1 == 8 and 16 - 4 == 12
assert 26 ** 2 - 24 ** 2 == 100
m4 = [n for n in range(1, 101) if n % 4 == 0]
assert len(m4) == 25 and m4[0] == 4 and m4[-1] == 100
assert 50 + 25 == 75

# sol1-never: (a-b) and (a+b) differ by 2b -> same parity
for a in range(60):
    for b in range(a + 1):
        p, q = a - b, a + b
        assert (q - p) == 2 * b and p % 2 == q % 2
        d = p * q
        assert d == a * a - b * b
        assert d % 2 == 1 or d % 4 == 0
        assert d % 4 != 2

# sol2: square remainders mod 4
for k in range(1000):
    assert (k * k) % 4 == (0 if k % 2 == 0 else 1)
assert 9 == 8 + 1 and 25 == 24 + 1 and 8 % 4 == 0 and 24 % 4 == 0
# differences: multiple of 4, one more, or one less (never two more)
diffs_mod = {(x - y) % 4 for x in (0, 1) for y in (0, 1)}
assert diffs_mod == {0, 1, 3}

# traps
# 50: odd only
assert len(odds) == 50 == CHOICES[0]
assert 8 == 9 - 1
# 73: if b = 0 were not allowed (b >= 1): only 1 and 4 are lost
R1 = reachable(1, 100, bmin=1)
assert len(R1) == 73 == CHOICES[1]
assert sorted(R - R1) == [1, 4]
assert 1 == 1 - 0 and 4 == 4 - 0
# 76: multiples of 4 counted from 0 to 100 -> 26 ; 50 + 26 = 76
m4z = [n for n in range(0, 101) if n % 4 == 0]
assert len(m4z) == 26 and 50 + 26 == 76 == CHOICES[3]
# 100: every number; 2 can't be made: no two squares are 2 apart
assert 100 == CHOICES[4]
assert 2 not in R and all(sq[j] - sq[i] != 2 for i in range(60) for j in range(i, 60))
# 6: factor pairs 1x6, 2x3 each mix odd and even
assert 6 not in R
pairs6 = [(p, 6 // p) for p in range(1, 7) if 6 % p == 0 and p <= 6 // p]
assert pairs6 == [(1, 6), (2, 3)] and all(p % 2 != q % 2 for p, q in pairs6)

# variant: 1 to 50
RV = reachable(1, 50)
oddv = [n for n in range(1, 51) if n % 2]
m4v = [n for n in range(1, 51) if n % 4 == 0]
assert len(oddv) == 25 and oddv[-1] == 49
assert len(m4v) == 12 and m4v[0] == 4 and m4v[-1] == 48
assert 50 % 4 == 2 and 2 % 4 == 2 and 6 % 4 == 2 and 50 not in RV
assert len(RV) == 25 + 12 == 37
# the variant answer is not one of the original choices' "lucky" overlap
assert 37 not in CHOICES

# recap: never two more than a multiple of 4, every other whole number (incl. 0) can be made
R0 = reachable(0, 200)
assert R0 == {n for n in range(0, 201) if n % 4 != 2}

print("all checks pass: answer 75 (choice C), variant 37, trap 73 = b>=1 loses {1,4}, 76 = 50+26")
