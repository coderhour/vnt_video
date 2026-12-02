"""Checks for 2026-12-01-flip-subtract-99 (amc_practice_amc10_number_theory_template:c4-139).
Run: python3 verify.py  (asserts everything the narration says)."""
from collections import Counter

rev = lambda n: int(str(n)[::-1])
ok = lambda n: (n - rev(n)) % 99 == 0

# --- the bank example: reversing 1200 gives 21
assert rev(1200) == 21

# --- brute force answer
N = 2025
good = [n for n in range(1, N + 1) if ok(n)]
by_len = Counter(len(str(n)) for n in good)
assert len(good) == 1012
assert by_len == {1: 9, 2: 9, 3: 900, 4: 94}
choices = [918, 1012, 1013, 1104, 2025]
assert choices.index(len(good)) == 1  # correct_index 1 (B)

# --- Solution 1: place value, length by length
for a in range(1, 10):
    assert a - rev(a) == 0                      # 1-digit: difference 0 = 99 x 0
for n in range(10, 100):
    a, b = divmod(n, 10)
    assert n - rev(n) == 9 * (a - b)            # works with b = 0 too (10 -> 1)
    assert ok(n) == (a == b)                    # 11 | a-b with |a-b| <= 9  ->  a = b
assert [n for n in range(10, 100) if ok(n)] == [11 * k for k in range(1, 10)]
for n in range(100, 1000):
    a, b, c = n // 100, n // 10 % 10, n % 10
    assert n - rev(n) == 99 * (a - c)           # always a multiple of 99
for n in range(1000, 10000):
    a, b, c, d = map(int, str(n))
    diff = n - rev(n)
    assert diff == 999 * (a - d) + 90 * (b - c)
    assert diff == 990 * (a - d) + 99 * (b - c) + 9 * ((a - d) - (b - c))
    assert (a - d) - (b - c) == (a + c) - (b + d)
    assert ok(n) == (((a + c) - (b + d)) % 11 == 0) == (n % 11 == 0)
# count of multiples of 11 from 1000 to 2025
assert 11 * 91 == 1001 and 11 * 184 == 2024 and 11 * 185 > 2025 and 11 * 90 < 1000
assert 184 - 91 + 1 == 94 == sum(1 for n in range(1000, 2026) if n % 11 == 0)
assert 9 + 9 + 900 + 94 == 1012

# --- on-screen examples
assert 352 - rev(352) == 99 and 99 == 99 * (3 - 2)
assert 44 - rev(44) == 0
assert 73 - 37 == 36 and 36 % 99 != 0
assert 1210 == 11 * 110 and 1210 - rev(1210) == 1089 == 99 * 11
assert 1200 - rev(1200) == 1179 and 1179 % 99 != 0 and 1200 % 11 != 0
assert 1234 - 4321 == -3087 and -3087 % 99 != 0     # hook example: four digits can fail

# --- Solution 2: 99 = 9 x 11; digit sums and alternating sums
ds = lambda n: sum(map(int, str(n)))
def alt(n):  # alternating sum from the right: + - + - ...
    return sum(int(ch) * (-1) ** i for i, ch in enumerate(reversed(str(n))))
assert 9 * 11 == 99
for n in range(1, 100000):
    assert ds(n) == ds(rev(n))                  # reversal keeps the digit sum
    assert (n - rev(n)) % 9 == 0                # so 9 always divides the difference
    assert n % 11 == alt(n) % 11                # 11 test
    k = len(str(n))
    # reversal: treat trailing zeros as leading zeros (value unchanged), same length k
    padded = str(n)[::-1]
    alt_rev = sum(int(ch) * (-1) ** i for i, ch in enumerate(reversed(padded)))
    assert alt_rev % 11 == alt(rev(n)) % 11
    if k % 2:   # odd length: same signs
        assert alt_rev == alt(n)
        assert ok(n)
    else:       # even length: every sign flips
        assert alt_rev == -alt(n)
        assert (n - rev(n)) % 11 == (2 * alt(n)) % 11
        assert ok(n) == (n % 11 == 0)
assert alt(1210) == 0 - 1 + 2 - 1 == 0
assert alt(rev(1210)) == alt(121) == 1 - 2 + 1 == 0
assert alt(1234) == 4 - 3 + 2 - 1 == 2 and alt(4321) == 1 - 2 + 3 - 4 == -2
# five-digit check (when you'd pick Solution 2): always works
assert all(ok(n) for n in range(10000, 100000))

# --- traps
assert 9 + 900 + 9 == 918                      # A: forget the four-digit numbers
assert 9 + 9 + 900 + 95 == 1013                # C: one extra four-digit number (off by one)
assert 2025 / 11 > 184 and 185 - 91 + 1 == 95  # e.g. rounding 2025/11 up to 185
assert 1104 - (9 + 9 + 900) == 186 and 186 > 94  # D: needs 186 four-digit winners, only 94 exist
assert 1104 - (9 + 900) == 195 and 9 + 94 == 103  # 195 even-length winners needed vs 103
assert not all(ok(n) for n in range(1, 2026))  # E: not every number works (e.g. 73, 1200)
assert sum(1 for n in range(1000, 2026)) == 1026

# --- variant: 1 <= n <= 1500
V = 1500
vgood = [n for n in range(1, V + 1) if ok(n)]
assert len(vgood) == 964
assert 1500 // 11 == 136 and 11 * 136 == 1496 and 136 - 91 + 1 == 46
assert 9 + 9 + 900 + 46 == 964
print("all checks pass: answer 1012 (B), variant 964")
