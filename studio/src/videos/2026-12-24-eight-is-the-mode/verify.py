"""verify.py for 2026-12-24-eight-is-the-mode (amc_practice_amc8_mock_test_template:c2-122).
Six positive integers, mean 10, median 9, 8 strictly the most common. Largest possible number: 22 (index 2).
Variant: mean 15, median 13, mode 12 -> 36. Full enumeration of sorted lists."""
from collections import Counter
def lists(mean, med, mode):
    T, out = 6*mean, []
    for c in range(1, med + 1):
        d = 2*med - c
        for a in range(1, c + 1):
            for b in range(a, c + 1):
                r = T - a - b - c - d
                for e in range(d, r//2 + 1):
                    L = (a, b, c, d, e, r - e); k = Counter(L)
                    if k[mode] > max([v for n, v in k.items() if n != mode], default=0): out.append(L)
    return out
A = lists(10, 9, 8)
for L in A: assert sum(L) == 60 and L == tuple(sorted(L)) and (L[2] + L[3])/2 == 9
choices = [16, 21, 22, 23, 32]
best = max(L[5] for L in A)
assert best == choices[2] == 22 and [L for L in A if L[5] == 22] == [(1, 8, 8, 10, 11, 22)]
assert 6*10 == 60 and 2*9 == 18
# sol1: every valid list has seats 2,3,4 = 8,8,10; single 8 / 9,9 / far-apart middles fail
assert A and all(L[1:4] == (8, 8, 10) for L in A) and all(Counter(L)[8] >= 2 for L in A)
for c in range(1, 8): assert 18 - c >= 11            # seat 3 <= 7 -> seat 4 >= 11: no seat for 8
assert 1 + 8 + 8 + 10 + 11 == 38 and 60 - 38 == 22
three = [L for L in A if L[0] == 8]
assert 8*3 + 10*2 == 44 and 60 - 44 == 16 == max(L[5] for L in three) and (8, 8, 8, 10, 10, 16) in A
# sol2
assert 8 + 8 + 10 == 26 and 60 - 26 == 34
assert 34 - 32 == 2 < 10
assert 34 - 23 == 11 and [(a, e) for a in range(1, 9) for e in range(10, 24) if a + e == 11] == [(1, 10)]
assert 34 - 22 == 12 and 1 + 11 == 12 and sum((1, 8, 8, 10, 11, 22)) == 60
assert not [L for L in A if L[5] in (23, 32)]
# traps as spoken
t23 = (1, 8, 8, 10, 10, 23); assert sum(t23) == 60 and Counter(t23)[10] == Counter(t23)[8] == 2
t32 = (1, 1, 8, 8, 10, 32); assert sum(t32) == 60 and Counter(t32)[1] == Counter(t32)[8] == 2
assert t32[2] == t32[3] == 8 and (t23[2] + t23[3])/2 == 9   # 32 also breaks the median; 23 fails by the tie alone
t21 = (2, 8, 8, 10, 11, 21); assert sum(t21) == 60 and t21 in A
# variant
V = lists(15, 13, 12); vb = max(L[5] for L in V)
assert vb == 36 and [L for L in V if L[5] == 36] == [(1, 12, 12, 14, 15, 36)]
assert all(26 - c > 12 for c in range(1, 12))         # seat 3 <= 11 -> seat 4 > 12: no seat for 12
assert 6*15 == 90 and 2*13 == 26 == 12 + 14 and 1 + 12 + 12 + 14 + 15 == 54 and 90 - 54 == 36
assert all(L[1:4] == (12, 12, 14) for L in V)
assert 12*3 + 14*2 == 64 > 54 and max(L[5] for L in V if L[0] == 12) == 90 - 64 == 26
print("OK: answer 22 (C), variant 36;", len(A), len(V), "lists")
