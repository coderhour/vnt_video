"""Verify c1-171: page numbers use exactly 369 digits; how many pages contain the digit 5?"""

def last_page(total):
    d, n = 0, 0
    while d < total:
        n += 1
        d += len(str(n))
    assert d == total, (total, d)
    return n

def with_digit(N, k):
    return sum(1 for p in range(1, N + 1) if str(k) in str(p))

choices = [16, 32, 34, 36, 40]
correct_index = 2

# Main question
assert sum(len(str(p)) for p in range(1, 10)) == 9
assert sum(len(str(p)) for p in range(10, 100)) == 180
assert 9 + 180 == 189
assert 369 - 189 == 180 and 180 // 3 == 60
N = last_page(369)
assert N == 159 and 99 + 60 == 159          # pages 100..159 = 60 pages
ans = with_digit(N, 5)
assert ans == 34 == choices[correct_index]

# Solution 1: two lists + overlap
ones = [p for p in range(1, N + 1) if p % 10 == 5]
tens = [p for p in range(1, N + 1) if (p // 10) % 10 == 5]
both = sorted(set(ones) & set(tens))
assert len(ones) == 16 and ones[0] == 5 and ones[-1] == 155
assert len(tens) == 20                     # 50-59 and 150-159
assert both == [55, 155]
assert 16 + 20 == 36 and 36 - 2 == 34
assert not any(p // 100 == 5 for p in range(1, N + 1))  # hundreds digit never 5

# Solution 2: complement
no5_1_99 = sum(1 for p in range(1, 100) if '5' not in str(p))
assert no5_1_99 == 80 and 9 * 9 == 81 and 81 - 1 == 80   # 00..99 with no 5 is 81, drop 00
no5_100_159 = sum(1 for p in range(100, 160) if '5' not in str(p))
assert no5_100_159 == 45 == 5 * 9          # tens 0-4 (5 ways), units non-5 (9 ways)
assert 80 + 45 == 125 and 159 - 125 == 34

# Traps
assert len(ones) == 16 == choices[0]                  # A: only ones digit
assert 36 - 2 - 2 == 32 == choices[1]                 # B: overlap removed twice
assert 16 + 20 == 36 == choices[3]                    # D: overlap kept twice
assert sum(str(p).count('5') for p in range(1, N + 1)) == 36   # 36 = number of fives printed
assert choices[4] == 40 and 40 > 36                   # E: more than both lists together (upper bound 36)

# Variant: 402 digits, digit 4
V = last_page(402)
assert 402 - 189 == 213 and 213 // 3 == 71 and V == 170
v_ones = sum(1 for p in range(1, V + 1) if p % 10 == 4)
v_tens = sum(1 for p in range(1, V + 1) if (p // 10) % 10 == 4)
v_both = [p for p in range(1, V + 1) if p % 10 == 4 and (p // 10) % 10 == 4]
assert v_ones == 17 and v_tens == 20 and v_both == [44, 144]
assert 17 + 20 - 2 == 35 == with_digit(V, 4)
assert 99 + 71 == 170
# Spoken extras
assert len(range(10, 100)) == 90 and 90 * 2 == 180
assert all(p // 100 == 1 for p in range(100, N + 1))     # any hundreds digit is a 1
assert 52 not in ones and 158 not in ones and '5' in '52' and '5' in '158'  # A misses these
assert len(range(5, 156, 10)) == 16
assert len(range(4, 165, 10)) == 17
print("all checks pass: answer 34 (C), variant 35")
