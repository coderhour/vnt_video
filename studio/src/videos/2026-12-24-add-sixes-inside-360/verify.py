"""Verify 2026-12-24-add-sixes-inside-360: sum of the divisors of 360 that are multiples of 6. correct_index 3."""
from itertools import product
CH = [168, 648, 1002, 1008, 1170]
divs = lambda n: [d for d in range(1, n + 1) if n % d == 0]
good = [d for d in divs(360) if d % 6 == 0]
assert sum(good) == CH[3] == 1008 and 12 in good and 8 in divs(360) and 8 not in good
# solution 1
assert 360 == 6 * 60 and good == [6 * k for k in divs(60)]
pairs = [(d, 60 // d) for d in divs(60) if d * d < 60]
assert pairs == [(1, 60), (2, 30), (3, 20), (4, 15), (5, 12), (6, 10)] and all(60 % k for k in (7, 8, 9))
assert [a + b for a, b in pairs] == [61, 32, 23, 19, 17, 16] and sum(divs(60)) == 168 and 6 * 168 == 1008
# solution 2
assert 2**3 * 3**2 * 5 == 360
assert sorted(a * b * c for a, b, c in product((2, 4, 8), (3, 9), (1, 5))) == good
assert (2 + 4 + 8, 3 + 9, 1 + 5) == (14, 12, 6) and 14 * 12 == 168 and 14 * 12 * 6 == 1008
# traps
assert sum(divs(60)) == CH[0] and sum(divs(360)) == CH[4]
assert sum(good) - 360 == CH[1] and sum(good) - 6 == CH[2]
# variant
assert divs(20) == [1, 2, 4, 5, 10, 20] and sum(divs(20)) == 42 and 200 == 10 * 20
assert sum(d for d in divs(200) if d % 10 == 0) == 10 * 42 == 420
print('ok: 1008 (D), variant 420')
