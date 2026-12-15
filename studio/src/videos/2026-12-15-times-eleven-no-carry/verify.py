"""Checks for 2026-12-15-times-eleven-no-carry (amc_practice_amc10_number_theory_template:c2-073).

Q: S(n) = digit sum of n. For how many positive integers n < 1000 is S(11n) = 2 S(n)?
Choices 285, 330, 384, 385, 550; correct_index 2 -> 384.
"""


def S(n):
    return sum(map(int, str(n)))


def carries(x, y):
    """Number of carries when adding x + y in columns."""
    c = k = 0
    while x or y or c:
        s = x % 10 + y % 10 + c
        c = 1 if s >= 10 else 0
        k += c
        x //= 10
        y //= 10
    return k


# --- brute force ---
good = [n for n in range(1, 1000) if S(11 * n) == 2 * S(n)]
assert len(good) == 384, len(good)
choices = [285, 330, 384, 385, 550]
assert choices.index(len(good)) == 2  # bank correct_index

# --- hook / examples on screen ---
assert 11 * 23 == 253 and S(253) == 10 == 2 * S(23)          # works: 2 + 5 + 3
assert 570 + 57 == 627 and 7 + 12 + 5 == 24
assert 230 + 23 == 253
assert 11 * 7 == 77
assert 11 * 57 == 627 and S(627) == 15 and 2 * S(57) == 24   # fails: 24 - 9 = 15
assert 11 * 123 == 1353 and S(1353) == 12 == 2 * S(123)      # works
assert 11 * 345 == 3795 and S(3795) == 24 == 2 * S(345)      # works: 3+4=7, 4+5=9
assert 11 * 365 == 4015 and S(4015) == 10 and 2 * S(365) == 28  # 2 carries: 28 - 18 = 10

# --- key fact: each carry lowers the digit sum by 9 (checked on many sums) ---
for x in range(0, 2000, 7):
    for y in range(0, 2000, 13):
        assert S(x + y) == S(x) + S(y) - 9 * carries(x, y)
# 11n = 10n + n, and S(10n) = S(n), so S(11n) = 2 S(n) - 9 * carries
for n in range(1, 1000):
    assert S(10 * n) == S(n)
    assert S(11 * n) == 2 * S(n) - 9 * carries(10 * n, n)
    # so the condition is "no carries"
    assert (S(11 * n) == 2 * S(n)) == (carries(10 * n, n) == 0)


# --- no carries <=> each pair of neighbouring digits adds to at most 9 (n = abc with leading zeros) ---
def ok(a, b, c):
    return a + b <= 9 and b + c <= 9


for n in range(1, 1000):
    a, b, c = n // 100, n // 10 % 10, n % 10
    assert (S(11 * n) == 2 * S(n)) == ok(a, b, c)

# --- Solution 1: by number of digits ---
one = [n for n in range(1, 10) if n in good]
two = [n for n in range(10, 100) if n in good]
three = [n for n in range(100, 1000) if n in good]
assert len(one) == 9                     # 11n = nn, every one works
assert len(two) == 45                    # a + b <= 9, a >= 1: 9+8+...+1
assert sum(10 - a for a in range(1, 10)) == 45
assert [10 - a for a in range(1, 10)] == [9, 8, 7, 6, 5, 4, 3, 2, 1]
# three-digit: middle digit b, first digit 1..9-b (9-b ways), last 0..9-b (10-b ways)
per_b = [(9 - b) * (10 - b) for b in range(10)]
assert per_b == [90, 72, 56, 42, 30, 20, 12, 6, 2, 0]
assert sum(per_b) == 330 == len(three)
for b in range(10):
    assert sum(1 for n in three if n // 10 % 10 == b) == per_b[b]
assert 9 + 45 + 330 == 384

# --- Solution 2: pad with zeros, middle digit b, (10-b)^2 pairs, minus 000 ---
sq = [(10 - b) ** 2 for b in range(10)]
assert sq == [100, 81, 64, 49, 36, 25, 16, 9, 4, 1]
assert sum(sq) == 385 == sum(1 for n in range(0, 1000) if ok(n // 100, n // 10 % 10, n % 10))
assert 385 - 1 == 384

# --- traps ---
# A 285: first AND last digit both >= 1 -> (9-b)^2
assert sum((9 - b) ** 2 for b in range(10)) == 285
# but a last digit of 0 is fine: 120 -> 1320
assert 11 * 120 == 1320 and S(1320) == 6 == 2 * S(120) and 120 in good
# B 330: only three-digit numbers
assert len(three) == 330
assert 9 + 45 == 54 == sum(1 for n in good if n < 100)
# D 385: also counting 000
assert 385 == len(good) + 1
# E 550: only checking the tens column (b + c <= 9), first digit anything 0..9, 000 included
assert sum(1 for a in range(10) for b in range(10) for c in range(10) if b + c <= 9) == 550 == 10 * 55
# a number E counts that fails: 910 -> 9 + 1 = 10 in the hundreds column
assert 11 * 910 == 10010 and S(10010) == 2 and 2 * S(910) == 20

# --- Variant: S(101 n) = 2 S(n), n < 1000 ---
var = [n for n in range(1, 1000) if S(101 * n) == 2 * S(n)]
assert len(var) == 549, len(var)
# 101n = 100n + n: abc00 + abc -> only a and c share a column (hundreds)
for n in range(1, 1000):
    a, b, c = n // 100, n // 10 % 10, n % 10
    assert (S(101 * n) == 2 * S(n)) == (a + c <= 9)
assert sum(1 for a in range(10) for c in range(10) if a + c <= 9) == 55
assert 55 * 10 - 1 == 549
assert 101 * 234 == 23634 and S(23634) == 18 == 2 * S(234)    # variant example on screen
assert 101 * 509 == 51409 and S(51409) == 19 and 2 * S(509) == 28  # 5 + 9 = 14 carries

print("all checks pass: 384; variant 549")
