"""Verify every number in the Number Bases core-formula video and its short (run: python3 verify.py)."""


def to_base(n, b):
    """Digits of n in base b, most significant first (repeated division, remainders read bottom-up)."""
    ds = []
    while n:
        n, r = divmod(n, b)
        ds.append(r)
    return ds[::-1] or [0]


def value(ds, b):
    """The formula: (d_k ... d_0)_b = sum d_i b^i."""
    assert all(0 <= d < b for d in ds), "every digit must be 0 .. b-1"
    return sum(d * b ** i for i, d in enumerate(reversed(ds)))


# --- Formula sanity: to_base and value are inverse for every base and many n ---
for b in range(2, 17):
    for n in range(0, 3000):
        assert value(to_base(n, b), b) == n
# digit count: n has k digits in base b exactly when b^(k-1) <= n < b^k (1 followed by k-1 zeros is b^(k-1))
for b in range(2, 12):
    for n in range(1, 3000):
        k = len(to_base(n, b))
        assert b ** (k - 1) <= n < b ** k
        assert value([1] + [0] * (k - 1), b) == b ** (k - 1)
        assert value([b - 1] * k, b) == b ** k - 1

# --- Hook (own): 10 + 10 = 100 is true in base 2 ---
assert value([1, 0], 2) == 2 and 2 + 2 == 4 and to_base(4, 2) == [1, 0, 0]
assert value([1, 0], 10) + value([1, 0], 10) == 20 != 100   # in base ten it's false

# --- What it says (own): 345 = 3 hundreds + 4 tens + 5 ones; 1011_2 = 8 + 0 + 2 + 1 = 11 ---
assert 3 * 100 + 4 * 10 + 5 == 345
assert [2 ** i for i in range(4)] == [1, 2, 4, 8]
assert value([1, 0, 1, 1], 2) == 8 + 0 + 2 + 1 == 11

# --- Proof (own): base-3 odometer counts 0..9 ---
odo = [to_base(n, 3) for n in range(10)]
assert odo == [[0], [1], [2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2], [1, 0, 0]]
assert value([1, 0], 3) == 3 and value([1, 0, 0], 3) == 9 == 3 * 3
# first three-digit base-3 number is 9 (= 3 squared), last two-digit is 22_3 = 8
assert min(n for n in range(1, 100) if len(to_base(n, 3)) == 3) == 9 and value([2, 2], 3) == 8
# bundling 11 dots in threes: 3 bundles + 2 left; 3 bundles -> 1 big bundle (9) + 0 bundles; so 102_3
assert divmod(11, 3) == (3, 2) and divmod(3, 3) == (1, 0) and divmod(1, 3) == (0, 1)
assert to_base(11, 3) == [1, 0, 2] and 9 + 0 + 2 == 11

# --- Example 1 (bank amc_practice_amc10_number_theory_template:c1-759, d1, answer 17; choices hidden) ---
assert divmod(2026, 8) == (253, 2) and 8 * 253 == 2024
assert divmod(253, 8) == (31, 5) and 8 * 31 == 248
assert divmod(31, 8) == (3, 7) and 8 * 3 == 24
assert to_base(2026, 8) == [3, 7, 5, 2]
assert [8 ** i for i in range(4)] == [1, 8, 64, 512]
assert 3 * 512 == 1536 and 7 * 64 == 448 and 5 * 8 == 40
assert 1536 + 448 + 40 + 2 == 2026
assert 3 + 7 + 5 + 2 == 17

# --- Example 2 (bank amc_practice_amc10_mixed_template:c1-198, d3, answer 53) ---
# Own choices 46, 50, 53, 56, 63 (bank had 47; replaced by 46 so every wrong choice has a real slip).
same = [n for n in range(1, 100) if len(to_base(n, 4)) == len(to_base(n, 5))]
assert len(same) == 53
assert value([1, 0], 4) == 4 and value([1, 0, 0], 4) == 16 and value([1, 0, 0, 0], 4) == 64
assert value([1, 0], 5) == 5 and value([1, 0, 0], 5) == 25 and value([1, 0, 0, 0], 5) == 125 and 125 > 99
bands = [(1, 3), (5, 15), (25, 63)]
for lo, hi in bands:
    for n in range(lo, hi + 1):
        assert n in same
