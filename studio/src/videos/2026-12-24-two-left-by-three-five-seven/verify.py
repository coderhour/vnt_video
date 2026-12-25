"""c1-593: smallest positive multiple of 11 leaving 2 by 3, 5, 7. Variant: multiple of 7 leaving 1 by 3, 4, 5."""
CH = [107, 317, 632, 737, 1157]; IDX = 3
ans = next(n for n in range(11, 5000, 11) if n % 3 == n % 5 == n % 7 == 2)
assert ans == CH[IDX] == 737
assert 17 == 15 + 2 and 17 % 3 == 17 % 5 == 2
# solution 1
L = [n for n in range(1, 2000) if n % 3 == n % 5 == n % 7 == 2]
assert L[:3] == [2, 107, 212] and all((n-2) % 105 == 0 for n in L) and 3*5*7 == 105 == 99 + 6
rem = [n % 11 for n in L[:8]]; assert rem == [2, 8, 3, 9, 4, 10, 5, 0]
assert rem.index(0) == 7 and 2+6 == 8 and 8+6 == 14 == 11+3 and 5+6 == 11 and 7*105 == 735 and 735 + 2 == ans
# solution 2
assert [(c-2) // 105 for c in CH] == [1, 3, 6, 7, 11] and all((c-2) % 105 == 0 for c in CH)
alt = lambda n: n//100 - n//10 % 10 + n % 10
assert all((n - alt(n)) % 11 == 0 for n in range(100, 1000))
assert [alt(c) for c in CH[:4]] == [8, 9, 5, 11] and 11*67 == ans and min(c for c in CH if c % 11 == 0) == ans
# traps
assert [c % 11 for c in CH] == [8, 9, 5, 0, 2] and {107, 317, 632} <= set(L) and 3*5*7*11 + 2 == 1157
# variant
v = next(n for n in range(7, 5000, 7) if n % 3 == n % 4 == n % 5 == 1); assert v == 301 == 7*43
W = [n for n in range(1, 400) if n % 3 == n % 4 == n % 5 == 1]
assert W[:3] == [1, 61, 121] and W[5] == v and 60 == 56 + 4 and [n % 7 for n in W[:6]] == [1, 5, 2, 6, 3, 0] and 5*60 == 300
print('answer', ans, 'variant', v)
