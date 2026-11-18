"""Verify every number in the Units digits and remainder cycles video and its short (run: python3 verify.py)."""


def u(x):
    return x % 10


def cycle(d):
    """Units digits of d^1, d^2, ... until the first one comes back."""
    out, x = [], d % 10
    while x not in out:
        out.append(x)
        x = x * d % 10
    assert x == out[0]          # it returns to the START (pure cycle from the first power)
    return out


def spot(n, cyc):
    """Rule on screen: r = n / 4 remainder; r = 1, 2, 3 -> spot r; r = 0 -> LAST spot (spot 4)."""
    r = n % 4
    s = 4 if r == 0 else r
    return [cyc[i % len(cyc)] for i in range(4)][s - 1]


# --- Hook (own): today is Monday, what day is it in 100 days? ---
days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
assert divmod(100, 7) == (14, 2) and 14 * 7 == 98 and 98 + 2 == 100
assert days[100 % 7] == "Wed"
assert days[98 % 7] == "Mon"      # 14 full weeks land on Monday again

# --- What it says: powers of 7 ---
assert [7 ** k for k in range(1, 6)] == [7, 49, 343, 2401, 16807]
assert [u(7 ** k) for k in range(1, 6)] == [7, 9, 3, 1, 7]
assert cycle(7) == [7, 9, 3, 1]

# --- The formula: units digit of a^(n+4) = units digit of a^n, for n >= 1, every a ---
for a in range(0, 200):
    for n in range(1, 60):
        assert u(a ** (n + 4)) == u(a ** n)
        assert spot(n, cycle(a)) == u(a ** n)      # the remainder rule, every base
# condition: n must start at 1 (2^0 = 1 is not in the cycle 2, 4, 8, 6; 4^0 likewise)
assert u(2 ** 0) == 1 and u(2 ** 4) == 6 and 1 not in cycle(2)
assert u(4 ** 0) != u(4 ** 4)
# check on screen: 7^5, 5 / 4 leaves 1 -> first spot 7; 16807 ends in 7
assert 5 % 4 == 1 and spot(5, cycle(7)) == 7 == u(16807)
# remainder 0 -> last spot: 7^4 = 2401 ends in 1
assert 4 % 4 == 0 and spot(4, cycle(7)) == 1

# --- Why it's true (a): only the units digit matters when you multiply ---
assert 343 * 7 == 2401 and 3 * 7 == 21 and u(2401) == u(21) == 1
assert 340 * 7 == 2380 and u(2380) == 0 and 2380 + 21 == 2401      # 343 = 340 + 3, the 340 part ends in 0
for x in range(0, 3000):
    for m in range(0, 20):
        assert u(x * m) == u(u(x) * u(m))
        assert u((x - u(x)) * m) == 0
# the 7 chain: 7*7=49 -> 9, 9*7=63 -> 3, 3*7=21 -> 1, 1*7=7 -> back to 7
assert [7 * 7, 9 * 7, 3 * 7, 1 * 7] == [49, 63, 21, 7]
# --- Why it's true (b): the table of all ten digits; every cycle has length 1, 2 or 4 ---
table = {d: cycle(d) for d in range(10)}
assert table == {0: [0], 1: [1], 2: [2, 4, 8, 6], 3: [3, 9, 7, 1], 4: [4, 6], 5: [5], 6: [6],
                 7: [7, 9, 3, 1], 8: [8, 4, 2, 6], 9: [9, 1]}
assert all(len(c) in (1, 2, 4) and 4 % len(c) == 0 for c in table.values())
assert max(len(c) for c in table.values()) == 4

# --- Example 1 (bank amc_practice_amc8_mixed_template:c1-309, d1, answer 4; shown without choices) ---
assert [2 ** k for k in range(1, 6)] == [2, 4, 8, 16, 32]
assert [u(2 ** k) for k in range(1, 6)] == [2, 4, 8, 6, 2]
assert divmod(2026, 4) == (506, 2) and 4 * 506 + 2 == 2026
assert spot(2026, cycle(2)) == 4 == pow(2, 2026, 10)

# --- Example 2 (bank amc_practice_amc8_number_theory_template:c1-495, d3, answer 6): u(7 + 7^2 + ... + 7^2026) ---
S = sum(pow(7, k, 10) for k in range(1, 2027))
assert S % 10 == 6 and sum(7 ** k for k in range(1, 2027)) % 10 == 6
assert 7 + 9 + 3 + 1 == 20 and u(20) == 0
assert divmod(2026, 4) == (506, 2) and 506 * 4 == 2024
assert u(sum(7 ** k for k in range(1, 2025))) == 0                 # 506 full groups end in 0
assert pow(7, 2025, 10) == 7 and pow(7, 2026, 10) == 9             # leftovers = spots 1 and 2
assert 7 + 9 == 16 and u(16) == 6
for x in range(0, 500):                                            # units digit of a sum from units digits
    for y in range(0, 200):
        assert u(x + y) == u(u(x) + u(y))
