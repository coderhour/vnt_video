"""Verify 2026-11-17-units-digit-self-powers (amc_practice_amc8_mock_test_template:c2-216).

Units digit of 1^1 + 2^2 + 3^3 + ... + 12^12.  Choices 0, 2, 4, 6, 7; correct_index 2 (= 4).
"""
CHOICES = [0, 2, 4, 6, 7]
CORRECT_INDEX = 2

# --- brute force with exact big integers
total = sum(n ** n for n in range(1, 13))
ans = total % 10
assert ans == 4 and CHOICES[CORRECT_INDEX] == ans, ans
print("exact sum:", total, "-> units digit", ans, "choice", "ABCDE"[CORRECT_INDEX])

# --- asked: 12^12 has 13 digits
assert 12 ** 12 == 8916100448256 and len(str(12 ** 12)) == 13
print("12^12 =", 12 ** 12, "(13 digits)")

# --- sol1-idea examples: only last digits matter for + and x
assert 27 + 16 == 43 and 7 + 6 == 13
assert 16 * 16 == 256 and 6 * 6 == 36

# --- sol1: cycles of last digits (powers 1, 2, 3, 4, ...)
def cycle(d):
    out, x = [], d
    while True:
        out.append(x)
        x = x * d % 10
        if x == out[0]:
            return out

CYC = {d: cycle(d) for d in range(10)}
assert CYC[2] == [2, 4, 8, 6] and CYC[3] == [3, 9, 7, 1] and CYC[7] == [7, 9, 3, 1]
assert CYC[8] == [8, 4, 2, 6] and CYC[4] == [4, 6] and CYC[9] == [9, 1]
assert all(CYC[d] == [d] for d in (0, 1, 5, 6))
assert all(4 % len(c) == 0 for c in CYC.values())          # every cycle length is 1, 2 or 4
print("cycles:", CYC)
assert [2 ** k for k in range(1, 6)] == [2, 4, 8, 16, 32]   # sol1 powers of two demo
assert [7 ** k for k in range(1, 5)] == [7, 49, 343, 2401]
assert [8 ** k for k in range(1, 5)] == [8, 64, 512, 4096]
assert [4 ** k for k in range(1, 5)] == [4, 16, 64, 256]
assert [9 ** k for k in range(1, 4)] == [9, 81, 729]

def by_cycle(n, e):
    c = CYC[n % 10]
    return c[(e - 1) % len(c)]

U = [by_cycle(n, n) for n in range(1, 13)]
assert U == [pow(n, n, 10) for n in range(1, 13)] == [1, 4, 7, 6, 5, 6, 3, 6, 9, 0, 1, 6]
assert sum(U[:6]) == 29 and sum(U[6:]) == 25 and sum(U) == 54
print("last digits:", U, "first six", sum(U[:6]), "last six", sum(U[6:]), "total", sum(U))
# lap facts: power 7 = one lap of 4 + 3 steps; 8 = two laps; 12 = three laps (of the 2-cycle 2,4,8,6)
assert 7 == 4 + 3 and 8 == 2 * 4 and 12 == 3 * 4

# --- sol2: adding 4 to the power never changes the last digit (for powers >= 1)
for n in range(0, 100):
    for e in range(1, 60):
        assert pow(n, e + 4, 10) == pow(n, e, 10)
assert pow(2, 0) != pow(2, 4, 10)  # ... but never knock down to power zero
def shrink(e):
    while e > 4:
        e -= 4
    return e
SHR = {n: shrink(n) for n in range(1, 13)}
assert SHR == {1: 1, 2: 2, 3: 3, 4: 4, 5: 1, 6: 2, 7: 3, 8: 4, 9: 1, 10: 2, 11: 3, 12: 4}
assert 6 ** 2 == 36 and 7 ** 3 == 343 and 8 ** 4 == 4096 and 10 ** 2 == 100
assert 11 ** 3 == 1331 and 12 ** 4 == 20736 and 2 ** 4 == 16
assert [pow(n, SHR[n], 10) for n in range(1, 13)] == U
print("sol2 shrunk powers:", SHR)

# --- traps
def ud(digits):
    return sum(digits) % 10
# D (6): 9^9 read as 1
t = U.copy(); t[8] = 1
assert sum(t) == 46 and ud(t) == 6 and 9 - 1 == 8 and 54 - 8 == 46
# A (0): 4^4, 8^8, 12^12 read as their bases' last digits 4, 8, 2 (full lap taken as the start)
t = U.copy(); t[3], t[7], t[11] = 4, 8, 2
assert sum(t) == 50 and ud(t) == 0 and 6 + 6 + 6 == 18 and 4 + 8 + 2 == 14 and 18 - 14 == 4
# B (2): power shrunk too: 12^12 treated as 2^2 = 4 (11^11 as 1^1 changes nothing)
t = U.copy(); t[11] = pow(2, 2, 10); t[10] = pow(1, 1, 10)
assert sum(t) == 52 and ud(t) == 2 and 6 - 4 == 2
# E (7): stopped at 10^10
assert sum(U[:10]) == 47 and ud(U[:10]) == 7 and U[10] + U[11] == 7 and 47 + 7 == 54
print("traps: A 50 -> 0, B 52 -> 2, D 46 -> 6, E 47 -> 7")

# --- variant: 13^13 + 14^14 + ... + 18^18
V = [pow(n, n, 10) for n in range(13, 19)]
assert V == [3, 6, 5, 6, 7, 4], V
assert [shrink(n) for n in range(13, 19)] == [1, 2, 3, 4, 1, 2]
assert 18 ** 2 == 324 and 8 ** 2 == 64
vt = sum(n ** n for n in range(13, 19))
assert vt % 10 == 1 and sum(V) == 31
assert (3 ** 3 + 4 ** 4 + 5 ** 5 + 6 ** 6 + 7 ** 7 + 8 ** 8) % 10 == 3  # trap-B version would give 3
print("variant last digits:", V, "sum", sum(V), "-> units digit", vt % 10)
print("ALL OK")
