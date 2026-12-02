"""Verify 2026-12-01-six-shuffles-sum (amc_practice_amc8_number_theory_template:c1-732)."""
from itertools import combinations, permutations

def total(ds):
    return sum(int("".join(map(str, p))) for p in permutations(ds))

def sets_for(T):
    return [s for s in combinations(range(1, 10), 3) if total(s) == T]

# Main question: brute force over all sets of 3 different nonzero digits
sets = sets_for(2886)
print("sets for 2886:", sets)
assert len(sets) == 7
choices = [5, 6, 7, 8, 9]
assert choices[2] == len(sets)                     # correct_index 2 -> C, 7

# Solution 1: test small sets (as spoken)
assert sorted(int("".join(map(str, p))) for p in permutations((1, 2, 3))) == [123, 132, 213, 231, 312, 321]
assert total((1, 2, 3)) == 1332 == 6 * 222 and 1 + 2 + 3 == 6
assert total((1, 2, 4)) == 1554 == 7 * 222 and 1 + 2 + 4 == 7
# pattern holds for every set
assert all(total(s) == 222 * sum(s) for s in combinations(range(1, 10), 3))
assert 2886 / 222 == 13 and 222 * 13 == 2886
# organized list, smallest digit first
start = {k: [s for s in combinations(range(1, 10), 3) if sum(s) == 13 and s[0] == k] for k in range(1, 8)}
assert start[1] == [(1, 3, 9), (1, 4, 8), (1, 5, 7)]
assert start[2] == [(2, 3, 8), (2, 4, 7), (2, 5, 6)]
assert start[3] == [(3, 4, 6)]
assert 1 + 6 + 6 == 13 and 4 + 5 + 6 == 15 and 3 + 3 + 1 == 7
assert set(sets) == set(start[1] + start[2] + start[3])

# Solution 2: each digit in each place exactly twice
for s in combinations(range(1, 10), 3):
    ps = list(permutations(s))
    for place in range(3):
        for d in s:
            assert sum(1 for p in ps if p[place] == d) == 2
assert 2 * 111 == 222

# Traps (as spoken)
assert len(start[1] + start[2]) == 6                # B, 6: stopped after sets starting with two
assert len([s for s in sets if s not in [(1, 3, 9), (3, 4, 6)]]) == 5   # A, 5: missed both 1,3,9 and 3,4,6
assert len(sets) + 1 == 8                           # D, 8: kept 1,6,6
six = {int("".join(map(str, p))) for p in permutations((1, 6, 6))}
assert sorted(six) == [166, 616, 661] and sum(six) == 1443 != 2886
# E, 9: no set with smallest digit >= 4 reaches 13 (min 4+5+6 = 15)
assert all(sum(s) >= 15 for s in combinations(range(4, 10), 3))
# zero-allowed story is NOT used (would give 10)
assert len([s for s in combinations(range(0, 10), 3) if sum(s) == 13]) == 10

# Variant: total 2442
vs = sets_for(2442)
print("variant sets:", vs)
assert 2442 / 222 == 11
assert vs == [(1, 2, 8), (1, 3, 7), (1, 4, 6), (2, 3, 6), (2, 4, 5)]
assert len(vs) == 5 and 3 + 2 == 5 and 3 + 4 + 5 == 12

# Off-scale / leaks: no figure lengths. Pre-pause screen shows only 2886 and the choices.
print("all checks pass: answer C = 7, variant = 5")
