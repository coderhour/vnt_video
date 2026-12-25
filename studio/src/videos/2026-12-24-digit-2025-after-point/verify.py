"""amc_practice_amc8_arithmetic_template:c1-150: 2025th digit of 0.123456789101112..."""
CHOICES = [0, 1, 2, 7, 8]
at = [(n, k) for n in range(1, 1200) for k in range(len(str(n)))]     # spot i+1 -> (number, digit place)
dig = lambda i: int(str(at[i - 1][0])[at[i - 1][1]])
assert CHOICES.index(dig(2025)) == 1 and at[2024] == (711, 2)         # last digit of 711
assert (dig(10), dig(11)) == (1, 0) and at[9][0] == at[10][0] == 10
# Solution 1
ones = [x for x in at if x[0] < 10]; twos = [x for x in at if 10 <= x[0] < 100]; threes = [x for x in at if 100 <= x[0] < 1000]
assert len(ones) == 9 and 99 - 10 + 1 == 90 and len(twos) == 180 and 9 + 180 == 189
assert len(threes) == 2700 == 3 * 900 and 189 < 2025 <= 189 + 2700
assert 2025 - 189 == 1836 and divmod(1836, 3) == (612, 0)
three = list(range(100, 1000)); assert all(n == i + 99 for i, n in enumerate(three, 1)) and three[611] == 612 + 99 == 711
# Solution 2
end = lambda n: max(i for i, x in enumerate(at, 1) if x[0] == n)
assert end(699) == 189 + 6 * 300 == 1989 and end(799) > 2025 and 2025 - 1989 == 36 == 12 * 3
assert len(range(700, 712)) == 12 and end(711) == 2025
# Traps
assert str(711)[0] == "7" and 612 + 100 == 712 and str(712)[-1] == "2" and str(710)[-1] == "0" and "8" not in str(711)
# Variant: digit 650
assert 650 - 189 == 461 and divmod(461, 3) == (153, 2) and three[152] == 153 + 99 == 252
assert at[649] == (253, 1) and dig(650) == 5 and 5 not in CHOICES
assert len({n for n, k in at[189:650] if n <= 252}) == 153 and at[647] == (252, 2)   # 153 full numbers, the last is 252
print("answer", dig(2025), "B | variant", dig(650))
