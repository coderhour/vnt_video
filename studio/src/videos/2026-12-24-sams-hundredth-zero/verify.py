"""First number that brings the count of digit 0 to 100 (amc8 counting c1-174). Every number the narration says."""
z = lambda a, b: sum(str(n).count('0') for n in range(a, b + 1))
first = lambda k, f=lambda n: str(n).count('0'): next(n for n in range(1, 2000) if sum(map(f, range(1, n + 1))) >= k)

CH = [500, 505, 509, 510, 550]
assert first(100) == 509 == CH[2] and z(1, 509) == 100
assert str(70).count('0') == 1 and str(200).count('0') == 2
# solution 1
assert [n for n in range(1, 100) if '0' in str(n)] == list(range(10, 100, 10)) and z(1, 99) == 9
assert [n for n in range(100, 200) if n % 10 == 0] == list(range(100, 191, 10)) and len(range(100, 191, 10)) == 10
assert [n for n in range(100, 200) if n // 10 % 10 == 0] == list(range(100, 110))
assert all(z(100 * h, 100 * h + 99) == 20 for h in range(1, 5)) and z(1, 499) == 9 + 4 * 20 == 89
assert 100 - 89 == 11 and z(1, 500) == 91 and all(str(n).count('0') == 1 for n in range(501, 510))
# solution 2
assert sum(n % 10 == 0 for n in range(1, 510)) == 50
T = [n for n in range(100, 510) if n // 10 % 10 == 0]
assert T == [100 * h + k for h in range(1, 6) for k in range(10)] and len(T) == 50 and '0' in '509'
# traps
assert 100 // z(100, 199) * 100 == 500 == CH[0] and z(1, 99) == 9 and z(1, 500) == 91   # A: 20 zeros per hundred -> 5 hundreds
assert all(str(n)[0] != '0' for n in range(1, 510))
assert first(100, lambda n: 2 if n > 500 else str(n).count('0')) == 505 and z(1, 505) == 96 and '501'.count('0') == 1
assert first(100, lambda n: 1 if n == 500 else str(n).count('0')) == 510     # D
assert z(1, 550) == 105                                                      # E
# variant: 65
assert z(1, 299) == 9 + 20 + 20 == 49 and z(1, 300) == 51 and z(1, 309) == 60 and first(65) == 350
assert [n for n in range(310, 400) if '0' in str(n)] == list(range(310, 400, 10)) and z(1, 340) == 64 and str(350).count('0') == 1
print('ok: 509 (C); variant 350')
