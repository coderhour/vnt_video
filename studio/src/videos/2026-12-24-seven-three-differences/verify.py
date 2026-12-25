"""amc_practice_amc8_mock_test_template:c3-158: 7, 3, then |difference of the last two|. Sum of the first 50?"""
CHOICES = [33, 42, 50, 58, 64]
def seq(a, b, n):
    s = [a, b]
    while len(s) < n: s.append(abs(s[-1] - s[-2]))
    return s[:n]
L = seq(7, 3, 50)
assert L[:6] == [7, 3, 4, 1, 3, 2] and CHOICES.index(sum(L)) == 2
# Solution 1
start, rest = L[:8], L[8:]
assert start == [7, 3, 4, 1, 3, 2, 1, 1] and L[6:12] == [1, 1, 0, 1, 1, 0]
assert 7 + 3 + 4 == 14 and sum(L[3:8]) == 8 and len(L[3:8]) == 5 and sum(start) == 22
assert len(rest) == 50 - 8 == 42 and divmod(42, 3) == (14, 0) and rest == [0, 1, 1] * 14 and sum(rest) == 14 * 2 == 28 and 22 + 28 == 50
# Solution 2: against fifty ones
assert sum(x - 1 for x in start) == 22 - 8 == 14 and rest.count(0) == 14 and all(x in (0, 1) for x in rest)
assert L.count(1) > 25                                              # "most of the numbers are the same"
# Traps
naive = ([0, 1, 1] * 17)[:50]
assert sum(naive) == CHOICES[0] == 16 * 2 + 1 and naive[48:] == [0, 1] and 16 * 3 == 48
assert len(rest) == CHOICES[1]
assert CHOICES[3] - 22 == 36 == 18 * 2 and 18 * 3 == 54 > 42
assert 22 + 42 == CHOICES[4]
# Variant: 5, 2, first 40
M = seq(5, 2, 40)
assert M[:7] == [5, 2, 3, 1, 2, 1, 1] and sum(M[:7]) == 15 and M[7:] == [0, 1, 1] * 11 and 40 - 7 == 33 == 11 * 3
assert sum(M) == 15 + 22 == 37 and 37 not in CHOICES
for a in range(41):
    for b in range(41):                                             # recap: any two whole numbers end in a loop x, x, 0
        t = seq(a, b, 200); assert t[-3:] == t[-6:-3] and sorted(t[-3:])[0] == 0
print("answer", sum(L), "C | variant", sum(M))