assert sorted(same) == [n for lo, hi in bands for n in range(lo, hi + 1)]
assert 3 - 1 + 1 == 3 and 15 - 5 + 1 == 11 and 63 - 25 + 1 == 39 and 3 + 11 + 39 == 53
# wrong choices
assert 11 + 39 == 50                                     # forgot the one-digit numbers
assert 99 - 53 == 46                                     # counted the numbers that DON'T match
assert len(to_base(16, 4)) == 3 and len(to_base(4, 4)) == 2 and len(to_base(64, 4)) == 4
assert (4 - 1 + 1) + (16 - 5 + 1) + (64 - 25 + 1) == 4 + 12 + 40 == 56   # thought 4, 16, 64 stay in the lower band
assert 63 == len(range(1, 64))                           # counted every number up to 63, matching or not
choices2 = [46, 50, 53, 56, 63]
assert choices2.count(53) == 1

# --- Example 3 (bank amc_practice_amc10_number_theory_template:c4-025, d3, answer 169; digits renamed x, y, z
#     because b is the base; shown without choices) ---
hits = []
for x in range(1, 6):          # leading base-6 digit
    for y in range(0, 6):
        for z in range(1, 6):  # leads in base 11, and is a base-6 digit
            if value([x, y, z], 6) == value([z, y, x], 11):
                hits.append((x, y, z))
assert hits == [(4, 4, 1)]
# algebra rows: 36x + 6y + z = 121z + 11y + x  ->  35x = 120z + 5y  ->  7x = 24z + y
for x in range(0, 6):
    for y in range(0, 6):
        for z in range(0, 6):
            eq = 36 * x + 6 * y + z == 121 * z + 11 * y + x
            assert eq == (35 * x == 120 * z + 5 * y) == (7 * x == 24 * z + y)
assert 7 * 5 == 35 and 24 * 2 == 48 and 48 > 35          # z = 2 is too big
assert [24 + y for y in range(6)] == [24, 25, 26, 27, 28, 29]
assert [m for m in range(24, 30) if m % 7 == 0] == [28] and 28 // 7 == 4 and 28 - 24 == 4
assert 36 * 4 == 144 and 6 * 4 == 24 and 144 + 24 + 1 == 169
assert 121 * 1 == 121 and 11 * 4 == 44 and 121 + 44 + 4 == 169
assert to_base(169, 6) == [4, 4, 1] and to_base(169, 11) == [1, 4, 4] and 169 == 13 * 13

# --- Traps (own) ---
# 1: a digit as big as the base: "25" is not a base-5 numeral
try:
    value([2, 5], 5)
    raise SystemExit("25_5 should be invalid")
except AssertionError:
    pass
assert to_base(5, 5) == [1, 0]                           # five is written one zero in base five
# 2: powers starting at b instead of 1: 1011_2 read with places 16, 8, 4, 2 gives 22
assert 1 * 16 + 0 * 8 + 1 * 4 + 1 * 2 == 22 and 2 ** 0 == 1
# 3: dropping the zero: 11 = 102_3; writing 12_3 gives 5
assert value([1, 2], 3) == 5 and to_base(11, 3) == [1, 0, 2]

# --- Short: base-2 odometer 0, 1, 10, 11, 100 (clicks 0..4): 10_2 = 2 clicks, 100_2 = 4 clicks, so 10 + 10 = 100;
#     each wheel counts double the one before (1, 2, 4, 8); then Example 1 (2026 -> 3752_8, digit sum 17) ---
assert [to_base(n, 2) for n in range(5)] == [[0], [1], [1, 0], [1, 1], [1, 0, 0]]
assert [value([1] + [0] * k, 2) for k in range(4)] == [1, 2, 4, 8]
print("all checks pass")
