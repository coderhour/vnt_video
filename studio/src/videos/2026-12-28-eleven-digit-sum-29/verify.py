"""verify.py for 2026-12-28-eleven-digit-sum-29
Question amc_practice_amc10_mixed_template:c1-178: smallest positive multiple of 11 with digit sum 29.
Choices 2999, 19919, 20999, 29909, 90992; correct_index 2 (20999). Variant: digit sum 30 -> 6699.
"""
import json
from pathlib import Path

nar = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 58


def teams(n):  # (odd-place sum, even-place sum), places counted from the right
    d = [int(c) for c in str(n)][::-1]
    return sum(d[0::2]), sum(d[1::2])


def smallest(total, step=11):
    return next(n for n in range(step, 10 ** 6, step) if sum(teams(n)) == total)


for n in range(1, 200000):  # the test for 11, exactly as stated
    o, e = teams(n)
    assert (n % 11 == 0) == ((o - e) % 11 == 0)
assert teams(121) == (2, 2) and 121 == 11 * 11

choices = [2999, 19919, 20999, 29909, 90992]
ANS = smallest(29)
assert ANS == choices[2] == 20999 == 11 * 1909

# Solution 1: sums (a, b) with a + b = 29 and a difference divisible by 11
assert [(a, 29 - a) for a in range(30) if (2 * a - 29) % 11 == 0] == [(9, 20), (20, 9)]
assert all(abs(2 * a - 29) % 2 == 1 and abs(2 * a - 29) <= 29 for a in range(30))
assert 29 - 11 == 18 and 18 / 2 == 9 and 9 + 11 == 20 and 2 * 9 == 18 < 20 <= 3 * 9
assert 20 - 1 == 19 > 18 and 20 - 2 == 18
assert teams(ANS) == (20, 9)
assert not any(sum(teams(n)) == 29 for n in range(11, 10 ** 4, 11))  # four digits can't work

# Solution 2: cuts from all nines
assert 3 * 9 == 27 < 29 and 4 * 9 - 29 == 7 and 5 * 9 - 29 == 16
assert teams(9999) == (18, 18) and teams(99999) == (27, 18)
four = {o - e for n in range(1000, 10000) if sum(teams(n)) == 29 for o, e in [teams(n)]}
assert all(x % 2 and abs(x) <= 7 for x in four)
five = {o - e for n in range(10000, 100000) if sum(teams(n)) == 29 for o, e in [teams(n)]}
assert all(x % 2 for x in five) and [x for x in five if x % 11 == 0] == [11]
assert 9 - -11 == 20 > 16 and 33 - 9 == 24 > 16
assert [(ev, 16 - ev) for ev in range(17) if 9 + ev - (16 - ev) == 11] == [(9, 7)]
assert (9 - 7, 9 - 9) == (2, 0)

# Traps
assert next(n for n in range(1, 10 ** 5) if sum(teams(n)) == 29) == 2999
assert teams(2999) == (18, 11) and 18 - 11 == 7
assert teams(19919) == (19, 10) and 19 - 10 == 9
for c in (29909, 90992):
    assert teams(c) == (20, 9) and c % 11 == 0 and c > ANS
assert str(29909)[1] == '9' and str(ANS)[1] == '0' and str(90992)[-1] == '2'
assert [c for c in choices if c % 11 == 0 and sum(teams(c)) == 29] == [20999, 29909, 90992]

# Variant
V = smallest(30)
assert V == 6699 and teams(V) == (15, 15)
assert sorted({abs(2 * a - 30) for a in range(31) if (2 * a - 30) % 11 == 0}) == [0, 22]
assert (26 + 4, 26 - 4) == (30, 22) and 2 * 9 < 26 <= 3 * 9 and 27 < 30 and 15 - 9 == 6

assert 'Twenty thousand nine hundred ninety-nine!' in lines and 'Six thousand six hundred ninety-nine!' in lines
print('OK: answer 20999 (choice C), variant 6699,', len(lines), 'lines')
