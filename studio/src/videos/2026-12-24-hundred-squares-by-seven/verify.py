"""2026-12-24-hundred-squares-by-seven (amc_practice_amc8_number_theory_template:c1-472): 1^2+...+100^2 mod 7."""
choices = [0, 1, 2, 5, 6]; correct_index = 3
S = lambda n, p=2: sum(k ** p for k in range(1, n + 1))
ans = S(100) % 7
assert ans == 5 == choices[correct_index]
cyc = [k * k % 7 for k in range(1, 8)]
assert cyc == [1, 4, 2, 2, 4, 1, 0] and sum(cyc) == 14 == 2 * 7
assert divmod(25, 7) == (3, 4) and divmod(36, 7) == (5, 1) and divmod(49, 7) == (7, 0) and 9 % 7 == 16 % 7 == 2
for n in range(1, 200): assert (n + 7) ** 2 == n * n + 2 * 7 * n + 49 and (n + 7) ** 2 % 7 == n * n % 7
assert 7 * 14 == 98 and S(98) % 7 == 0 and 99 ** 2 % 7 == 1 and 100 ** 2 % 7 == 4 and 1 + 4 == ans
# solution 2
for n in range(1, 200): assert 6 * S(n) == n * (n + 1) * (2 * n + 1)
assert 3 * 4 * 7 // 6 == 14 == 1 + 4 + 9 and 100 * 101 * 201 // 6 == 338350 == S(100)
assert 336000 % 7 == 0 and 2345 % 7 == 0 and 338350 - 336000 - 2345 == 5
# traps
assert S(98) % 7 == choices[0] and S(99) % 7 == choices[1] and S(100, 3) % 7 == choices[2] and choices[4] == ans + 1
# variant
c5 = [k * k % 5 for k in range(1, 6)]
assert c5 == [1, 4, 4, 1, 0] and sum(c5) == 10 and 6 * 5 == 30 and [k * k % 5 for k in (31, 32, 33)] == [1, 4, 4]
assert 1 + 4 + 4 == 9 and 9 - 5 == 4 == S(33) % 5
print('ok', ans, S(33) % 5)
