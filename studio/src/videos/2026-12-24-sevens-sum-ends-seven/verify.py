"""c1-506: units digit of 7+7^2+...+7^n is 7; which n of 2024..2028. Variant: 3+3^2+...+3^n ends in 9, n of 2030..2034."""
from itertools import accumulate
CH = [2024, 2025, 2026, 2027, 2028]; IDX = 1
def ends(b, N):                       # exact big sums, last digit of each running total
    p, s, out = 1, 0, {}
    for n in range(1, N+1):
        p *= b; s += p; out[n] = s % 10
    return out
E = ends(7, 2040)
good = [n for n in CH if E[n] == 7]; assert good == [CH[IDX]] == [2025]
# solution 1
P = [pow(7, k) % 10 for k in range(1, 9)]; assert P == [7, 9, 3, 1]*2
assert 7*7 == 49 and 9*7 == 63 and 3*7 == 21
assert [E[n] for n in range(1, 9)] == [7, 6, 9, 0]*2 and 7+9 == 16 and 6+3 == 9 and 9+1 == 10
assert all((E[n] == 7) == (n % 4 == 1) for n in E)
assert 4*506 == 2024
# solution 2
for k in range(1, 50):
    d = [pow(7, k+i) % 10 for i in range(4)]
    assert sorted(d) == [1, 3, 7, 9] and sum(d) == 20
rest = [pow(7, k) % 10 for k in range(2, 5)]; assert rest == [9, 3, 1] and list(accumulate(rest)) == [9, 12, 13]
assert [n for n in CH if (n-1) % 4 == 0] == [2025]
# traps
assert [E[n] for n in (2024, 2026, 2027, 2028)] == [0, 6, 9, 0] and [n % 4 for n in (2024, 2026, 2027, 2028)] == [0, 2, 3, 0]
# variant
W = ends(3, 2040); VC = [2030, 2031, 2032, 2033, 2034]
assert [pow(3, k) % 10 for k in range(1, 9)] == [3, 9, 7, 1]*2 and [W[n] for n in range(1, 9)] == [3, 2, 9, 0]*2
v = [n for n in VC if W[n] == 9]; assert v == [2031] and 2028 % 4 == 0 and 2028 + 3 == 2031
print('answer', good[0], 'variant', v[0])
