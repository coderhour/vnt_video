"""Zeros at the end of 24! + 25! -> 4 (B). Variant 13! + 14! -> 3."""
from math import factorial as f
def z(n): s = str(n); return len(s) - len(s.rstrip("0"))
def v(p, n):
    k = 0
    while n % p == 0: n //= p; k += 1
    return k
choices = [2, 4, 5, 6, 10]
t = f(24) + f(25)
assert z(t) == 4 == choices[1]
assert f(6) == 720 and z(720) == 1
assert f(25) == 25 * f(24) and t == 26 * f(24) and 26 == 2 * 13 and v(5, 26) == 0
assert [(k, v(5, k)) for k in range(1, 25) if v(5, k)] == [(5, 1), (10, 1), (15, 1), (20, 1)]
assert v(2, f(24)) > v(5, f(24)) == 4
# columns, from the right
a, b, c = (str(n)[::-1] for n in (f(24), f(25), t))
assert z(f(24)) == 4 and z(f(25)) == 6 == 4 + v(5, 25)
assert a[:4] == b[:4] == c[:4] == "0000" and a[4] != "0" and b[4] == "0" and c[4] == a[4]
assert (str(f(24))[-7:], str(f(25))[-7:], str(t)[-7:]) == ("9360000", "4000000", "3360000")
# traps
assert len([k for k in range(1, 25) if k % 10 == 0]) == choices[0]
assert v(5, f(24)) + 1 == choices[2] and v(5, f(24)) + 2 == choices[3] == z(f(25))
assert z(f(24)) + z(f(25)) == choices[4] and z(100 + 100) == 2
# variant
u = f(13) + f(14)
assert u == 15 * f(13) and f(14) == 14 * f(13) and [k for k in range(1, 14) if k % 5 == 0] == [5, 10]
assert v(5, f(13)) == 2 and v(5, 15) == 1 and v(2, u) > 3 and z(u) == 3
assert str(f(13)).endswith("800") and str(f(14)).endswith("200")
assert (f(13), f(14), u) == (6227020800, 87178291200, 93405312000)
print("OK 4, variant 3")
