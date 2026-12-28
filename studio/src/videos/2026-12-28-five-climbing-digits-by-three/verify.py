"""Verify 2026-12-28-five-climbing-digits-by-three (amc_practice_amc10_mock_test_template:c1-622).
How many five-digit numbers have strictly increasing digits and are divisible by 3?
Choices 36, 39, 42, 45, 126; correct_index 2 -> 42. Variant: six-digit -> 30."""
import json, os
from itertools import combinations
from math import comb

choices, correct_index = [36, 39, 42, 45, 126], 2
D = range(1, 10)


def rising(n):
    s = str(n)
    return all(a < b for a, b in zip(s, s[1:]))


# brute force over the numbers themselves
climb = [n for n in range(10**4, 10**5) if rising(n)]
ans = sum(n % 3 == 0 for n in climb)
assert ans == 42 == choices[correct_index]
assert all('0' not in str(n) for n in climb)
assert len(climb) == comb(9, 5) == 126
assert sorted((7, 2, 9, 4, 1)) == [1, 2, 4, 7, 9]

G = {r: [d for d in D if d % 3 == r] for r in range(3)}
assert G == {0: [3, 6, 9], 1: [1, 4, 7], 2: [2, 5, 8]}


def mixes(size):
    """{(from group 0, 1, 2): number of sets}, counted by listing the sets."""
    m = {}
    for s in combinations(D, size):
        k = tuple(sum(d % 3 == r for d in s) for r in range(3))
        m[k] = m.get(k, 0) + 1
    return m


rem = lambda k: k[1] + 2 * k[2]
five = mixes(5)
# every mix, with its remainder total as spoken in sol1-mixes
assert {k: rem(k) for k in five} == {
    (3, 1, 1): 3, (3, 2, 0): 2, (3, 0, 2): 4,
    (2, 3, 0): 3, (2, 0, 3): 6, (2, 2, 1): 4, (2, 1, 2): 5,
    (1, 2, 2): 6, (1, 3, 1): 5, (1, 1, 3): 7,
    (0, 3, 2): 7, (0, 2, 3): 8}
good = {k: v for k, v in five.items() if rem(k) % 3 == 0}
assert good == {(3, 1, 1): 9, (2, 3, 0): 3, (2, 0, 3): 3, (1, 2, 2): 27}
assert comb(3, 3) == 1 and comb(3, 2) == 3 and 3 * 3 == 9 and 3 * 3 * 3 == 27
assert 9 + 3 + 3 + 27 == ans

# Solution 2: the bump d -> d+1, 9 -> 1
bump = lambda s: tuple(sorted(d % 9 + 1 for d in s))
assert all((d % 9 + 1) % 3 == (d + 1) % 3 for d in D)
sets5 = list(combinations(D, 5))
assert len({bump(s) for s in sets5}) == 126  # one-to-one
to = {(sum(s) % 3, sum(bump(s)) % 3) for s in sets5}
assert to == {(0, 2), (2, 1), (1, 0)} and 5 % 3 == 2
assert sum((1, 2, 4, 5, 7)) == 19 and 19 % 3 == 1
assert bump((1, 2, 4, 5, 7)) == (2, 3, 5, 6, 8) and sum((2, 3, 5, 6, 8)) == 24 and 24 % 3 == 0
assert [sum(sum(s) % 3 == r for s in sets5) for r in range(3)] == [42] * 3 and 126 // 3 == 42
# "when the number of digits isn't a multiple of three": equal shares exactly then
for n in range(1, 10):
    share = [sum(sum(s) % 3 == r for s in combinations(D, n)) for r in range(3)]
    assert (len(set(share)) == 1) == (n % 3 != 0), (n, share)

# Traps
three_ones, three_twos = good[2, 3, 0], good[2, 0, 3]
assert ans - three_ones - three_twos == 36 == choices[0]           # A: both mixes dropped
assert ans - three_ones == ans - three_twos == 39 == choices[1]    # B: one of them dropped
assert 3 + 3 == 6 and 9 + 27 + three_ones * three_twos == 45 == choices[3]  # D: 3 x 3 instead of 3 + 3
assert len(climb) == 126 == choices[4]                             # E: no test for three

# Variant: six digits
v = sum(rising(n) and n % 3 == 0 for n in range(10**5, 10**6))
six = {k: c for k, c in mixes(6).items() if rem(k) % 3 == 0}
assert six == {(3, 3, 0): 1, (3, 0, 3): 1, (0, 3, 3): 1, (2, 2, 2): 27}
assert [rem(k) for k in ((3, 3, 0), (3, 0, 3), (0, 3, 3))] == [3, 6, 9] and rem((2, 2, 2)) == 6
# the failing mixes' totals shown in variant-answer
assert {rem(k) for k in mixes(6) if k not in six} == {4, 5, 7, 8}
assert v == 27 + 3 == 30 and v != ans and 6 % 3 == 0

here = os.path.dirname(os.path.abspath(__file__))
nj = json.load(open(os.path.join(here, 'narration.json')))
lines = [l for sc in nj['scenes'] for l in sc['lines']]
assert len(lines) <= 58 and all(len(l.replace('<short pause>', '').strip()) <= 95 for l in lines)
print('OK: answer', ans, 'variant', v, 'lines', len(lines))
