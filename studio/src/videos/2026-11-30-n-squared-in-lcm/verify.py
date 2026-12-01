"""Verify: for how many 1 <= n <= 150 is L_n = lcm(1..n) divisible by n^2?  Answer 11 (choice C)."""
from math import lcm, isqrt


def factor(n):
    f, p = {}, 2
    while p * p <= n:
        while n % p == 0:
            f[p] = f.get(p, 0) + 1
            n //= p
        p += 1
    if n > 1:
        f[n] = f.get(n, 0) + 1
    return f


def pieces(n):  # maximal prime-power pieces
    return sorted(p ** a for p, a in factor(n).items())


def brute(lo, hi):
    L, out = 1, []
    for n in range(1, hi + 1):
        L = lcm(L, n)
        if n >= lo and L % (n * n) == 0:
            out.append(n)
    return out


# --- main answer
good = brute(1, 150)
assert good == [1, 30, 60, 70, 84, 90, 105, 120, 126, 132, 140], good
assert len(good) == 11
choices = [9, 10, 11, 13, 14]
assert choices.index(len(good)) == 2  # correct_index 2 -> C

# --- power of p in L_n is the largest p^e <= n (L_30 example)
L30 = 1
for k in range(1, 31):
    L30 = lcm(L30, k)
f30 = factor(L30)
assert f30[2] == 4 and f30[3] == 3 and f30[5] == 2 and f30[7] == 1  # 16, 27, 25, 7
assert pieces(30) == [2, 3, 5]  # 30^2 = 4*9*25 fits 16,27,25
L42 = 1
for k in range(1, 43):
    L42 = lcm(L42, k)
assert factor(L42)[7] == 1 and L42 % (42 * 42) != 0  # 49 > 42
assert L30 % 900 == 0

# --- rule: n passes iff every piece q has q^2 <= n  (checked to 2000)
L = 1
for n in range(1, 2001):
    L = lcm(L, n)
    rule = all(q * q <= n for q in pieces(n))
    balance = n == 1 or max(pieces(n)) <= n // max(pieces(n)) and max(pieces(n)) ** 2 <= n
    assert (L % (n * n) == 0) == rule == balance, n
    if n > 1 and rule:
        assert len(factor(n)) >= 3  # one or two pieces always fail

# --- single piece example 8, and 4 primes >= 210
assert pieces(8) == [8] and 8 * 8 > 8
assert 2 * 3 * 5 * 7 == 210

# --- solution 1 list: 19 numbers <= 150 with 3 distinct primes, 10 pass, 9 fail
c3 = [n for n in range(2, 151) if len(factor(n)) >= 3]
assert len(c3) == 19 and all(len(factor(n)) == 3 for n in c3)
fails = [n for n in c3 if n not in good]
assert fails == [42, 66, 78, 102, 110, 114, 130, 138, 150]
assert pieces(150) == [2, 3, 25] and 25 * 25 > 150

# --- solution 2: group by largest prime, balance rule biggest piece <= rest
groups = {}
for n in good[1:]:
    groups.setdefault(max(factor(n)), []).append(n)
assert groups == {5: [30, 60, 90, 120], 7: [70, 84, 105, 126, 140], 11: [132]}
assert [n for n in range(30, 151, 30)] == [30, 60, 90, 120, 150]
# biggest prime 7: rest in [7, 21] with two distinct primes from {2,3,5}
rests7 = [m for m in range(2, 22) if set(factor(m)) <= {2, 3, 5} and len(factor(m)) == 2]
assert rests7 == [6, 10, 12, 15, 18, 20]
assert [7 * m for m in rests7 if m >= 7] == [70, 84, 105, 126, 140]
assert pieces(126) == [2, 7, 9] and 9 <= 126 // 9  # 9 <= 14
# biggest prime 11: rest in [11, 13]
rests11 = [m for m in range(11, 14) if set(factor(m)) <= {2, 3, 5, 7} and len(factor(m)) == 2]
assert rests11 == [12]
assert 13 * 13 == 169 > 150
assert 4 + 5 + 1 + 1 == 11

# --- traps
# testing pieces against 150 (sqrt 150 ~ 12.2) instead of n
wrong = [1] + [n for n in c3 if all(q * q <= 150 for q in pieces(n))]
assert len(wrong) == 14 and set(wrong) - set(good) == {42, 66, 110}
assert len(wrong) - 1 == 13          # and forgetting n = 1
assert len(good) - 1 == 10           # forgetting n = 1
assert len(good) - 2 == 9            # forgetting 1 and missing one (e.g. 132)
assert 7 * 7 < 150 and 11 * 11 < 150

# --- variant: 151..200, answer 7
var = brute(151, 200)
assert var == [154, 165, 168, 180, 182, 195, 198], var
vg = {}
for n in var:
    vg.setdefault(max(factor(n)), []).append(n)
assert vg == {5: [180], 7: [168], 11: [154, 165, 198], 13: [182, 195]}
assert pieces(180) == [4, 5, 9] and pieces(168) == [3, 7, 8]
assert 17 * 17 == 289 > 200 and 2 * 3 * 5 * 7 > 200
print("all checks pass: answer 11 (C), variant 7")
