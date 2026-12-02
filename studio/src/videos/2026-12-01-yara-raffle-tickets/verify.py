"""verify.py for amc_practice_amc8_mixed_template:c1-445 (answer 75, choice index 1). Brute force."""
from math import gcd, isqrt

def is_sq(n): return isqrt(n) ** 2 == n

# Main question
cop = [n for n in range(1, 301) if gcd(n, 30) == 1]
assert len(cop) == 80
ans = [n for n in cop if not is_sq(n)]
assert len(ans) == 75
choices = [70, 75, 76, 80, 90]
assert choices[1] == len(ans)
assert 30 == 2 * 3 * 5

# sol1-block: the first block
block1 = [n for n in range(1, 31) if n % 2 and n % 3 and n % 5]
assert block1 == [1, 7, 11, 13, 17, 19, 23, 29] and len(block1) == 8
# sol1-repeat: next block starts 31, 37, 41; pattern repeats (n+30 passes iff n passes)
assert [n for n in range(31, 61) if gcd(n, 30) == 1][:3] == [31, 37, 41]
for n in range(1, 271):
    assert (gcd(n, 30) == 1) == (gcd(n + 30, 30) == 1)
assert 300 // 30 == 10 and 10 * 8 == 80
# sol1-squares: k^2 coprime to 30 iff k coprime to 30; roots up to 17
for k in range(1, 18):
    assert (gcd(k * k, 30) == 1) == (gcd(k, 30) == 1)
assert 7 * 7 == 49 and gcd(49, 30) == 1
assert 17 ** 2 == 289 and 18 ** 2 == 324 and 289 <= 300 < 324
roots = [k for k in range(1, 18) if gcd(k, 30) == 1]
assert roots == [1, 7, 11, 13, 17]
sqs = [k * k for k in roots]
assert sqs == [1, 49, 121, 169, 289]
assert sqs == [n for n in cop if is_sq(n)]
assert 80 - 5 == 75

# sol2: keep a fraction
odd = [n for n in range(1, 301) if n % 2]
assert len(odd) == 150 == 300 // 2
not3 = [n for n in odd if n % 3]
assert len(odd) - len(not3) == len(odd) // 3 and len(not3) == 100 == 150 * 2 // 3
not5 = [n for n in not3 if n % 5]
assert len(not3) - len(not5) == len(not3) // 5 and len(not5) == 80 == 100 * 4 // 5

# Traps (as spoken)
assert 80 - 4 == 76 and 1 * 1 == 1                      # 76: forgets 1 is a square (bank note)
assert len(cop) == 80                                    # 80: squares never removed (bank note)
assert 300 // 30 == 10 and 80 - 10 == 70  # 70: "one square out of each of the ten blocks: eighty minus ten"
assert not any(gcd(n, 30) == 1 and is_sq(n) for n in range(61, 91))  # block 61..90 holds none
assert 90 > 80                                           # 90: more than all 80 that pass the factor test

# Variant: 1..210, no common factor with 42, not a square -> 56
assert 42 == 2 * 3 * 7 and 210 == 5 * 42
vc = [n for n in range(1, 211) if gcd(n, 42) == 1]
assert len(vc) == 60
o = [n for n in range(1, 211) if n % 2]; assert len(o) == 105
o3 = [n for n in o if n % 3]; assert len(o3) == 70
o7 = [n for n in o3 if n % 7]; assert len(o7) == 60 == 70 * 6 // 7
assert 14 ** 2 == 196 and 15 ** 2 == 225 and 196 <= 210 < 225
vroots = [k for k in range(1, 15) if gcd(k, 42) == 1]
assert vroots == [1, 5, 11, 13]
assert [k * k for k in vroots] == [n for n in vc if is_sq(n)]
vans = [n for n in vc if not is_sq(n)]
assert len(vans) == 56 == 60 - 4

# No figure drawn to scale: visuals are a 1..30 number grid (6 x 5) and ten equal blocks on a 1..300 strip.
print("all checks pass: answer 75 (index 1), variant 56")
