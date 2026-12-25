"""Verify 2026-12-24-six-but-not-36: divisors of 2^5 * 3^4 that are multiples of 6, not of 36. Choices 6, 8, 12, 20, 30; correct_index 1."""
divs = lambda n: [d for d in range(1, n + 1) if n % d == 0]
def cnt(n, p):
    k = 0
    while n % p == 0: n //= p; k += 1
    return k
f = lambda n, a, b: [d for d in divs(n) if d % a == 0 and d % b]
N, CH = 2**5 * 3**4, [6, 8, 12, 20, 30]
good = f(N, 6, 36)
assert len(good) == CH[1] == 8
assert 12 in good and 72 in divs(N) and 72 == 12 * 6 == 2 * 36
# solution 1
six, thirty6 = [d for d in divs(N) if d % 6 == 0], [d for d in divs(N) if d % 36 == 0]
assert {(cnt(d, 2), cnt(d, 3)) for d in six} == {(a, b) for a in range(1, 6) for b in range(1, 5)} and len(six) == 5 * 4 == 20
assert {(cnt(d, 2), cnt(d, 3)) for d in thirty6} == {(a, b) for a in range(2, 6) for b in range(2, 5)} and len(thirty6) == 4 * 3 == 12
assert set(thirty6) <= set(six) and 20 - 12 == 8
# solution 2
one3 = [d for d in six if cnt(d, 3) == 1]; one2 = [d for d in six if cnt(d, 2) == 1]
assert one3 == [6, 12, 24, 48, 96] and one2 == [6, 18, 54, 162]
assert set(one3) & set(one2) == {6} and sorted(set(one3) | set(one2)) == good and 5 + 4 - 1 == 8
# traps
assert len(six) == CH[3] and len(thirty6) == CH[2] and len(divs(N)) == 6 * 5 == CH[4]
early = f(2**4 * 3**3, 6, 36)
assert len(early) == 4 * 3 - 3 * 2 == 12 - 6 == CH[0] and set(good) - set(early) == {96, 162}
assert cnt(96, 2) == 5 and cnt(162, 3) == 4
# variant
v = f(10**4, 10, 100)
assert len(v) == 4 * 4 - 3 * 3 == 7 and sorted([10, 20, 40, 80, 50, 250, 1250]) == v
print('ok: 8 (B), variant 7')
