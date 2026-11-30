"""Verify c1-735: four-digit numbers (ones digit != 0) with n + reverse(n) = 8778. Answer 56 (index 2).
Also every number the narration states, the trap stories, and the variant (sum 6325 -> 28)."""
from itertools import product

choices = [48, 49, 56, 63, 64]
correct_index = 2

def count(total, ones_nonzero=True):
    return [n for n in range(1000, 10000) if (n % 10 != 0 or not ones_nonzero) and n + int(str(n).zfill(4)[::-1]) == total]

sols = count(8778)
assert len(sols) == 56 == choices[correct_index]
digits = lambda n: tuple(int(ch) for ch in str(n))
# every solution: outer pair adds to 8, inner pair adds to 7
assert all(a + d == 8 and b + c == 7 for a, b, c, d in map(digits, sols))
# place value: abcd + dcba = 1001(a+d) + 110(b+c)
for a, b, c, d in product(range(10), repeat=4):
    assert (1000*a+100*b+10*c+d) + (1000*d+100*c+10*b+a) == 1001*(a+d) + 110*(b+c)
# uniqueness of (outer, inner) totals
assert [(s, t) for s in range(19) for t in range(19) if 1001*s + 110*t == 8778] == [(8, 7)]
# sol1 column reasoning
assert 9 + 9 == 18 and 18 * 1000 > 8778          # outer 18 -> thousands column alone 18000
assert (17 + 1) % 10 == 8 and 8 != 7             # inner 17 -> carry -> hundreds digit 8, not 7
outer = [(a, d) for a in range(1, 10) for d in range(1, 10) if a + d == 8]
inner = [(b, c) for b in range(10) for c in range(10) if b + c == 7]
assert len(outer) == 7 and outer[0] == (1, 7) and outer[-1] == (7, 1)
assert len(inner) == 8 and inner[0] == (0, 7) and inner[-1] == (7, 0)
assert 7 * 8 == 56
# sol2 numbers
assert 1000 + 1 == 1001 and 100 + 10 == 110
assert 1001 * 8 == 8008 and 8778 - 8008 == 770 == 110 * 7
assert 1001 * 18 > 8778
# traps
assert len(count(8778, ones_nonzero=False)) == 64 == 8 * 8              # zero allowed in ones place
assert len([n for n in sols if digits(n)[1] != 0]) == 49 == 7 * 7      # inner pair "zero and seven" missed: 7 x 7
assert 1077 + 7701 == 8778 and 1077 in sols                             # a middle zero is fine
assert len([n for n in sols if digits(n)[0] != digits(n)[3]]) == 48 == 6 * 8  # outer digits forced different
assert 4074 + 4704 == 8778 and 4074 in sols                             # 4 and 4 is fine
assert len([(b, c) for b in range(10) for c in range(10) if b + c == 8]) == 9 and 7 * 9 == 63  # inner pair "adds to 8"
assert sorted(set(choices) - {56}) == [48, 49, 63, 64]
# asked: 1234 reversed
assert int(str(1234)[::-1]) == 4321
# variant: sum 6325
v = count(6325)
assert len(v) == 28
assert all(a + d == 5 and b + c == 12 for a, b, c, d in map(digits, v))
assert 1001 * 5 == 5005 and 6325 - 5005 == 1320 == 110 * 12 and 1001 * 15 > 6325
assert len([(a, d) for a in range(1, 10) for d in range(1, 10) if a + d == 5]) == 4
vin = [(b, c) for b in range(10) for c in range(10) if b + c == 12]
assert len(vin) == 7 and vin[0] == (3, 9) and vin[-1] == (9, 3)
assert 4 * 7 == 28
print("all checks pass: answer 56 (choice C), variant 28")
