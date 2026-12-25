"""c1-284: three-digit number = 12 x digit sum -> 108 only. Variant 15 x digit sum -> 135 only."""
ds = lambda n: sum(map(int, str(n)))
sol = lambda k: [n for n in range(100, 1000) if n == k * ds(n)]
choices = [108, 117, 144, 156, 216]
assert sol(12) == [108] and choices.index(108) == 0
assert ds(312) == 6 and 12 * 6 == 72
for n in range(1, 1000):
    assert (n % 3 == 0) == (ds(n) % 3 == 0) and (n % 9 == 0) == (ds(n) % 9 == 0)
for k, m in ((12, 36), (15, 45)):
    assert k % 3 == 0 and m % 9 == 0 and all(k * s % m == 0 for s in range(3, 28, 3))
assert [s for s in range(1, 28) if s % 9 == 0] == [9, 18, 27] and max(ds(n) for n in range(100, 1000)) == 27
assert [(12 * s, ds(12 * s)) for s in (27, 18, 9)] == [(324, 9), (216, 9), (108, 9)]
# solution 2: 88a = 2b + 11c
D = range(10)
for a in range(1, 10):
    for b in D:
        for c in D: assert (100*a + 10*b + c == 12*(a + b + c)) == (88*a == 2*b + 11*c)
assert [(a, b, c) for a in range(1, 10) for b in D for c in D if 88*a == 2*b + 11*c] == [(1, 0, 8)]
assert 2*9 == 18 and 11*9 == 99 and 18 + 99 == 117 and 88*2 == 176 > 117
assert all(88*a >= 176 for a in range(2, 10))
assert 11*9 > 88 and 88 - 11*8 == 0 and 88 - 11*7 == 11 and (88 - 11*6) / 2 == 11
assert all((88 - 11*c) / 2 > 11 for c in range(6))
# traps
assert [ds(c) for c in choices] == [9, 9, 9, 12, 9]
assert 12 * 12 == 144 != 156 and 12 * 18 == 216 and 13 * ds(117) == 117
# variant
assert sol(15) == [135] and [(15*s, ds(15*s)) for s in (9, 18, 27)] == [(135, 9), (270, 9), (405, 9)]
print("OK 108, variant 135")
