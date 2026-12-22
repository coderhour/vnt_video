"""Verification for amc_practice_amc10_mock_test_template:c4-111 (f(1)=1, f(2n)=3f(n), f(2n+1)=3f(n)+1; how many n with f(n) <= 1000?)."""
from functools import lru_cache
from itertools import product


@lru_cache(None)
def f(n):
    if n == 1:
        return 1
    return 3 * f(n // 2) + (n % 2)


def base3(x):
    s = ""
    while x:
        s = str(x % 3) + s
        x //= 3
    return s


# --- the pattern: f(n) = the binary digits of n, read in base 3 ---
for n in range(1, 5000):
    assert f(n) == int(bin(n)[2:], 3)
    assert base3(f(n)) == bin(n)[2:]
table = {n: (bin(n)[2:], f(n), base3(f(n))) for n in range(1, 9)}
assert [table[n][1] for n in range(1, 9)] == [1, 3, 4, 9, 10, 12, 13, 27]

# --- f is increasing (order kept) ---
assert all(f(n) < f(n + 1) for n in range(1, 5000))

# --- brute force answer ---
# f(n) >= n, and f increasing, so search up to 1000 is enough
count = sum(1 for n in range(1, 1001) if f(n) <= 1000)
assert count == 105
assert max(n for n in range(1, 1001) if f(n) <= 1000) == 105

# --- Solution 2: 1000 in base 3 has only 0s and 1s ---
assert base3(1000) == "1101001"
assert 729 + 243 + 27 + 1 == 1000
assert int("1101001", 2) == 64 + 32 + 8 + 1 == 105
assert f(105) == 1000 and f(106) == 1002
assert base3(1002) == "1101010"

# --- Solution 1: count 0/1 base-3 numbers <= 1000 by length / prefix ---
vals = sorted(int("".join(b), 3) for L in range(1, 8) for b in product("01", repeat=L) if b[0] == "1")
assert len([v for v in vals if v <= 1000]) == 105
six = [v for v in vals if v < 729]
assert len(six) == 63 == 2**6 - 1 and max(six) == 364  # 111111_3 = 364
seven = [v for v in vals if 729 <= v <= 1000]
assert len(seven) == 42
# 10xxxxx: 32, all <= 1011111_3 = 850
p10 = [v for v in vals if base3(v).startswith("10") and len(base3(v)) == 7]
assert len(p10) == 32 and max(p10) == int("1011111", 3) == 850
# 111xxxx too big: smallest 1110000_3 = 1053
assert int("1110000", 3) == 1053
# 1100xxx: 8, all <= 1100111_3 = 985
p1100 = [v for v in vals if base3(v).startswith("1100") and len(base3(v)) == 7]
assert len(p1100) == 8 and max(p1100) == int("1100111", 3) == 985 and int("1100000", 3) == 972
# 1101xxx: only 1101000 (999) and 1101001 (1000)
p1101 = [v for v in vals if base3(v).startswith("1101") and len(base3(v)) == 7 and v <= 1000]
assert sorted(p1101) == [999, 1000] and int("1101000", 3) == 999 and int("1101010", 3) == 1002
assert 63 + 32 + 8 + 2 == 105

# --- order argument numbers: 3^6 = 729 beats 111111_3 = 364 ---
assert 3**6 == 729 and int("111111", 3) == 364 and int("111111", 2) == 63 and 2**6 == 64

# --- small examples shown on screen ---
assert f(2) == 3 and f(3) == 4 and f(6) == 12
assert f(13) == 37 and int("1101", 3) == 37

# --- traps ---
assert 2**6 - 1 == 63                     # A: six digits only
assert sum(1 for n in range(1, 1001) if f(n) < 1000) == 104   # B: strict
assert 2**7 - 1 == 127 and 2**7 == 128    # D, E
assert len([v for v in vals]) == 127      # all 7-or-fewer-digit 0/1 numbers
assert max(vals) == int("1111111", 3) == 1093 > 1000

# --- variant: same f, f(n) <= 100 ---
vcount = sum(1 for n in range(1, 101) if f(n) <= 100)
assert vcount == 23
assert base3(100) == "10201" and 81 + 2 * 9 + 1 == 100
assert int("10111", 3) == 81 + 9 + 3 + 1 == 94 and f(23) == 94
assert int("10111", 2) == 16 + 4 + 2 + 1 == 23
assert f(24) == int("11000", 3) == 108 > 100
assert int("10200", 3) == 99 and int("11000", 3) == 108
# 0/1 numbers <= 100: 4 digits or fewer: 15 ; 5-digit 10xxx: 8 ; 11xxx too big (>=108)
assert 2**4 - 1 + 8 == 23

print("all checks pass: answer 105 (C); variant answer 23")
