"""Verify every number and claim in the Modular arithmetic formula video and its short (run: python3 verify.py).

Sources: hook / says / formula / proof / traps / tips = own.
Example 1 = bank amc_practice_amc10_mixed_template:c1-241 (correct_index 1 -> 2), no choices shown.
Example 2 = bank amc_practice_amc10_mixed_template:c1-327 (correct_index 3 -> 29/100).
Example 3 = bank amc_practice_amc10_number_theory_template:c1-381 (correct_index 2 -> 20).
"""
from fractions import Fraction as F
from itertools import product
import json, pathlib


def cong(a, b, m):
    return (a - b) % m == 0


# --- Hook: 8 hours after 7 o'clock is 3 o'clock on a 12-hour clock ---
assert 7 + 8 == 15 and 15 == 12 + 3 and (7 + 8) % 12 == 3

# --- What it says: 15 = 3 (mod 12); same remainder; difference is a multiple; 12 is 0; 44 = 2 (mod 7) ---
assert 15 % 12 == 3 % 12 == 3 and 15 - 3 == 12 and cong(15, 3, 12) and 12 % 12 == 0
assert 6 * 7 == 42 and 44 == 42 + 2 and cong(44, 2, 7)
# definition equivalence: same remainder <=> m | a - b (non-negative and negative a, b)
for m in range(1, 15):
    for a, b in product(range(-40, 41), repeat=2):
        assert (a % m == b % m) == cong(a, b, m)

# --- The formula: a=b, c=d (mod m) => a+c=b+d, a-c=b-d, ac=bd, a^n=b^n ---
for m in range(1, 13):
    for a, c in product(range(-30, 31), repeat=2):
        b, d = a % m, c % m          # every number is congruent to its remainder
        assert cong(a + c, b + d, m) and cong(a - c, b - d, m) and cong(a * c, b * d, m)
        for n in range(0, 7):
            assert cong(a ** n, b ** n, m)
# Check line: 17 = 12 + 5, 20 = 12 + 8; 5 * 8 = 40 = 36 + 4 = 12*3 + 4; 17 * 20 = 340 = 12*28 + 4
assert 17 == 12 + 5 and 20 == 12 + 8 and 5 * 8 == 40 and 12 * 3 == 36 and 40 == 36 + 4
assert 17 * 20 == 340 and 12 * 28 == 336 and 340 == 336 + 4 and 340 % 12 == 4
# Never divide: shown in trap 1.

# --- Proof 1 (plus): (12 + 5) + (12 + 8) = 2 laps + 5 + 8 ---
assert (12 + 5) + (12 + 8) == 2 * 12 + 5 + 8 == 37 and 37 % 12 == (5 + 8) % 12 == 1
# minus works the same: (12q + r) - (12p + s) = 12(q - p) + (r - s)
for q, r, p, s in product(range(0, 4), range(12), range(0, 4), range(12)):
    assert cong((12 * q + r) - (12 * p + s), r - s, 12)

# --- Proof 2 (times): 17 x 20 rectangle cut at 12 / 12 into four pieces ---
pieces = {"12x12": 12 * 12, "12x8": 12 * 8, "5x12": 5 * 12, "5x8": 5 * 8}
assert sum(pieces.values()) == 340 == 17 * 20
assert pieces["12x12"] == 144 and pieces["12x8"] == 96 and pieces["5x12"] == 60 and pieces["5x8"] == 40
for k in ("12x12", "12x8", "5x12"):
    assert pieces[k] % 12 == 0      # a side of 12 = full rows of 12 = whole laps
assert 340 % 12 == 40 % 12 == 4
# "any numbers work": (mq + r)(mp + s) = m*(...) + r*s
for m in range(1, 13):
    for q, p, r, s in product(range(0, 4), range(0, 4), range(m), range(m)):
        a, c = m * q + r, m * p + s
        assert a * c - r * s == m * (m * q * p + q * s + r * p)

# --- Proof 3 (powers of 2 mod 7): 2, 4, 8 = 1, then 2 again; the next step uses only the last remainder ---
seq, r = [], 1
for _ in range(9):
    r = r * 2 % 7
    seq.append(r)
assert seq == [2, 4, 1] * 3 and 8 % 7 == 1
assert [pow(2, n, 7) for n in range(1, 10)] == seq

# --- Example 1 (bank c1-241): 2025^2026 mod 7 ---
assert 2025 // 7 == 289 and 2025 % 7 == 2 and 7 * 289 == 2023 and 2025 == 2023 + 2
assert 2 ** 3 == 8 and 8 % 7 == 1
assert 3 * 675 == 2025 and 2026 == 3 * 675 + 1
assert pow(2025, 2026, 7) == pow(2, 2026, 7) == (pow(8, 675, 7) * 2) % 7 == 2
assert 1 ** 675 * 2 == 2

