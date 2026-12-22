"""Checks for 2026-12-22-palindrome-bases-2025 (amc_practice_amc10_mock_test_template:c4-068).

For how many bases b, 2 <= b <= 2024, does 2025 written in base b read the same
forwards and backwards?  Answer 9 (choice D, correct_index 3).
"""


def digits(n, b):
    d = []
    while n:
        d.append(n % b)
        n //= b
    return d[::-1]


def is_pal(n, b):
    d = digits(n, b)
    return d == d[::-1]


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


N = 2025
CHOICES = [6, 7, 8, 9, 11]

# --- brute force -----------------------------------------------------------
pal = [b for b in range(2, N) if is_pal(N, b)]
assert pal == [20, 44, 74, 80, 134, 224, 404, 674, 2024], pal
assert len(pal) == 9 and CHOICES.index(9) == 3

# example in the prompt
assert digits(N, 44) == [1, 2, 1]

# --- digit-count ranges ----------------------------------------------------
assert N == 45 ** 2 == 3 ** 4 * 5 ** 2
assert digits(N, 45) == [1, 0, 0]            # base 45 is three digits, not two
assert 12 ** 3 == 1728 and 13 ** 3 == 2197
for b in range(2, N):
    k = len(digits(N, b))
    if b >= 46:
        assert k == 2
    elif b >= 13:
        assert k == 3
    else:
        assert k >= 4

# --- two digits: a(b+1) = 2025, a < b, b >= 46 -----------------------------
divs = divisors(N)
assert divs == [1, 3, 5, 9, 15, 25, 27, 45, 75, 81, 135, 225, 405, 675, 2025]
big = [d for d in divs if d > 46]                     # b + 1 > 46
assert big == [75, 81, 135, 225, 405, 675, 2025]
two = []
for d in big:
    b, a = d - 1, N // d
    assert a < b and digits(N, b) == [a, a]
    two.append((b, a))
assert two == [(74, 27), (80, 25), (134, 15), (224, 9), (404, 5), (674, 3), (2024, 1)]
assert [b for b in pal if b >= 46] == [b for b, _ in two]
# divisor 45 would give "base 44 with digit 45": not a digit (45 >= 44)
assert N // 45 == 45 and 45 > 44

# --- three digits, Solution 1: table of first and last digit ----------------
table = {}
for b in range(13, 46):
    first, last = N // (b * b), N % b
    assert digits(N, b)[0] == first and digits(N, b)[-1] == last
    table[b] = (first, last)
matches = [b for b, (f, l) in table.items() if f == l]
assert matches == [20, 44]
assert len(table) == 33
assert 5 * 400 + 1 * 20 + 5 == N and digits(N, 20) == [5, 1, 5]
assert 44 * 44 + 2 * 44 + 1 == N

# --- three digits, Solution 2: group by first digit, b | 2025 - a ------------
groups = {}
for b in range(13, 46):
    groups.setdefault(N // (b * b), []).append(b)
assert sorted(groups) == [1, 2, 3, 4, 5, 6, 7, 9, 10, 11]   # no base has first digit 8
assert groups[1] == list(range(32, 46))
assert groups[2] == list(range(26, 32))
assert groups[3] == [23, 24, 25]
assert groups[4] == [21, 22]
assert groups[5] == [19, 20]
assert groups[6] == [18] and groups[7] == [16, 17] and groups[9] == [15]
assert groups[10] == [14] and groups[11] == [13]
hits = {a: [b for b in bs if (N - a) % b == 0] for a, bs in groups.items()}
assert hits == {1: [44], 2: [], 3: [], 4: [], 5: [20], 6: [], 7: [], 9: [], 10: [], 11: []}
assert 2024 == 44 * 46 == 8 * 11 * 23
assert 2020 == 20 * 101
assert 2023 == 7 * 17 ** 2
assert len(groups) == 10
# b | 2025 - a  <=>  last digit == a (since a < b)
for a, bs in groups.items():
    for b in bs:
        assert a < b
        assert ((N - a) % b == 0) == (N % b == a)

# --- small bases 2..12: none is a palindrome --------------------------------
small = {b: digits(N, b) for b in range(2, 13)}
assert not any(d == d[::-1] for d in small.values())
assert small[10] == [2, 0, 2, 5] and small[2] == [1, 1, 1, 1, 1, 1, 0, 1, 0, 0, 1]

# --- wrong choices -----------------------------------------------------------
assert len(two) == 7                      # B: two-digit only
assert len(two) + 1 == 8                  # C: + base 44 only (miss base 20)
assert len(two) - 1 == 6                  # A: drop base 2024 ("1, 1")
assert digits(N, 2024) == [1, 1]
assert 11 > len(pal)                      # E: too many

# --- variant: 225 ------------------------------------------------------------
V = 225
vpal = [b for b in range(2, V) if is_pal(V, b)]
assert vpal == [14, 24, 44, 74, 224], vpal
assert V == 15 ** 2 and digits(V, 15) == [1, 0, 0] and digits(V, 14) == [1, 2, 1]
assert 6 ** 3 == 216 and 7 ** 3 == 343
for b in range(2, V):
    k = len(digits(V, b))
    assert k == (2 if b >= 16 else 3 if b >= 7 else (4 if b == 6 else k))
    assert (b >= 16) == (k == 2) and ((7 <= b <= 15) == (k == 3))
vbig = [d for d in divisors(V) if d > 16]
assert vbig == [25, 45, 75, 225]
for d in vbig:
    assert digits(V, d - 1) == [V // d, V // d]
vgroups = {}
for b in range(7, 16):
    vgroups.setdefault(V // (b * b), []).append(b)
assert vgroups == {4: [7], 3: [8], 2: [9, 10], 1: [11, 12, 13, 14, 15]}
assert {a: [b for b in bs if (V - a) % b == 0] for a, bs in vgroups.items()} == {4: [], 3: [], 2: [], 1: [14]}
assert 224 == 14 * 16
assert not any(is_pal(V, b) for b in range(2, 7))
assert len(vpal) == 5

print("all checks pass: answer 9 (D); variant 225 -> 5 bases", pal, vpal)
