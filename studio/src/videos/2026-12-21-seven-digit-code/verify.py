"""Checks for 2026-12-21-seven-digit-code (amc_practice_amc10_mixed_template:c4-100).

7-digit strings over {1,2,3,4}, no two equal neighbours, all four digits used. Answer 2160 (choice C).
Run: python3 verify.py
"""
from itertools import product, combinations
from collections import Counter

DIGITS = (1, 2, 3, 4)


def strings(n, digits=DIGITS):
    return [s for s in product(digits, repeat=n) if all(s[i] != s[i + 1] for i in range(n - 1))]


def brute(n, k=4):
    return sum(len(set(s)) == k for s in strings(n, tuple(range(1, k + 1))))


# --- main question: brute force
S7 = strings(7)
assert len(S7) == 4 * 3**6 == 2916                       # step 1: no-equal-neighbours, any digits
by_used = Counter(len(set(s)) for s in S7)
assert by_used == {4: 2160, 3: 744, 2: 12}               # buckets by exactly how many digits are used
ANSWER = by_used[4]
assert ANSWER == 2160

# --- Solution 1: sort the bad strings into buckets
assert all(len(set(s)) > 1 for s in S7)                   # one digit only: impossible (equal neighbours)
two = [s for s in S7 if len(set(s)) == 2]
assert all(all(s[i] == s[i + 2] for i in range(5)) for s in two)   # two digits -> must alternate
assert len(two) == 6 * 2 == 12                            # 6 pairs, start with either digit
with_123 = strings(7, (1, 2, 3))
assert len(with_123) == 3 * 2**6 == 192                   # only digits 1,2,3 allowed
assert sum(len(set(s)) == 2 for s in with_123) == 3 * 2 == 6   # those using only two of 1,2,3
assert sum(len(set(s)) == 3 for s in with_123) == 192 - 6 == 186
assert 4 * 186 == 744 == by_used[3]                       # 4 ways to choose the missing digit
assert 2916 - 744 - 12 == ANSWER

# --- Solution 2: inclusion-exclusion over the missing digits
def missing(s, ds):
    return all(d not in s for d in ds)

for d in DIGITS:
    assert sum(missing(s, (d,)) for s in S7) == 192
for pair in combinations(DIGITS, 2):
    assert sum(missing(s, pair) for s in S7) == 2
for triple in combinations(DIGITS, 3):
    assert sum(missing(s, triple) for s in S7) == 0      # one digit 7 times has equal neighbours
# each two-digit string misses exactly two digits -> subtracted twice by "4 x 192"
assert all(sum(missing(s, (d,)) for d in DIGITS) == 2 for s in two)
assert all(sum(missing(s, (d,)) for d in DIGITS) == 1 for s in S7 if len(set(s)) == 3)
assert 4 * 192 == 768
assert 2916 - 768 + 12 == ANSWER
assert 2916 - 4 * 3 * 2**6 + 6 * 2 * 1**6 - 4 * 1 * 0**6 == ANSWER

# --- the choices: A 1680, B 2148, C 2160, D 2184, E 2916
CHOICES = [1680, 2148, 2160, 2184, 2916]
assert CHOICES.index(ANSWER) == 2                         # correct_index 2 = C
assert 2916 == CHOICES[4]                                 # E: forgot "use all four"
assert 2916 - 768 == CHOICES[1]                           # B: subtracted 4 x 192, never added back 12
assert 2916 - 744 + 12 == CHOICES[3]                      # D: mixed methods (exact-3 bucket, then still added back 12)
ring = sum(len(set(s)) == 4 and s[0] != s[6] for s in S7)
assert ring == CHOICES[0]                                 # A: also made first and last differ (a ring)

# --- example strings used on screen
GOOD = (1, 2, 1, 3, 4, 1, 4)
assert GOOD in S7 and len(set(GOOD)) == 4
BAD_NEIGHBOURS = (1, 1, 2, 3, 4, 3, 4)
assert BAD_NEIGHBOURS not in S7 and len(set(BAD_NEIGHBOURS)) == 4
BAD_MISSING = (1, 2, 3, 2, 1, 3, 2)                       # 4 is missing
assert BAD_MISSING in S7 and 4 not in BAD_MISSING
ALT = (1, 2, 1, 2, 1, 2, 1)
assert ALT in S7 and len(set(ALT)) == 2
assert GOOD[0] == 1 and GOOD[6] == 4                      # GOOD is also fine as a ring (A trap demo)
RING_FAIL = (1, 2, 3, 4, 2, 3, 1)                         # first = last: counted in 2160, not in 1680
assert RING_FAIL in S7 and len(set(RING_FAIL)) == 4 and RING_FAIL[0] == RING_FAIL[6]
assert ANSWER - ring == 480 == sum(len(set(s)) == 4 and s[0] == s[6] for s in S7)

# --- variant: 5-digit strings over {1,2,3,4}, no equal neighbours, all four used
V = brute(5)
assert 4 * 3**4 == 324
assert 4 * 3 * 2**4 == 192
assert 6 * 2 == 12
assert 324 - 192 + 12 == V == 144
VS = strings(5)
assert Counter(len(set(s)) for s in VS) == {4: 144, 3: 168, 2: 12}
assert 4 * (3 * 2**4 - 6) == 168

# general formula check
for n in range(2, 10):
    assert brute(n) == 4 * 3**(n - 1) - 4 * 3 * 2**(n - 1) + 6 * 2, n

print("all checks pass: answer", ANSWER, "(C); variant", V)
