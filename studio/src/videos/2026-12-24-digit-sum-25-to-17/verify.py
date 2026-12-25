"""Verify 2026-12-24-digit-sum-25-to-17 (amc_practice_amc8_number_theory_template:c1-694).
Four-digit n with S(n) = 25 and S(n+1) = 17."""
CHOICES = [52, 59, 62, 66, 69]
CORRECT_INDEX = 1
S = lambda n: sum(map(int, str(n)))
hits = [n for n in range(1000, 10000) if S(n) == 25 and S(n + 1) == 17]
assert len(hits) == 59 == CHOICES[CORRECT_INDEX]

# Exploring (same examples as the parent)
assert (S(23), S(24)) == (5, 6) and (S(29), S(30)) == (11, 3) and 11 - 3 == 8 == 9 - 1
assert (S(99), S(100)) == (18, 1) and 18 - 1 == 17
def nines(n):
    k = 0
    while n % 10 == 9: k, n = k + 1, n // 10
    return k
assert all(S(n) - S(n + 1) == 9 * nines(n) - 1 for n in range(1, 100000))
assert 25 - 17 == 8
assert hits == [n for n in range(1000, 10000) if S(n) == 25 and n % 10 == 9 and n % 100 != 99]

# Solution 1: by first digit
assert 25 - 9 == 16 and all(sum(map(int, str(n // 10))) == 16 for n in hits)
by = {a: sorted((n // 100 % 10, n // 10 % 10) for n in hits if n // 1000 == a) for a in range(1, 10)}
assert by[1] == [(7, 8), (8, 7), (9, 6)] and 16 - 1 == 15 == 6 + 9   # 6 and 9 is out
assert sorted(c for _, c in by[2]) == [5, 6, 7, 8] and 16 - 2 == 14
assert [len(by[a]) for a in range(1, 8)] == [3, 4, 5, 6, 7, 8, 9]
assert len(by[8]) == 9 and sorted(c for _, c in by[8]) == list(range(9))
assert len(by[9]) == 8 and sorted(c for _, c in by[9]) == list(range(8))
assert sum(range(3, 10)) == 42 and 42 + 9 + 8 == 59

# Solution 2: any third digit, then remove
allc = [n for n in range(1000, 10000) if S(n) == 25 and n % 10 == 9]
cnt = [sum(n // 1000 == a for n in allc) for a in range(1, 10)]
assert cnt == [4, 5, 6, 7, 8, 9, 10, 9, 8] and sum(cnt[:7]) == 49 and len(allc) == 66
out = [n for n in allc if n % 100 == 99]
assert 16 - 9 == 7 and len(out) == 7 and all(n // 1000 + n // 100 % 10 == 7 for n in out)
assert [n // 1000 for n in out] == list(range(1, 8)) and all(S(n) - S(n + 1) >= 17 for n in out)
assert 66 - 7 == 59

# Traps as spoken
assert len(allc) == 66 == CHOICES[3]                                      # D: 99 endings kept
assert S(1699) == 25 and S(1700) == 8
zero = [(b, c) for b in range(10) for c in range(10) if b + c == 16]
assert sorted(zero) == [(7, 9), (8, 8), (9, 7)] and 66 + 3 == 69 == CHOICES[4]   # E: first digit zero too
assert int("0889") == 889 < 1000
assert 69 - 7 == 62 == CHOICES[2]                                         # C: zero first digit kept, seven removed
assert 66 - 7 - 7 == 52 == CHOICES[0]                                     # A: seven removed twice

# Variant: three-digit, 19 -> 11
v = [n for n in range(100, 1000) if S(n) == 19 and S(n + 1) == 11]
assert v == [289, 379, 469, 559, 649, 739, 829, 919] and len(v) == 8
assert 19 - 11 == 8 and 19 - 9 == 10
assert len([a for a in range(1, 10) if 0 <= 10 - a <= 9]) == 9 and S(199) == 19
print("answer 59 (B), variant 8: all checks pass")
