"""2026-12-24-climbing-digits-to-999 (amc_practice_amc8_mixed_template:c1-439): numbers 1..999 with digits getting bigger left to right."""
from itertools import combinations
from collections import Counter
choices = [84, 120, 128, 129, 130]; correct_index = 3
up = lambda n: all(a < b for a, b in zip(str(n), str(n)[1:]))
down = lambda n: all(a > b for a, b in zip(str(n), str(n)[1:]))
U = [n for n in range(1, 1000) if up(n)]; L = {k: [n for n in U if len(str(n)) == k] for k in (1, 2, 3)}
assert len(U) == 129 == choices[correct_index]
assert up(25) and not up(52) and down(52) and up(7) and up(48) and up(259) and not up(55)
# solution 1: rows by first digit
assert L[1] == list(range(1, 10))
r2 = Counter(n // 10 for n in L[2]); r3 = Counter(n // 100 for n in L[3])
assert [r2[d] for d in range(1, 9)] == [8, 7, 6, 5, 4, 3, 2, 1] and sum(r2.values()) == 36
assert [n for n in L[2] if n < 20] == list(range(12, 20)) and [n for n in L[2] if n >= 80] == [89]
rows = [r3[d] for d in range(1, 8)]
assert rows == [28, 21, 15, 10, 6, 3, 1] and sum(rows) == 84 and len(r3) == 7 and L[3][-1] == 789
assert all(r3[d] == sum(r2[e] for e in range(d + 1, 9)) for d in range(1, 8)) and sum(range(1, 8)) == 28
assert not any('0' in str(n) for n in U) and 9 + 36 + 84 == 129
# solution 2: sets of digits
for k in (1, 2, 3):
    assert sorted(int(''.join(map(str, c))) for c in combinations(range(1, 10), k)) == L[k]
assert 9 * 8 == 72 and 72 // 2 == 36 and 9 * 8 * 7 == 504 and 3 * 2 * 1 == 6 and 504 // 6 == 84
# traps
assert len(L[3]) == choices[0] and len(L[2]) + len(L[3]) == choices[1]
assert len([n for n in range(0, 1000) if up(n)]) == choices[4] and len(U) - 1 == choices[2]
# variant: digits get smaller
D = [n for n in range(1, 1000) if down(n)]; c = Counter(len(str(n)) for n in D)
assert (c[1], c[2], c[3]) == (9, 45, 120) == (9, 10 * 9 // 2, 10 * 9 * 8 // 6) and 10 * 9 * 8 == 720 and down(70)
for k in (2, 3):
    assert sorted(int(''.join(map(str, s[::-1]))) for s in combinations(range(10), k)) == [n for n in D if len(str(n)) == k]
assert len(D) == 174 == 9 + 45 + 120
print('ok', len(U), len(D))
