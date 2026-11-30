"""Verify 2026-11-29-step-lists-to-100 (amc_practice_amc8_arithmetic_template:c1-871).
Lists of whole numbers starting at 1, constant positive whole step d, length n >= 2, sum 100. Count them."""
from fractions import Fraction as F

CHOICES = [2, 3, 4, 5, 9]
CORRECT_INDEX = 1


def lists(total, start=1, dmin=1):
    """Brute force: every (n, d) with n >= 2 whose list sums to total."""
    out = []
    for n in range(2, total + 1):
        for d in range(dmin, total + 1):
            s = sum(start + i * d for i in range(n))
            if s == total:
                out.append((n, d))
            if s > total or d == 0 and n * start > total:
                break
    return out


main = lists(100)
assert main == [(2, 98), (4, 16), (10, 2)], main
assert len(main) == CHOICES[CORRECT_INDEX] == 3
assert [1 + i * 16 for i in range(4)] == [1, 17, 33, 49]
assert [1 + i * 2 for i in range(10)][-1] == 19 and [1, 99] == [1 + i * 98 for i in range(2)]

tri = lambda k: k * (k + 1) // 2  # 0 + 1 + ... + k

# sol1: four numbers = 4 ones + (0+1+2+3)=6 steps; 6 steps = 96; step 16
assert tri(3) == 6 and 100 - 4 == 96 and 96 // 6 == 16 and 96 % 6 == 0
# bound: 1+...+13 = 91, +14 -> 105 > 100; with step >= 1 the sum is >= 1+2+...+n
assert tri(13) == 91 and tri(14) == 105
assert all(sum(1 + i * d for i in range(n)) >= tri(n) for n in range(2, 20) for d in range(1, 10))
# table as spoken: n numbers -> (0+..+(n-1)) steps must make 100 - n
spoken = {2: (1, 98), 3: (3, 97), 4: (6, 96), 5: (10, 95), 6: (15, 94), 7: (21, 93), 8: (28, 92),
          9: (36, 91), 10: (45, 90), 11: (55, 89), 12: (66, 88), 13: (78, 87)}
for n, (steps, left) in spoken.items():
    assert tri(n - 1) == steps and 100 - n == left, n
works = [n for n, (s, l) in spoken.items() if l % s == 0]
assert works == [2, 4, 10] and 90 // 45 == 2 and 98 // 1 == 98

# sol2: forwards + backwards -> each column = first + last; 2 copies = 200; n * (first+last) = 200
for n, d in main:
    lst = [1 + i * d for i in range(n)]
    assert all(a + b == lst[0] + lst[-1] for a, b in zip(lst, reversed(lst)))
    assert n * (lst[0] + lst[-1]) == 200
factors_200 = [k for k in range(2, 201) if 200 % k == 0]
assert [k for k in factors_200 if k <= 13] == [2, 4, 5, 8, 10]
# first + last = 2 + step * (n - 1) gaps
assert 200 // 5 == 40 and 40 - 2 == 38 and F(38, 4) == F(19, 2)            # length 5: not whole (nine and a half)
assert 200 // 8 == 25 and 25 - 2 == 23 and F(23, 7).denominator == 7          # length 8: 23/7
assert [(200 // n - 2) // (n - 1) for n in (2, 4, 10)] == [98, 16, 2]

# traps (no choice_notes in the bank; all worded "That's what you'd get if you ...")
assert len([x for x in main if x != (2, 98)]) == 2                            # A: 2, left out 1 and 99
assert lists(100, dmin=0) == main + [(100, 0)] and len(lists(100, dmin=0)) == 4   # C: 4, step zero (100 ones)
assert sum([1] * 100) == 100
assert len([k for k in factors_200 if k <= 13]) == 5                          # D: 5, factors up to 13
# E: 9, every factor of 200 from 2 to 50 (i.e. first+last bigger than 2 -> step positive), step never checked whole
e = [k for k in factors_200 if 200 // k > 2]
assert e == [2, 4, 5, 8, 10, 20, 25, 40, 50] and len(e) == 9
assert F(200 // 20 - 2, 19) < 1                                               # twenty numbers: step under one (8/19)

# variant: total 120
var = lists(120)
assert var == [(2, 118), (3, 39), (8, 4), (15, 1)], var
assert len(var) == 4
assert 2 * 120 == 240 and tri(15) == 120 and tri(16) > 120 and 15 * 16 == 240
f240 = [k for k in range(2, 16) if 240 % k == 0]
assert f240 == [2, 3, 4, 5, 6, 8, 10, 12, 15]
bad = [k for k in f240 if (240 // k - 2) % (k - 1) != 0]
assert bad == [4, 5, 6, 10, 12]
assert [(240 // k - 2) // (k - 1) for k in (2, 3, 8, 15)] == [118, 39, 4, 1]
assert len(lists(120)) not in (3,)  # variant answer differs from the main answer

# off-scale: the pre-pause staircase figure must not show 3 bars or a step that matches a real list
print("all checks pass: answer", CHOICES[CORRECT_INDEX], "lists", main, "| variant", len(var), var)
