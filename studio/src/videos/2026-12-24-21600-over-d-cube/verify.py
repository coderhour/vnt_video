"""Verify 2026-12-24-21600-over-d-cube: divisors d of 21600 with 21600/d a perfect cube. Choices 2, 3, 4, 6, 8; correct_index 2."""
from itertools import product
divs = lambda n: [d for d in range(1, n + 1) if n % d == 0]
CUBES = {r**3 for r in range(1, 101)}
N, CH = 21600, [2, 3, 4, 6, 8]
good = [d for d in divs(N) if N // d in CUBES]
assert len(good) == CH[2] == 4 and N in good
assert N // N == 1 and 1 in CUBES
# solution 1
assert 216 * 100 == N and 6**3 == 216 == 2**3 * 3**3 and 100 == 2**2 * 5**2 and N == 2**5 * 3**3 * 5**2
b = lambda t, h, f: sorted(2**x * 3**y * 5**z for x, y, z in product(t, h, f))
cubes = [c for c in divs(N) if c in CUBES]
assert b([0, 3], [0, 3], [0]) == cubes == [1, 8, 27, 216] and 2 * 2 * 1 == 4
assert 2 * 3 == 6 > 5 and 6 > 3 and 3 > 2                                    # the next multiple of three never fits
# solution 2
roots = [r for r in range(1, 101) if N % r**3 == 0]
assert roots == divs(6) == [1, 2, 3, 6] and [r**3 for r in roots] == cubes
assert [N // c for c in cubes] == [21600, 2700, 800, 100] and sorted(N // c for c in cubes) == good
# traps
assert len([0, 3]) == CH[0]
assert len([c for c in cubes if c != 216]) == CH[1]
D = b([0, 3], [0, 1, 3], [0]); assert len(D) == CH[3] and 3 in D and 3 not in CUBES
E = b([0, 3], [0, 3], [0, 2]); assert len(E) == CH[4] and 25 in E and 25 not in CUBES
# variant
V = 8000
v = [d for d in divs(V) if V // d in CUBES]
assert 8 * 1000 == V == 2**6 * 5**3 and 1000 == 2**3 * 5**3 and len(v) == 3 * 2 == 6
assert sorted(V // d for d in v) == [1, 8, 64, 125, 1000, 8000]
print('ok: 4 (C), variant 6')