choices2 = [0, 3, 6, 7, 9]
assert choices2[2] == 6
# wrong-choice stories ("if you ..., you'd get ...")
assert u(0) == 0             # 0: drop the two leftover terms
assert u(7) == 7             # 7: keep only the first leftover
assert u(9) == 9             # 9: keep only the last term
assert 7 * 9 == 63 and u(63) == 3      # 3: multiply the leftovers instead of adding them

# --- Example 3 (bank amc_practice_amc8_mixed_template:c1-335, d4, answer 3): u(7^(7^7)) ---
assert 7 ** 7 == 823543
assert pow(7, 7 ** 7, 10) == 3
# remainder cycle of powers of 7 divided by 4: 3, 1, 3, 1
assert [7 % 4, 49 % 4, 343 % 4, 2401 % 4] == [3, 1, 3, 1]
assert 49 == 4 * 12 + 1 and 343 == 4 * 85 + 3 and 2401 == 4 * 600 + 1
assert [pow(7, k, 4) for k in range(1, 30)] == [3 if k % 2 else 1 for k in range(1, 30)]
# why: 49 = 48 + 1, 48 a multiple of 4; 49 x 7 = 48 x 7 + 1 x 7 = 336 + 7, and 336 is a multiple of 4
assert 49 == 48 + 1 and 48 % 4 == 0 and 48 * 7 == 336 and 336 % 4 == 0 and 336 + 7 == 343 and 7 % 4 == 3
# "only the remainder matters when you multiply" (by 4): 3 x 3 = 9 leaves 1, 1 x 3 = 3 leaves 3
assert 3 * 3 == 9 and 9 % 4 == 1 and 1 * 3 % 4 == 3
for x in range(0, 2000):
    for m in range(0, 20):
        assert (x * m) % 4 == ((x % 4) * (m % 4)) % 4
assert (7 ** 7) % 4 == 3                       # 7 is odd -> remainder 3
assert 823543 == 4 * 205885 + 3                # direct check
assert spot(7 ** 7, cycle(7)) == 3             # third spot of 7, 9, 3, 1
choices3 = [1, 3, 5, 7, 9]
assert choices3[1] == 3
c7 = cycle(7)
assert c7[3] == 1            # 1: remainder 0 (thinking 7^7 is a multiple of 4) -> last spot
assert c7[0] == 7            # 7: remainder 1
assert c7[1] == 9            # 9: remainder 2
assert 5 not in c7           # 5: never a units digit of a power of 7

# --- Traps ---
# Trap 1: remainder 0 is the LAST spot. 7^8: 8 / 4 leaves 0 -> 1 (like 7^4)
assert 7 ** 8 == 5764801 and 8 % 4 == 0 and u(7 ** 8) == 1 == u(7 ** 4)
# Trap 2: divide by 4 (the cycle), not by 7 (the base). 7^10: 10 / 4 leaves 2 -> 9 ; 10 / 7 leaves 3 -> third spot 3, wrong
assert 10 % 4 == 2 and u(7 ** 10) == 9 == c7[1] and 7 ** 10 == 282475249
assert 10 % 7 == 3 and c7[2] == 3 != 9
# Trap 3: only the base's units digit matters: 17^n acts like 7^n
assert 17 * 17 == 289 and u(289) == 9 == u(49)
for n in range(1, 60):
    assert pow(17, n, 10) == pow(7, n, 10)
assert u(17 ** 10) == 9

# --- Pro tips ---
# Tip 1: remainder by 4 from the last two digits (100 is a multiple of 4)
assert 100 % 4 == 0
assert 2026 % 4 == 26 % 4 == 2 and 26 == 6 * 4 + 2
assert 823543 % 4 == 43 % 4 == 3 and 43 == 10 * 4 + 3
for n in range(0, 20000):
    assert n % 4 == (n % 100) % 4
# Tip 2: 0, 1, 5, 6 never change
for d in (0, 1, 5, 6):
    assert all(u(d ** n) == d for n in range(1, 50))
# Tip 3: units digit = remainder when you divide by 10
for x in range(0, 5000):
    assert u(x) == x % 10

# ex3 L5-L6: (48 + 1) x 7, the 48 x 7 part is still a multiple of 4; 1 x 7 = 7 leaves 3
assert (48 * 7) % 4 == 0 and 1 * 7 == 7 and 7 % 4 == 3 and ((48 + 1) * 7) % 4 == 3

# --- Short: hook = 7-ring (7, 9, 3, 1) + rows 7, 49, 343, 2401; proof = Figure M numbers (343, 340, 2380, 21, 2401,
# 49, 63, 21, 7); use = Example 1 (2026 / 4 = 506 R 2 -> 4). All asserted above. Thumb: "Why 7, 9, 3, 1?" (no answer).
assert cycle(7) == [7, 9, 3, 1] and spot(2026, cycle(2)) == 4

print("all checks pass")
