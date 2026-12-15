"""Verify amc_practice_amc10_number_theory_template:c4-011 — last three digits of 3^(4^5)."""
choices = [241, 281, 481, 521, 841]
correct_index = 2

# Question: tower read top-down
E = 4 ** 5
assert E == 1024 == 2 ** 10
N = 3 ** E                      # exact big integer (489 digits)
ans = N % 1000
assert ans == 481 == choices[correct_index]
assert len(str(N)) == 489
import math
assert math.floor(1024 * math.log10(3)) + 1 == 489

# keep-only-last-three-digits rule: whole thousands times any whole number stay whole thousands
for a in range(0, 5000, 7):
    for b in range(1, 200):
        assert (a * b) % 1000 == ((a % 1000) * b) % 1000

# Solution 1: square ten times, keep last three digits; each product as spoken
ladder = [3]
prods = []
for _ in range(10):
    p = ladder[-1] ** 2
    prods.append(p)
    ladder.append(p % 1000)
assert ladder == [3, 9, 81, 561, 721, 841, 281, 961, 521, 441, 481]
assert prods[:4] == [9, 81, 6561, 314721]
assert prods[4] == 519841 and prods[9] == 194481
assert [p % 1000 for p in prods[5:9]] == [281, 961, 521, 441]
for k, v in enumerate(ladder):          # rung k = 3^(2^k)
    assert pow(3, 2 ** k, 1000) == v
assert pow(3, 32, 1000) == 841          # after five squarings
# two-digit check: from 81 the last two digits loop 61, 21, 41, 81 every four squarings
two = [v % 100 for v in ladder[2:]]
assert two == [81, 61, 21, 41, 81, 61, 21, 41, 81]
assert 2 + 8 == 10                       # 81 after two squarings, two loops of four more
assert [c for c in choices if c % 100 == 81] == [281, 481]

# Solution 2: a power ending in 001
assert 3 ** 5 == 243 and 243 ** 2 == 59049 == 3 ** 10
assert 49 ** 2 == 2401 and pow(3, 20, 1000) == 401
# any number ending in 01 times 400 ends in 400
for k in range(0, 10000):
    assert ((100 * k + 1) * 400) % 1000 == 400
# times 401 adds 400 to an ending that ends in 01
for x in range(1, 1000, 100):          # endings ...01
    assert (x * 401) % 1000 == (x + 400) % 1000
assert 1 + 5 * 400 == 2001 and pow(401, 5, 1000) == 1
assert pow(3, 100, 1000) == 1 and pow(3, 1000, 1000) == 1
# multiplying by a number ending in 001 keeps the last three digits
for x in range(1000):
    for m in (1, 1001, 2001, 99001):
        assert (x * m) % 1000 == x
assert 1024 == 1000 + 24
assert 3 ** 4 == 81 and 401 * 81 == 32481 and pow(3, 24, 1000) == 481

# Traps (stories as spoken)
assert pow(3, 2 ** 5, 1000) == 841      # E: only five squarings
assert pow(3, 64, 1000) == 281 and 2 ** 6 == 64   # B: stop after six squarings
assert 4 ** 4 == 256 and pow(3, 256, 1000) == 521 # D: four to the fourth as the power
assert 241 not in ladder and 241 % 100 == 41      # A: not on the ladder, fails two-digit check
assert 841 % 100 == 41 and 521 % 100 == 21

# Variant: last three digits of 13^(4^5)
V = pow(13, 1024, 1000)
assert V == 361
assert 13 ** 2 == 169 and 169 ** 2 == 28561 and 28561 % 1000 == 561 == ladder[3]
# 13 after 2 squarings = 3 after 3 squarings -> 13 after 10 = 3 after 11
assert pow(13, 2 ** 10, 1000) == pow(3, 2 ** 11, 1000)
assert 481 ** 2 == 231361
assert V not in choices and V not in ladder
print("all checks pass: answer", ans, "(choice C); variant", V)
