"""AMC 8 Core Strategies #1: Casework. Brute-force checks for every number said in the video.
Sources: demo = amc_practice_amc8_counting_template:c1-105; ex1 = amc_practice_amc8_mock_test_template:c2-259;
ex2 = amc_practice_amc8_counting_template:c1-119; ex3 (hook) = amc_practice_amc8_arithmetic_template:c1-592;
trap 2 = amc_practice_amc8_counting_template:c1-001 (lockers 1-60 with a 5); challenge = mock_test c2-918 (30 cents)."""
from itertools import combinations
from math import comb

# demo: two-digit numbers, digit sum >= 10, by tens digit
by_t = {t: sum(1 for u in range(10) if t + u >= 10) for t in range(1, 10)}
assert by_t == {t: t for t in range(1, 10)}
assert sum(by_t.values()) == 45
low = sum(1 for n in range(10, 100) if sum(map(int, str(n))) <= 9)
assert low == 45 and low + 45 == 90  # pro tip check

# ex1: isosceles with a 50 degree angle; sum of possible largest angles
tris = set()
for a in range(1, 179):
    for b in range(a, 179):
        c = 180 - a - b
        if c >= b and (a == b or b == c) and 50 in (a, b, c):
            tris.add((a, b, c))
assert tris == {(50, 50, 80), (50, 65, 65)}
assert sum(max(t) for t in tris) == 145
assert 65 + 50 == 115 and 80 + 50 == 130  # wrong choices C, D: add the 50 instead of the largest

# ex2: four-digit numbers with two different digits, each exactly twice
def two_pairs(n):
    s = str(n)
    return sorted(s.count(d) for d in set(s)) == [2, 2]
ex2 = sum(two_pairs(n) for n in range(1000, 10000))
assert ex2 == 243
assert comb(9, 2) == 36 and comb(4, 2) == 6 and 36 * 6 == 216 and 9 * 3 == 27 and 216 + 27 == 243
nozero = sum(two_pairs(n) and '0' not in str(n) for n in range(1000, 10000))
withzero = ex2 - nozero
assert (nozero, withzero) == (216, 27)
assert 216 + 9 * 6 == 270 == comb(10, 2) * 6  # choice C lets 0 lead; also the most even with a leading zero, so 324, 378 too many

# ex3: clock 00:00-23:59, digits strictly increasing
times = [f"{h:02d}{m:02d}" for h in range(24) for m in range(60)]
inc = [t for t in times if all(t[i] < t[i + 1] for i in range(3))]
assert len(times) == 1440 and len(inc) == 87
case = {d: sum(t[0] == d for t in inc) for d in "012"}
assert case == {"0": 50, "1": 28, "2": 9}
sub0 = {m1: sum(t[0] == "0" and t[2] == str(m1) for t in inc) for m1 in range(10)}
assert {k: v for k, v in sub0.items() if v} == {2: 7, 3: 12, 4: 15, 5: 16}
hours1 = {t[:2]: sum(x[:2] == t[:2] for x in inc) for t in inc if t[0] == "1"}
assert hours1 == {"12": 15, "13": 9, "14": 4}
assert sorted(t[2:] for t in inc if t[0] == "2") == ["45", "46", "47", "48", "49", "56", "57", "58", "59"]
assert "1234" in inc
assert comb(10, 4) == 210  # choice E: every set of 4 digits
assert 50 + 28 == 78 and 87 - 84 == 3  # choices B (forgets case 2), C (three short)

# trap 2: numbers 1..60 with a digit 5
units = [n for n in range(1, 61) if n % 10 == 5]
tens = [n for n in range(1, 61) if n // 10 == 5]
assert len(units) == 6 and len(tens) == 10 and set(units) & set(tens) == {55}
assert sum('5' in str(n) for n in range(1, 61)) == 15

# challenge (next video answers it): 30 cents with pennies, nickels, dimes
ways = {d: sum(1 for n in range(7) if 10 * d + 5 * n <= 30) for d in range(4)}
assert ways == {0: 7, 1: 5, 2: 3, 3: 1} and sum(ways.values()) == 16
print("all casework checks pass")
