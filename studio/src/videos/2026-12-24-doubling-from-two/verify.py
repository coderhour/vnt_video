"""2026-12-24-doubling-from-two (amc_practice_amc8_number_theory_template:c1-501): 2^1+...+2^100 mod 7."""
choices = [0, 1, 2, 4, 6]; correct_index = 2
T = [2 ** k for k in range(1, 101)]; R = [t % 7 for t in T]; ans = sum(T) % 7
assert ans == 2 == choices[correct_index] and len(T) == 100 and T[:4] == [2, 4, 8, 16]
assert 8 == 7 + 1 and 16 == 14 + 2
assert R == [2, 4, 1] * 33 + [2] and 2 + 4 + 1 == 7 and all(R[i + 1] == 2 * R[i] % 7 for i in range(99))
assert 33 * 3 == 99 and sum(T[:99]) % 7 == 0 and T[99] % 7 == 2
# solution 2
x = 2
for t in T: assert x == t; x += t                     # the snowball: extra 2, then each term doubles it
assert x == 2 ** 101 == sum(T) + 2 and 2 ** 99 == 8 ** 33 and 2 ** 99 % 7 == 1 and 2 ** 101 % 7 == 4 and 4 - 2 == ans
# traps
assert sum(T[:99]) % 7 == choices[0] and 2 ** 101 % 7 == choices[3]
assert sum(2 ** k for k in range(100)) % 7 == choices[1] and R[0] + R[1] == 6 == choices[4]
# variant
V = [2 ** k for k in range(1, 43)]; W = [v % 15 for v in V]
assert W == [2, 4, 8, 1] * 10 + [2, 4] and 2 + 4 + 8 + 1 == 15 and 16 % 15 == 1 and sum(V) % 15 == 6 == 2 + 4
print('ok', ans, sum(V) % 15)
