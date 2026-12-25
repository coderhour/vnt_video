"""1,3,3,3,5,5,5,5,5,...: sum of the first 100 (amc8 arithmetic c1-915). Every number the narration says."""
from itertools import accumulate
L = [k for k in range(1, 60, 2) for _ in range(k)]
CH = [969, 1000, 1330, 1771, 2000]
assert sum(L[:100]) == 1330 == CH[2] and L[:9] == [1, 3, 3, 3, 5, 5, 5, 5, 5] and L[9:25] == [7] * 7 + [9] * 9
# solution 1
odd = list(range(1, 20, 2))
assert list(accumulate(odd)) == [n * n for n in range(1, 11)] and len(odd) == 10 and L[99] == 19 and L[100] == 21
sq = [k * k for k in odd]
assert sq[:5] == [1, 9, 25, 49, 81] and sq[5:] == [121, 169, 225, 289, 361] and sum(sq[:5]) == 165 and sum(sq[5:]) == 1165 and sum(sq) == 1330
# solution 2
pairs = [(10 - d, 10 + d) for d in (1, 3, 5, 7, 9)]
assert sorted(sum(pairs, ())) == odd and all(a * a + b * b == 200 + 2 * (b - 10) ** 2 for a, b in pairs)
assert 7 * 7 + 13 * 13 == 49 + 169 == 218 == 200 + 2 * 9 and 100 - 60 + 9 == 49 and 100 + 60 + 9 == 169
assert 5 * 200 == 1000 and 2 * sum(d * d for d in (1, 3, 5, 7, 9)) == 2 * 165 == 330
# traps
assert sum(L[:81]) == 969 == CH[0] and L[80] == 17 and L[81] == 19                    # A: nine groups
assert 100 * (1 + 19) // 2 == 1000 == CH[1] and sum(L[:100]) / 100 > 10               # B
assert sum(L[:121]) == 1771 == CH[3] and L[120] == 21 and L[121] == 23                # D: eleven groups
assert 100 * max(L[:100]) == 1900 < CH[4]                                     # E
# variant
E = [k for k in range(2, 30, 2) for _ in range(k)]
assert list(accumulate(range(2, 11, 2))) == [2, 6, 12, 20, 30] and list(accumulate(k * k for k in range(2, 11, 2))) == [4, 20, 56, 120, 220]
assert sum(E[:30]) == 220 and E[29] == 10 and E[30] == 12
print('ok: 1330 (C); variant 220')
