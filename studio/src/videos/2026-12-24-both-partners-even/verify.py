"""Verify 2026-12-24-both-partners-even: divisors d of 360 with d and 360/d both even. Choices 6, 8, 12, 18, 24; correct_index 2."""
from itertools import product
divs = lambda n: [d for d in range(1, n + 1) if n % d == 0]
ok = lambda n: [d for d in divs(n) if d % 2 == 0 and n // d % 2 == 0]
N, CH = 360, [6, 8, 12, 18, 24]
good = ok(N)
assert len(good) == CH[2] == 12 and 4 in good and N // 4 == 90 and N // 8 == 45 and 8 not in good
# solution 1
pairs = [(a, N // a) for a in divs(N) if a <= N // a]
out = [p for p in pairs if p[0] % 2 or p[1] % 2]; keep = [p for p in pairs if p not in out]
assert out == [(1, 360), (3, 120), (5, 72), (8, 45), (9, 40), (15, 24)]
assert keep == [(2, 180), (4, 90), (6, 60), (10, 36), (12, 30), (18, 20)]
assert 19 * 19 == 361 > N and max(a for a, _ in pairs) == 18 and 2 * len(keep) == 12 and 90 in good
assert N % 7 and N % 16 and {a for p in pairs for a in p} == set(divs(N))
# solution 2
assert 2 * 2 * 2 * 3 * 3 * 5 == N
b = lambda t, h, f: sorted(2**x * 3**y * 5**z for x, y, z in product(t, h, f))
assert b([1, 2], [0, 1, 2], [0, 1]) == good and 2 * 3 * 2 == 12
# traps
assert len(keep) == CH[0]
D = b([1, 2, 3], [0, 1, 2], [0, 1]); assert len(D) == CH[3] and all(N // d % 2 for d in set(D) - set(good))
assert len(divs(N)) == CH[4]
B = b([1, 2], [1, 2], [0, 1]); assert len(B) == 2 * 2 * 2 == CH[1] and {4, 10} <= set(good) - set(B)
# variant
v = ok(400)
assert 2**4 * 5**2 == 400 == 20 * 20 and len(v) == 3 * 3 == 9 and v == sorted(2**x * 5**y for x in (1, 2, 3) for y in (0, 1, 2)) and 20 in v
print('ok: 12 (C), variant 9')
