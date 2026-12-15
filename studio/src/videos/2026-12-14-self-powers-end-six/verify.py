"""Verify 2026-12-14-self-powers-end-six (amc_practice_amc8_mixed_template:c1-346).
For how many n in 1..50 does n^n have units digit 6?  Choices 10,12,13,15,20, correct_index 3 (15)."""

def ud(n, e=None):
    return pow(n, n if e is None else e, 10)

N = range(1, 51)
good = [n for n in N if ud(n) == 6]
assert len(good) == 15
choices = [10, 12, 13, 15, 20]
assert choices[3] == len(good)
print("answer", len(good), good)

# asked: size of fifty to the fiftieth
assert len(str(50 ** 50)) == 85

# sol1: odd n never; ending 0 never
assert all(ud(n) % 2 == 1 for n in N if n % 2)
assert all(ud(n) == 0 for n in N if n % 10 == 0)
# 6 * 6 = 36; every power of a number ending in 6 ends in 6
assert 6 * 6 == 36 and all(pow(6, e, 10) == 6 for e in range(1, 60))
assert pow(16, 7, 10) == pow(6, 7, 10)  # sixteen to any power ends like six
six = [n for n in good if n % 10 == 6]; assert six == [6, 16, 26, 36, 46]
# fours: 4,6,4,6
assert [pow(4, e, 10) for e in range(1, 5)] == [4, 6, 4, 6]
four = [n for n in good if n % 10 == 4]; assert four == [4, 14, 24, 34, 44]
assert all(n % 2 == 0 for n in [4, 14, 24, 34, 44])
# twos: 2,4,8,6 ; need multiple of 4
assert [pow(2, e, 10) for e in range(1, 6)] == [2, 4, 8, 6, 2]
two = [n for n in good if n % 10 == 2]; assert two == [12, 32]
assert [n % 4 for n in (2, 22, 42)] == [2, 2, 2] and [n % 4 for n in (12, 32)] == [0, 0]
# eights: 8,4,2,6
assert [pow(8, e, 10) for e in range(1, 5)] == [8, 4, 2, 6]
eight = [n for n in good if n % 10 == 8]; assert eight == [8, 28, 48]
assert [n % 4 for n in (8, 28, 48)] == [0, 0, 0] and [n % 4 for n in (18, 38)] == [2, 2]
assert 5 + 5 + 2 + 3 == 15

# sol2: even non-multiple-of-10, fourth power ends in 6
assert all(pow(d, 4, 10) == 6 for d in (2, 4, 6, 8))
assert 2 ** 4 == 16 and 8 ** 4 == 4096
m4 = [n for n in N if n % 4 == 0]; assert len(m4) == 12
m4ok = [n for n in m4 if n % 10]; assert len(m4ok) == 10 and set(m4) - set(m4ok) == {20, 40}
assert all(ud(n) == 6 for n in m4ok)
# n = 2 mod 4: n^n ends like n^2 (6 * even digit keeps the digit)
assert all((6 * d) % 10 == d for d in (0, 2, 4, 6, 8))
r2 = [n for n in N if n % 4 == 2]
assert all(ud(n) == pow(n, 2, 10) for n in r2)
assert [d for d in range(10) if d * d % 10 == 6] == [4, 6]
r2ok = [n for n in r2 if n % 10 in (4, 6)]; assert r2ok == [6, 14, 26, 34, 46]
# spoken: the other evens are 2 more than a multiple of 4; set aside 10, 30, 50 (they end in zero)
assert [n for n in r2 if n % 10 == 0] == [10, 30, 50] and all(ud(n) == 0 for n in (10, 30, 50))
assert all(ud(n) == pow(n, 2, 10) for n in r2 if n % 10)  # the rest end like n squared
assert sorted(set(range(2, 51, 2)) - set(m4) - set(r2)) == []  # evens = multiples of 4 + (2 mod 4)
assert len(m4ok) + len(r2ok) == 15 and sorted(m4ok + r2ok) == good

# traps (as spoken)
assert len(good) - len(six) == 10                          # A: leave out the sixes
assert len([n for n in N if n % 10 in (2, 4, 6, 8)]) == 20  # E: every n ending 2,4,6,8
assert ud(22) == 4                                          # twenty-two to the twenty-second ends in four
assert len(good) - len(two) == 13                           # C: skip 12 and 32
assert len(good) - len(eight) == 12                         # B: skip the three eights

# variant: 1..60, units digit 4
V = range(1, 61)
v = [n for n in V if ud(n) == 4]
assert v == [2, 18, 22, 38, 42, 58] and len(v) == 6
assert all(ud(n) == 6 for n in V if n % 10 == 4)  # ending in four -> six
assert [n for n in V if n % 10 == 2 and n % 4 == 2] == [2, 22, 42]
assert [n for n in V if n % 10 == 8 and n % 4 == 2] == [18, 38, 58]
assert pow(2, 2, 10) == 4 and pow(8, 2, 10) == 4
assert all(pow(n, n, 10) == 0 for n in V if n % 10 == 0) and all(pow(n, n, 10) == 6 for n in V if n % 10 == 6)
assert all(pow(n, n, 10) % 2 == 1 for n in V if n % 2)
assert 3 + 3 == 6
print("variant", len(v), v)
print("all checks pass")
