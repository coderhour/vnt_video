"""Verify c1-633: how many of 0..50 are NOT the number of trailing zeros of any n!  (answer 9, index 2)."""
from math import factorial

def tz_brute(n):
    s = str(factorial(n)); return len(s) - len(s.rstrip('0'))

def Z(n):
    c, p = 0, 5
    while p <= n:
        c += n // p; p *= 5
    return c

def v(n, p):
    c = 0
    while n % p == 0: n //= p; c += 1
    return c

for n in range(1, 450):
    assert Z(n) == tz_brute(n)
    f = factorial(n)
    assert v(f, 2) >= v(f, 5) if n >= 1 else True   # "twos are everywhere"

# --- main answer (brute force over n = 1..1000; counts are increasing so this covers 0..50 and 0..100)
reached = {tz_brute(n) for n in range(1, 1000)}
missing50 = sorted(set(range(51)) - reached)
assert missing50 == [5, 11, 17, 23, 29, 30, 36, 42, 48], missing50
choices = [7, 8, 9, 10, 11]
assert choices[2] == len(missing50) == 9

# --- solution 1 numbers as spoken
assert Z(4) == 0 and Z(5) == 1 and Z(10) == 2 and Z(20) == 4
assert v(25, 5) == 2 and Z(24) == 4 and Z(25) == 6          # skips 5
assert Z(49) == 10 and Z(50) == 12                            # fifty skips eleven
assert Z(74) == 16 and Z(75) == 18 and Z(99) == 22 and Z(100) == 24   # 75 skips 17, 100 skips 23
assert v(125, 5) == 3 and Z(124) == 28 and Z(125) == 31       # 29 and 30 vanish
assert (Z(149), Z(150)) == (35, 37) and (Z(174), Z(175)) == (41, 43) and (Z(199), Z(200)) == (47, 49)
assert (200 // 5, 200 // 25, 200 // 125) == (40, 8, 1) and 40 + 8 + 1 == 49 == Z(200)
assert Z(205) == 50 and Z(204) == 49
# the count only changes at multiples of five, and only goes up
for n in range(1, 300):
    if n % 5: assert Z(n) == Z(n - 1)
    else: assert Z(n) > Z(n - 1)
# skips per multiple of 25 = extra fives
skips = sum(v(m, 5) - 1 for m in range(5, 206, 5))
assert skips == 9

# --- solution 2
assert len(range(0, 51)) == 51
mult5 = list(range(5, 206, 5)); assert len(mult5) == 41 == 205 // 5
assert len({Z(m) for m in mult5}) == 41 and all(1 <= Z(m) <= 50 for m in mult5)
assert 1 + 41 == 42 and 51 - 42 == 9

# --- traps (as spoken)
assert all(tz_brute(n) == 0 for n in (1, 2, 3, 4))           # zero shows up
assert 9 + 1 == 10                                            # ten: zero called missing
mult25 = [m for m in range(25, 201, 25)]; assert len(mult25) == 8
assert len(mult25) == 8                                       # eight: 125 given one skip -> one per multiple of 25
assert len([m for m in mult25 if m < 200]) == 7               # seven: that slip and stopping before 200
assert (Z(199), Z(200)) == (47, 49)                           # 200 still skips 48
reach200 = {Z(n) for n in range(1, 201)}
miss11 = (set(range(51)) - reach200) | {0}
assert len(miss11) == 11 and 50 in miss11                     # eleven: zero + stop at 200 so 50 looks missing
assert Z(205) == 50

# --- variant: 0..100  -> 19
missing100 = sorted(set(range(101)) - reached)
assert len(missing100) == 19, missing100
assert (400 // 5, 400 // 25, 400 // 125) == (80, 16, 3) and 80 + 16 + 3 == 99 == Z(400)
assert Z(405) == 100 and 405 // 5 == 81 and 1 + 81 == 82 and 101 - 82 == 19
assert len(range(25, 401, 25)) == 16 and [m for m in range(125, 401, 125)] == [125, 250, 375] and 16 + 3 == 19
assert all(m <= 100 for m in missing100)
print("missing 0..50:", missing50, "->", len(missing50))
print("variant missing 0..100:", missing100, "->", len(missing100))
print("all checks pass")
