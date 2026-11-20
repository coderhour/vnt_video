"""Verify 2026-11-19-ht-th-switches (amc_practice_amc8_counting_template:c1-921).

A fair coin is flipped 7 times. Count HT places and TH places (adjacent).
P(the two counts are equal)? Choices 1/4, 3/8, 1/2, 5/8, 3/4; correct_index 2 (1/2).
Brute force over all rows, plus every number the script says.
"""
from fractions import Fraction as F
from itertools import product
from collections import Counter

CHOICES = [F(1, 4), F(3, 8), F(1, 2), F(5, 8), F(3, 4)]
CORRECT_INDEX = 2


def rows(n):
    return [''.join(r) for r in product('HT', repeat=n)]


def ht(s):
    return sum(1 for i in range(len(s) - 1) if s[i:i + 2] == 'HT')


def th(s):
    return sum(1 for i in range(len(s) - 1) if s[i:i + 2] == 'TH')


def switches(s):
    return ht(s) + th(s)


def equal(s):
    return ht(s) == th(s)


R7 = rows(7)
R4 = rows(4)

# --- the answer -----------------------------------------------------------
assert len(R7) == 128
eq7 = [s for s in R7 if equal(s)]
assert len(eq7) == 64
ans = F(len(eq7), len(R7))
assert ans == F(1, 2) == CHOICES[CORRECT_INDEX]

# --- hook: the two counts are never more than one apart ------------------
assert max(abs(ht(s) - th(s)) for s in R7) == 1
# (and for every length 1..12, so the recap claim is true in general)
for n in range(1, 13):
    assert max(abs(ht(s) - th(s)) for s in rows(n)) <= 1

# --- asked: example row HHTHTTT has 2 HT and 1 TH ------------------------
assert ht('HHTHTTT') == 2 and th('HHTHTTT') == 1 and switches('HHTHTTT') == 3

# --- solution 1: doubling chain, 4-flip list ------------------------------
assert [2 ** k for k in range(1, 8)] == [2, 4, 8, 16, 32, 64, 128]
assert len(R4) == 16
eq4 = [s for s in R4 if equal(s)]
assert len(eq4) == 8 and F(8, 16) == F(1, 2)
assert all(s[0] == s[-1] for s in eq4)
assert set(eq4) == {s for s in R4 if s[0] == s[-1]}
print('4-flip equal rows:', eq4)
# switches take turns: in every row, the switch types alternate
for n in range(2, 11):
    for s in rows(n):
        kinds = [s[i:i + 2] for i in range(n - 1) if s[i] != s[i + 1]]
        assert all(kinds[i] != kinds[i + 1] for i in range(len(kinds) - 1))
        # equal counts <=> even number of switches <=> ends match
        assert equal(s) == (switches(s) % 2 == 0) == (s[0] == s[-1])
# 7 flips: last flip matches first with chance 1/2
assert F(sum(1 for s in R7 if s[0] == s[-1]), 128) == F(1, 2)

# --- solution 2: change only the last flip -> pairs up rows ---------------
def flip_last(s):
    return s[:-1] + ('T' if s[-1] == 'H' else 'H')

for s in R7:
    assert equal(s) != equal(flip_last(s))
    assert flip_last(flip_last(s)) == s
assert 128 // 2 == 64  # sixty-four pairs, one equal row in each

# switch-count distribution (for reference / any on-screen table)
dist = Counter(switches(s) for s in R7)
assert dict(dist) == {0: 2, 1: 12, 2: 30, 3: 40, 4: 30, 5: 12, 6: 2}

# --- traps (each story reproduces its choice exactly) ---------------------
# A 1/4: keep only rows that start AND end with heads.
start_h = [s for s in R7 if s[0] == 'H']
assert len(start_h) == 64
hh = [s for s in start_h if s[-1] == 'H']
assert len(hh) == 32 and F(32, 128) == CHOICES[0] == F(1, 4)

# E 3/4: throw out only rows that start heads and end tails.
ht_ends = [s for s in R7 if s[0] == 'H' and s[-1] == 'T']
assert len(ht_ends) == 32
assert 128 - 32 == 96 and F(96, 128) == CHOICES[4] == F(3, 4)
# ...but tails-to-heads rows fail too:
assert all(not equal(s) for s in R7 if s[0] == 'T' and s[-1] == 'H')

# B 3/8: 4-flip list, throw out all heads and all tails (zero = zero).
b_rows = [s for s in eq4 if s not in ('HHHH', 'TTTT')]
assert len(b_rows) == 6 and F(6, 16) == CHOICES[1] == F(3, 8)
assert equal('HHHH') and equal('TTTT')

# D 5/8: 4-flip list, think only one-switch rows fail.
one_sw = [s for s in R4 if switches(s) == 1]
assert len(one_sw) == 6 and 3 * 2 == 6  # three gaps, start H or T
assert 16 - 6 == 10 and F(10, 16) == CHOICES[3] == F(5, 8)
assert switches('HTHT') == 3 and not equal('HTHT')
assert switches('THTH') == 3 and not equal('THTH')

# no trap story lands on the right answer, and they're all different
assert len({F(1, 4), F(3, 8), F(5, 8), F(3, 4)}) == 4

# --- variant: 8 flips, counts equal AND each count at least two ------------
from math import comb
R8 = rows(8)
assert len(R8) == 256
var = [s for s in R8 if equal(s) and ht(s) >= 2 and th(s) >= 2]
eq8 = [s for s in R8 if equal(s)]
assert len(eq8) == 128 and all(s[0] == s[-1] for s in eq8)
zero = [s for s in eq8 if switches(s) == 0]
two = [s for s in eq8 if switches(s) == 2]
assert len(zero) == 2 and len(two) == 42 == comb(7, 2) * 2
# equal counts => even switches; 0 or 2 switches => some count below 2
assert all(switches(s) % 2 == 0 for s in eq8)
assert len(var) == 128 - 2 - 42 == 84
assert set(eq8) - set(var) == set(zero) | set(two)
var_ans = F(84, 256)
assert var_ans == F(21, 64)
assert var_ans not in CHOICES  # not one of the five choices

# off-scale: nothing in this problem is a measurable figure (N/A).
print('answer', ans, '-> choice', 'ABCDE'[CORRECT_INDEX])
print('variant', var_ans)
print('all checks passed')
