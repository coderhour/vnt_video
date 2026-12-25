"""Verify 2026-12-24-tens-inside-3600: positive divisors of 3600 that are multiples of 10. Choices 12, 18, 24, 36, 45; correct_index 2."""
from itertools import product
divs = lambda n: [d for d in range(1, n + 1) if n % d == 0]
def fac(n):
    f, p = {}, 2
    while n > 1:
        while n % p == 0: f[p] = f.get(p, 0) + 1; n //= p
        p += 1
    return f
N, CH = 3600, [12, 18, 24, 36, 45]
good = [d for d in divs(N) if d % 10 == 0]
assert len(good) == CH[2] == 24
assert good == [d for d in divs(N) if str(d).endswith('0')]            # the hook: "end in zero"
assert N // 20 == 180 and 20 in good and 9 in divs(N) and 9 not in good
# solution 1
assert 36 * 100 == N and fac(36) == {2: 2, 3: 2} and fac(100) == {2: 2, 5: 2} and fac(N) == {2: 4, 3: 2, 5: 2}
build = lambda t, h, f: sorted(2**a * 3**b * 5**c for a, b, c in product(t, h, f))
assert build([1, 2, 3, 4], [0, 1, 2], [1, 2]) == good and 4 * 3 * 2 == 24
# solution 2
assert [10 * k for k in divs(360)] == good
pairs = [(k, 360 // k) for k in divs(360) if k < 360 // k]
assert pairs == [(1, 360), (2, 180), (3, 120), (4, 90), (5, 72), (6, 60), (8, 45), (9, 40), (10, 36), (12, 30), (15, 24), (18, 20)]
assert N == 10 * 360 and 360 % 7 and 360 % 16 and {x for p in pairs for x in p} == set(divs(360))
assert len(pairs) == 12 and min(d for d in divs(360) if d > 18) == 20
# traps
assert len(divs(N)) == 5 * 3 * 3 == CH[4] and 9 in divs(N)
D = build([1, 2, 3, 4], [0, 1, 2], [0, 1, 2]); assert len(D) == CH[3] and 12 in D and 12 % 10
B = build([1, 2, 3], [0, 1, 2], [1, 2]); assert len(B) == CH[1]
A = build([1, 2, 3, 4], [0, 1, 2], [1]); assert len(A) == CH[0] and 50 in good and 50 not in A and 50 == 2 * 5 * 5
# variant
v = [d for d in divs(600) if d % 15 == 0]
assert fac(600) == {2: 3, 3: 1, 5: 2} and len(v) == 8 == 4 * 1 * 2
assert sorted([15, 30, 60, 120, 75, 150, 300, 600]) == v
assert len([d for d in divs(N) if d % 12 == 0]) > 0                    # recap's "try twelve" has an answer
print('ok: 24 (C), variant 8')
