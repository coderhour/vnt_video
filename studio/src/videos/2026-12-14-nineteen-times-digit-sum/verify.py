"""Verify every number in 2026-12-14-nineteen-times-digit-sum (bank amc_practice_amc8_number_theory_template:c1-010)."""
def ds(n): return sum(map(int, str(n)))

# --- main question: brute force ---
sols = [n for n in range(100, 1000) if n == 19 * ds(n)]
assert sols == [114, 133, 152, 171, 190, 209, 228, 247, 266, 285, 399], sols
choices = [5, 9, 10, 11, 12]; correct_index = 3
assert choices[correct_index] == len(sols) == 11

# asked: 100 -> digit sum 1, 19*1 = 19, no match
assert ds(100) == 1 and 19 * 1 == 19 != 100

# --- Solution 1: multiples of 19 ---
assert 9 + 9 + 9 == 27 and 19 * 5 == 95 < 100 and 19 * 6 >= 100
assert all(19 * s <= 999 for s in range(6, 28)) and 19 * 27 == 513
table = {s: (19 * s, ds(19 * s)) for s in range(6, 28)}
assert table[6] == (114, 6) and table[7] == (133, 7)
for s, n in [(8, 152), (9, 171), (10, 190), (11, 209), (12, 228), (13, 247), (14, 266), (15, 285)]:
    assert table[s] == (n, s)                      # the run of ten matches, 19x6..19x15
assert [s for s in range(6, 28) if table[s][1] == s] == list(range(6, 16)) + [21]
assert table[16] == (304, 7)                       # run broken: 7, not 16
for s, n in [(17, 323), (18, 342), (19, 361), (20, 380)]:
    assert table[s][0] == n and s - table[s][1] == 9   # each falls nine short
assert table[21] == (399, 21) and 3 + 9 + 9 == 21
assert all(table[s][1] < s for s in range(22, 28))  # the rest, up to 513, fall short
assert len(range(6, 16)) == 10

# --- Solution 2: place value ---
# 100a+10b+c = 19(a+b+c)  <=>  81a = 9b + 18c  <=>  9a = b + 2c
for a in range(1, 10):
    for b in range(10):
        for c in range(10):
            n = 100 * a + 10 * b + c
            assert (n == 19 * (a + b + c)) == (81 * a == 9 * b + 18 * c) == (9 * a == b + 2 * c)
assert 100 - 19 == 81 and 19 - 10 == 9 and 19 - 1 == 18 and 9 + 18 == 27
def case(a): return [(b, c) for c in range(10) for b in range(10) if b + 2 * c == 9 * a]
assert case(1) == [(9, 0), (7, 1), (5, 2), (3, 3), (1, 4)]          # c = 0..4: five
assert case(2) == [(8, 5), (6, 6), (4, 7), (2, 8), (0, 9)]          # c = 5..9: five
assert case(3) == [(9, 9)]                                          # 399
assert all(case(a) == [] for a in range(4, 10))
assert 5 + 5 + 1 == 11
# the run of ten = first digits one and two
assert [n for n in sols if n < 300] == sols[:10]

# --- traps ---
assert 5 + 5 == 10                                  # C: stop after first digit 2 (miss 399)
assert len(case(1)) == 5                            # A: only first digit 1
assert len([n for n in sols if '0' not in str(n)]) == 9 and [n for n in sols if '0' in str(n)] == [190, 209]  # B
assert case(0) == [(0, 0)] and len(sols) + 1 == 12  # E: letting a = 0 lets 000 in

# --- variant: 16 times the digit sum ---
v = [n for n in range(100, 1000) if n == 16 * ds(n)]
assert v == [144, 192, 288] and len(v) == 3
assert 100 - 16 == 84 and 16 - 10 == 6 and 16 - 1 == 15 and (84, 6, 15) == (3 * 28, 3 * 2, 3 * 5)
assert 2 * 9 + 5 * 9 == 63 and 28 * 2 <= 63 < 28 * 3   # a is one or two
def vcase(a): return [(b, c) for c in range(10) for b in range(10) if 2 * b + 5 * c == 28 * a]
assert vcase(1) == [(9, 2), (4, 4)] and all(c % 2 == 0 for _, c in vcase(1))   # 192, 144
assert vcase(2) == [(8, 8)]                                                       # 288
for a in (1, 2):
    for b, c in vcase(a):
        assert 100 * a + 10 * b + c in v
print("all checks pass: answer 11 (choice D), variant 3")