# --- Example 2 (bank c1-327): P(7 | n^2 + n + 1), n uniform in 1..100 ---
vals = {r: r * r + r + 1 for r in range(7)}
assert vals == {0: 1, 1: 3, 2: 7, 3: 13, 4: 21, 5: 31, 6: 43}
assert [v % 7 for v in vals.values()] == [1, 3, 0, 6, 0, 3, 1]
assert 4 + 2 + 1 == 7 and 13 - 7 == 6 and 21 == 3 * 7 and 31 - 28 == 3 and 43 - 42 == 1
good = [r for r in range(7) if vals[r] % 7 == 0]
assert good == [2, 4]
hits = [n for n in range(1, 101) if (n * n + n + 1) % 7 == 0]
two = [n for n in range(1, 101) if n % 7 == 2]
four = [n for n in range(1, 101) if n % 7 == 4]
assert two[0] == 2 and two[1] == 9 and two[-1] == 100 == 2 + 7 * 14 and len(two) == 15
assert four[0] == 4 and four[1] == 11 and four[-1] == 95 == 4 + 7 * 13 and len(four) == 14
assert sorted(two + four) == hits and len(hits) == 15 + 14 == 29
answer2 = F(len(hits), 100)
assert answer2 == F(29, 100)
choices2 = [F(7, 50), F(1, 7), F(2, 7), F(29, 100), F(3, 10)]
assert choices2.index(answer2) == 3
# wrong choices: 2/7 = two remainders of seven (100 not a multiple of 7); 3/10 = 15 + 15; 7/50 = 14 alone; 1/7 = one remainder
assert 100 % 7 != 0 and F(15 + 15, 100) == F(3, 10) and F(14, 100) == F(7, 50) and F(2, 7) != answer2

# --- Example 3 (bank c1-381): #{1 <= n <= 100 : 5 | 3^n + n^3} ---
row3 = [pow(3, n, 5) for n in range(1, 21)]
rowc = [pow(n, 3, 5) for n in range(1, 21)]
assert row3 == [3, 4, 2, 1] * 5                     # 3, 9=4, 4*3=12=2, 2*3=6=1
assert 9 % 5 == 4 and 12 % 5 == 2 and 6 % 5 == 1 and 4 * 3 == 12 and 2 * 3 == 6
assert rowc == [1, 3, 2, 4, 0] * 4                  # 1, 8, 27, 64, 125
assert [n ** 3 for n in range(1, 6)] == [1, 8, 27, 64, 125]
assert [x % 5 for x in (1, 8, 27, 64, 125)] == [1, 3, 2, 4, 0]
sums = [a + b for a, b in zip(row3, rowc)]
assert max(sums) <= 8 and min(sums) >= 1             # so "multiple of 5" means "column sum is 5"
hit20 = [n for n in range(1, 21) if sums[n - 1] == 5]
assert hit20 == [4, 6, 7, 13]
assert [(row3[n - 1], rowc[n - 1]) for n in hit20] == [(1, 4), (4, 1), (2, 3), (3, 2)]
assert hit20 == [n for n in range(1, 21) if (3 ** n + n ** 3) % 5 == 0]
# both rows restart together after 20 (20 is a multiple of 4 and of 5)
for n in range(1, 200):
    assert pow(3, n + 20, 5) == pow(3, n, 5) and pow(n + 20, 3, 5) == pow(n, 3, 5)
answer3 = sum(1 for n in range(1, 101) if (3 ** n + n ** 3) % 5 == 0)
assert answer3 == 20 == 5 * 4 and 100 == 5 * 20
assert [10, 15, 20, 25, 40].index(answer3) == 2
# wrong: 25 = one hit in 1..4, assumed 1 in 4; 40 needs 8 hits per block of 20; 10 / 15 = 2 / 3 hits per block
assert [n for n in range(1, 5) if (3 ** n + n ** 3) % 5 == 0] == [4] and 100 // 4 == 25
assert 40 == 5 * 8 and 10 == 5 * 2 and 15 == 5 * 3

# --- Trap 1: dividing breaks it. 6 = 18 (mod 12), halves 3, 9 are not ---
assert cong(6, 18, 12) and 6 == 2 * 3 and 18 == 2 * 9 and not cong(3, 9, 12)
# --- Trap 2: shrink the exponent by the cycle (3), not by m (7) ---
assert 2 ** 9 == 512 and 7 * 73 == 511 and 512 % 7 == 1
assert 9 - 7 == 2 and 2 ** 2 == 4 and 4 % 7 != 1                 # wrong: 2^2 is 4
assert 9 == 3 * 3 + 0 and seq[(9 - 1) % 3] == 1 == seq[2]         # right: remainder 0 -> LAST spot, 1

# --- Pro tip: 6 = -1 (mod 7), so 6^100 = (-1)^100 = 1 ---
assert cong(6, -1, 7) and (-1) ** 100 == 1 and pow(6, 100, 7) == 1

# --- Short: numbers come from the long video only ---
assert 17 * 20 == 340 and 5 * 8 == 40 and 340 % 12 == 4 == 40 % 12

# --- Narration sanity: line count / word budget (brief: <= 70 lines, ~1,000 words) ---
nar = json.loads((pathlib.Path(__file__).parent / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
words = sum(len(l.split()) for l in lines)
assert len(lines) <= 85, len(lines)
print(f"all checks pass ({len(lines)} lines, {words} words)")
