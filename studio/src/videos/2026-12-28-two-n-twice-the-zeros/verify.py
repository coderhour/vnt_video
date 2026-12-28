"""Verify mock_test c1-540: count n in 1..100 with zeros((2n)!) == 2*zeros(n!). Answer 26 (choice B, index 1).
Also every number the script says, every wrong choice's story, the brief's grid and the variant (triple, n to 200 -> 15)."""
import json
from math import factorial
from pathlib import Path

choices = [24, 26, 30, 36, 60]
correct_index = 1
HERE = Path(__file__).resolve().parent
text = " ".join(l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"])
assert "twenty-six! Choice B." in text and text.count("Choice ") == 1


def zeros(m):
    s = str(factorial(m))
    return len(s) - len(s.rstrip("0"))


def fives(m):
    return sum(m // 5 ** k for k in range(1, 8))


Z = [zeros(m) for m in range(601)]
assert Z == [fives(m) for m in range(601)]
N = range(1, 101)
good = [n for n in N if Z[2 * n] == 2 * Z[n]]
assert len(good) == 26 == choices[correct_index]

# Hook, asked
assert (Z[10], Z[20], Z[8], Z[16]) == (2, 4, 1, 3)
assert factorial(10) == 3628800 and factorial(20) == 2432902008176640000
assert factorial(8) == 40320 and factorial(16) == 20922789888000

# Solution 1
v2 = lambda m: sum(m // 2 ** k for k in range(1, 12))
assert (v2(20), Z[20]) == (18, 4) and all(v2(m) >= Z[m] for m in range(601))
assert 2 * 100 == 200 >= 125 > 100 and 200 < 625
assert divmod(8, 5) == (1, 3) and divmod(16, 5) == (3, 1)
assert divmod(7, 5) == (1, 2) and divmod(14, 5) == (2, 4)
for d in (5, 25, 125):
    for n in range(1000):
        assert (2 * n) // d >= 2 * (n // d)
        assert ((2 * n) // d == 2 * (n // d)) == (n % d < d / 2)
        assert (3 * n) // d >= 3 * (n // d)
        assert ((3 * n) // d == 3 * (n // d)) == (n % d < d / 3)
assert 2 * 12 < 25 <= 2 * 13 and max(n for n in N if 2 * n < 125) == 62
r1 = [n for n in N if n % 5 <= 2]
r12 = [n for n in r1 if n % 25 <= 12]
assert [n for n in r12 if n <= 62] == good
assert Z[2] == Z[4] == 0
rows = [[n for n in good if n // 25 == r] for r in range(4)]
assert [len(r) for r in rows] == [8, 9, 9, 0] and 100 not in good
assert rows[2] == [50, 51, 52, 55, 56, 57, 60, 61, 62]


# Solution 2
def b5(n):
    return (n // 125, n // 25 % 5, n // 5 % 5, n % 5)


assert b5(37) == (0, 1, 2, 2) and b5(62) == (0, 2, 2, 2) and 3 * 5 > 12
assert [n for n in N if max(b5(n)) <= 2] == good and 3 ** 3 - 1 == 26

# Wrong choices
assert len([n for n in good if n > 2]) == 24                       # A: skipped 1 and 2
assert len([n for n in N if n % 10 <= 2]) == 30 and 7 in good      # C: last digit in base ten
assert len(r12) == 36                                              # D: rules one and two only
assert 80 in r12 and 80 not in good and 160 // 125 == 1 and Z[160] == 2 * Z[80] + 1
assert len(r1) == 60 and 15 in r1 and 15 not in r12 and 15 not in good   # E: rule one only
assert {len([n for n in good if n > 2]), 30, len(r12), len(r1)} == set(choices) - {26}

# Variant: tripling, n from 1 to 200 (the older video used 1 to 100, answer 7)
var = [n for n in range(1, 201) if Z[3 * n] == 3 * Z[n]]
assert var == [1, 5, 6, 25, 26, 30, 31, 125, 126, 130, 131, 150, 151, 155, 156] and len(var) == 15
assert var == [n for n in range(1, 201) if n % 5 <= 1 and n % 25 <= 8 and n % 125 <= 41]
assert var == [n for n in range(1, 201) if max(b5(n)) <= 1] and 2 ** 4 == 16
assert 3 * 9 > 25 > 3 * 8 and 3 * 42 > 125 > 3 * 41 and 3 * 200 == 600 < 625
assert b5(200) == (1, 3, 0, 0) and b5(156) == (1, 1, 1, 1)

# Brief: 25-column grid, cell 62, block gap 18, x0 150
assert 25 * 62 + 4 * 18 == 1622 and 150 + 1622 == 1772
print("all checks passed: answer", len(good), "variant", len(var))
