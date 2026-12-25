"""c1-595: N%3=2, 2N%5=1, 3N%7=2, smallest N. Variant: N%3=0, 2N%5=3, 3N%7=5."""
CH = [17, 23, 38, 73, 108]; IDX = 2
fit = [n for n in range(1, 1000) if n % 3 == 2 and 2*n % 5 == 1 and 3*n % 7 == 2]
ans = fit[0]; assert ans == CH[IDX] == 38
assert 11 == 2*5 + 1
# solution 1: leftover tables as spoken
assert [2*r for r in range(5)] == [0, 2, 4, 6, 8] and [2*r % 5 for r in range(5)] == [0, 2, 4, 1, 3]
assert [r for r in range(5) if 2*r % 5 == 1] == [3]
assert [3*r for r in range(7)] == [0, 3, 6, 9, 12, 15, 18] and [3*r % 7 for r in range(7)] == [0, 3, 6, 2, 5, 1, 4]
assert [r for r in range(7) if 3*r % 7 == 2] == [3]
L = [n for n in range(1, 1000) if 2*n % 5 == 1 and 3*n % 7 == 2]
assert L[:4] == [3, 3+35, 3+2*35, 108] and all((n-3) % 35 == 0 for n in L)
assert 3 % 3 == 0 and 3 + 35 == 36 + 2 and 36 % 3 == 0
# solution 2
assert {2*n % 10 for n in range(1, 200) if 2*n % 5 == 1} == {6} and {m % 10 for m in range(200) if m % 5 == 1} == {1, 6}
assert {n % 10 for n in range(1, 200) if 2*n % 5 == 1} == {3, 8}
M = [n for n in range(1, 200) if n % 10 in (3, 8) and n % 3 == 2]
assert M[:3] == [8, 23, 38] and all(b-a == 15 for a, b in zip(M, M[1:]))
assert 3*8 == 24 and 24 % 7 == 3 and 3*23 == 69 and 69 % 7 == 6 and 3*38 == 114 == 112 + 2 and 112 % 7 == 0
assert [n for n in range(1, 16) if n % 10 in (3, 8)] == [3, 8, 13] and [n % 3 for n in (3, 8, 13)] == [0, 2, 1]
# traps
assert next(n for n in range(1, 200) if n % 3 == 2 and 2*n % 5 == 1 and n % 7 == 2) == CH[1]
assert 17 % 3 == 2 and 3*17 % 7 == 2 and 2*17 == 34 and 34 % 5 == 4
assert L[2] == CH[3] and 73 % 3 == 1 and L[3] == CH[4] and 108 % 3 == 0
# variant
v = [n for n in range(1, 1000) if n % 3 == 0 and 2*n % 5 == 3 and 3*n % 7 == 5][0]
assert [r for r in range(5) if 2*r % 5 == 3] == [4] and [r for r in range(7) if 3*r % 7 == 5] == [4]
assert v == 39 == 4 + 35 and 4 % 3 and 2*v == 78 and 78 % 5 == 3 and 3*v == 117 and 117 % 7 == 5
print('answer', ans, 'variant', v)
