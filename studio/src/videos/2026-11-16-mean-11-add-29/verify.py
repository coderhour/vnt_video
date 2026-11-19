"""Verify c1-196: list of whole numbers, mean 11; add 29; new mean whole. How many new-mean values?"""
from fractions import Fraction
from itertools import combinations_with_replacement

CHOICES = [3, 4, 5, 6, 18]
CORRECT_INDEX = 2

def new_means(old_mean, added, max_n=2000):
    """n = length of the original list (n >= 1). Any n works (n copies of old_mean)."""
    out = {}
    for n in range(1, max_n + 1):
        m = Fraction(old_mean * n + added, n + 1)
        if m.denominator == 1:
            out.setdefault(int(m), []).append(n)
    return out

# Brute force 1: totals (the mean depends only on n, since the total is 11n).
means = new_means(11, 29)
print("new means -> list lengths n:", means)
assert sorted(means) == [12, 13, 14, 17, 20]
answer = len(means)
assert answer == 5 and CHOICES[CORRECT_INDEX] == answer

# Brute force 2: real lists of whole numbers (0..30) of length 1..4 with mean 11.
seen = set()
for n in range(1, 5):
    for lst in combinations_with_replacement(range(0, 31), n):
        if sum(lst) == 11 * n:
            m = Fraction(sum(lst) + 29, n + 1)
            if m.denominator == 1:
                seen.add((n, int(m)))
print("real small lists (n, new mean):", sorted(seen))
assert seen == {(1, 20), (2, 17)}  # n=1..4 only here; n=5 (mean 14) is past this range
# (n=3: 4 towers share 18 -> 4.5, n=4: 5 towers -> 3.6, not whole)
assert Fraction(18, 4) == Fraction(9, 2) and Fraction(18, 5).denominator != 1

# Solution 1 (sharing): 29 is 18 above the mean; n+1 towers share 18.
assert 29 - 11 == 18
divs18 = [d for d in range(1, 19) if 18 % d == 0]
assert divs18 == [1, 2, 3, 6, 9, 18]
table = {d: (18 // d, 11 + 18 // d) for d in divs18 if d >= 2}
print("towers -> (share, new mean):", table)
assert table == {2: (9, 20), 3: (6, 17), 6: (3, 14), 9: (2, 13), 18: (1, 12)}
# 2-number list -> 3 towers -> 6 each -> 17 ; 3-number list -> 4 towers -> 4.5 each
assert 18 / 3 == 6 and 11 + 6 == 17 and 18 / 4 == 4.5
# mean 12 really happens: seventeen 11s plus 29
assert Fraction(17 * 11 + 29, 18) == 12

# Solution 2 (algebra): (11n + 29)/(n + 1) = 11 + 18/(n + 1)
for n in range(1, 200):
    assert Fraction(11 * n + 29, n + 1) == 11 + Fraction(18, n + 1)
    assert 11 * n + 29 == 11 * (n + 1) + 18
assert [d for d in divs18 if d >= 2] == [2, 3, 6, 9, 18]

# Traps
assert len(divs18) == 6                                    # D: all six divisors incl. 1 (empty list)
assert len([d for d in divs18 if d >= 2 and d != 18]) == 4  # B: forgot 18
assert 29 - 11 == 18                                       # E: the gap itself
short = sorted({int(Fraction(11 * n + 29, n + 1)) for n in range(1, 6)
                if Fraction(11 * n + 29, n + 1).denominator == 1}, reverse=True)
assert short == [20, 17, 14] and len(short) == 3           # A: only lists of 1..5 numbers
assert 13 in means and 12 in means and means[13] == [8] and means[12] == [17]

# Variant: mean 10, add 2 -> new mean 10 - 8/(n+1); n+1 in {2,4,8} -> 6, 8, 9
v = new_means(10, 2)
print("variant means -> n:", v)
assert 10 - 2 == 8
assert sorted(v) == [6, 8, 9] and len(v) == 3
assert {k: v[k] for k in v} == {6: [1], 8: [3], 9: [7]}
for n in range(1, 200):
    assert Fraction(10 * n + 2, n + 1) == 10 - Fraction(8, n + 1)
assert (10 - 4, 10 - 2, 10 - 1) == (6, 8, 9)

print("OK: answer", answer, "= choice", "ABCDE"[CORRECT_INDEX], "; variant answer", len(v))
