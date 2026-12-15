"""Checks for 2026-12-15-digit-sum-13-bases (amc_practice_amc10_mock_test_template:c4-143).

Q: For how many bases b >= 2 is the sum of the digits of 2026, written in base b, equal to 13?
Choices 3, 4, 5, 6, 8; correct_index 2 -> 5.
"""

N, S = 2026, 13


def digits(n, b):
    d = []
    while n:
        d.append(n % b)
        n //= b
    return d[::-1]


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


# --- brute force over every base (b > N gives the single digit N) ---
good = [b for b in range(2, N + 2) if sum(digits(N, b)) == S]
assert good == [4, 12, 184, 672, 2014], good
for b in range(N + 1, N + 100):
    assert digits(N, b) == [N]
choices = [3, 4, 5, 6, 8]
assert choices.index(len(good)) == 2  # bank correct_index

# --- the hook: base 4 ---
assert digits(2026, 4) == [1, 3, 3, 2, 2, 2] and sum(digits(2026, 4)) == 13
assert 1 * 1024 + 3 * 256 + 3 * 64 + 2 * 16 + 2 * 4 + 2 == 2026

# --- digit counts: 2 digits exactly for 46 <= b <= 2026; base 45 has 3 digits ---
assert 45 ** 2 == 2025 and 46 ** 2 == 2116
assert all(len(digits(N, b)) == 2 for b in range(46, N + 1))
assert all(len(digits(N, b)) >= 3 for b in range(2, 46))
assert digits(N, 45) == [1, 0, 1]

# --- Solution 1: two digits a, c: 2026 = a*b + c, a + c = 13 -> a*(b-1) = 2013 ---
assert N - S == 2013 == 3 * 11 * 61
D = divisors(2013)
assert D == [1, 3, 11, 33, 61, 183, 671, 2013]
two = []
for a in D:
    if a <= 13:  # a + c = 13 with c >= 0
        b = 2013 // a + 1
        c = 13 - a
        assert a * b + c == N and c < b and 1 <= a < b
        two.append((a, b, c))
assert two == [(1, 2014, 12), (3, 672, 10), (11, 184, 2)]
assert [a for a in D if a > 13] == [33, 61, 183, 671, 2013]  # a too big: c would be negative
for a, b, c in two:
    assert digits(N, b) == [a, c]

# --- bundle picture: every place value is a multiple of (b-1) plus 1 ---
for b in range(2, 60):
    for k in range(0, 6):
        assert (b ** k - 1) % (b - 1) == 0
assert 12 ** 2 - 1 == 11 * 13 and 12 ** 3 - 1 == 11 * 157
for b in range(2, 3000):
    assert (N - sum(digits(N, b))) % (b - 1) == 0  # the rule, every base

# --- small bases (<= 45): b - 1 in {1, 3, 11, 33} ---
small = [d + 1 for d in D if d + 1 <= 45]
assert small == [2, 4, 12, 34]
assert digits(N, 2) == [1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0] and sum(digits(N, 2)) == 8
assert digits(N, 12) == [1, 2, 0, 10] and 1728 + 2 * 144 + 0 * 12 + 10 == N
assert digits(N, 34) == [1, 25, 20] and 1156 + 25 * 34 + 20 == N and 1 + 25 + 20 == 46
assert 34 ** 2 == 1156

# --- Solution 2: casting out nines in base 10, then b-1 in base b ---
assert 2 + 0 + 2 + 6 == 10 and 2026 % 9 == 1 and 10 % 9 == 1
assert 2026 - 10 == 2016 == 9 * 224
cands = [d + 1 for d in D]
assert cands == [2, 4, 12, 34, 62, 184, 672, 2014]
sums = {b: sum(digits(N, b)) for b in cands}
assert sums == {2: 8, 4: 13, 12: 13, 34: 46, 62: 74, 184: 13, 672: 13, 2014: 13}, sums
assert digits(N, 62) == [32, 42] and 32 * 62 + 42 == N
assert digits(N, 184) == [11, 2] and digits(N, 672) == [3, 10] and digits(N, 2014) == [1, 12]
# the rule passes but sum is not 13: 8, 46, 74 all leave the same remainder as 2026 mod b-1
for b in (2, 34, 62):
    assert (N - sums[b]) % (b - 1) == 0 and sums[b] != 13
# rule is needed: every good base is a candidate
assert set(good) <= set(cands)

# --- traps ---
assert len(good) - 1 == 4                       # 4: miss base 2014
assert len([b for b in good if b >= 46]) == 3   # 3: only two-digit bases
assert len(cands) == 8                          # 8: every candidate, no check
assert len(cands) - len(good) == 3              # three candidates fail: 2, 34, 62
# 6 = letting one failing base slip in
assert len(good) + 1 == 6

# --- variant: digit sum of 100 equal to 9 ---
VN, VS = 100, 9
assert VN - VS == 91 == 7 * 13
vc = [d + 1 for d in divisors(91)]
assert vc == [2, 8, 14, 92]
vg = [b for b in range(2, VN + 2) if sum(digits(VN, b)) == VS]
assert vg == [8, 14, 92], vg
assert digits(100, 2) == [1, 1, 0, 0, 1, 0, 0] and sum(digits(100, 2)) == 3
assert digits(100, 8) == [1, 4, 4] and 64 + 4 * 8 + 4 == 100
assert digits(100, 14) == [7, 2] and 7 * 14 + 2 == 100
assert digits(100, 92) == [1, 8]
assert sum(digits(100, 10)) == 1  # base ten is not a candidate (9 does not divide 91)

print("all checks pass: answer", len(good), "bases", good, "| variant", len(vg), vg)
