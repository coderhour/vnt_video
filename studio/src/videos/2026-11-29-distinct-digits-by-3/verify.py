"""Verify amc_practice_amc8_number_theory_template:c1-056 and every number the narration states."""
from itertools import permutations, combinations, product
from math import comb

CHOICES = [30, 84, 90, 168, 180]
CORRECT_INDEX = 4

def count(digits):
    return sum(1 for p in permutations(digits, 3) if (100*p[0]+10*p[1]+p[2]) % 3 == 0)

ans = count(range(1, 10))
assert ans == 180 == CHOICES[CORRECT_INDEX], ans
assert CHOICES.count(ans) == 1

# divisibility test for 3 (asked L2)
assert all((n % 3 == 0) == (sum(map(int, str(n))) % 3 == 0) for n in range(100, 1000))

# Solution 1: remainder groups
groups = {r: [d for d in range(1, 10) if d % 3 == r] for r in range(3)}
assert groups == {0: [3, 6, 9], 1: [1, 4, 7], 2: [2, 5, 8]}
# mixes that work: 0+0+0=0, 1+1+1=3, 2+2+2=6, 0+1+2=3
assert 0+0+0 == 0 and 1+1+1 == 3 and 2+2+2 == 6 and 0+1+2 == 3
mixes = [m for m in combinations([0, 0, 0, 1, 1, 1, 2, 2, 2], 3)]
good_mixes = {tuple(sorted(m)) for m in mixes if sum(m) % 3 == 0}
assert good_mixes == {(0, 0, 0), (1, 1, 1), (2, 2, 2), (0, 1, 2)}
all_mixes = {tuple(sorted(m)) for m in mixes}
assert len(all_mixes) == 10            # "only a few mixes" = 4 of 10
assert (0 + 1 + 1) == 2                # "two ones and a zero total two"
good_sets = [s for s in combinations(range(1, 10), 3) if sum(s) % 3 == 0]
same = [s for s in good_sets if len({d % 3 for d in s}) == 1]
each = [s for s in good_sets if len({d % 3 for d in s}) == 3]
assert len(same) == 3 and len(each) == 27 == 3*3*3
assert len(good_sets) == 30 == 3 + 27
assert 3*2*1 == 6 and 30*6 == 180
assert sorted(int(''.join(map(str, p))) for p in permutations((1, 2, 3))) == [123, 132, 213, 231, 312, 321]

# Solution 2: digit by digit
same_pairs = [(a, b) for a, b in permutations(range(1, 10), 2) if a % 3 == b % 3]
diff_pairs = [(a, b) for a, b in permutations(range(1, 10), 2) if a % 3 != b % 3]
assert len(same_pairs) == 18 == 9*2 and len(diff_pairs) == 54 == 9*6
for a, b in same_pairs:
    lasts = [c for c in range(1, 10) if c not in (a, b) and (a+b+c) % 3 == 0]
    assert len(lasts) == 1 and lasts[0] % 3 == a % 3
for a, b in diff_pairs:
    lasts = [c for c in range(1, 10) if c not in (a, b) and (a+b+c) % 3 == 0]
    assert len(lasts) == 3 and all(c % 3 not in (a % 3, b % 3) for c in lasts)
# example: 1 and 4 -> only 7 ; 1 and 2 -> 3, 6, 9
assert [c for c in range(1, 10) if c not in (1, 4) and (1+4+c) % 3 == 0] == [7]
assert [c for c in range(1, 10) if c not in (1, 2) and (1+2+c) % 3 == 0] == [3, 6, 9]
assert 18*1 == 18 and 54*3 == 162 and 18 + 162 == 180

# Traps
assert len(each) + len(same) == 30                      # 30: sets, no orders
assert comb(9, 3) == 84 == 9*8*7//6                     # 84: every set, no sum check
assert 1 + 2 + 4 == 7 and 7 % 3 != 0                    # example failing set
assert 30*3 == 90                                       # 90: three orders each
assert 9*8*7 == 504 and 504 // 3 == 168 and 504 % 3 == 0  # 168: a third of all
assert 180 > 168 and 180*3 > 504                        # "a bit more than a third"
# one-in-three holds when digits may repeat
rep = sum(1 for p in product(range(1, 10), repeat=3) if sum(p) % 3 == 0)
assert rep == 243 == 729 // 3
# 216 (9*8*3) not a choice; not used
# Variant: digits 1..8
v = count(range(1, 9))
vg = {r: [d for d in range(1, 9) if d % 3 == r] for r in range(3)}
assert vg == {0: [3, 6], 1: [1, 4, 7], 2: [2, 5, 8]}
vsets = [s for s in combinations(range(1, 9), 3) if sum(s) % 3 == 0]
assert len([s for s in vsets if len({d % 3 for d in s}) == 1]) == 2
assert len([s for s in vsets if len({d % 3 for d in s}) == 3]) == 18 == 2*3*3
assert len(vsets) == 20 == 2 + 18 and v == 120 == 20*6
assert v not in CHOICES

# No off-scale concern: no figure. Pre-pause screens show only the digits 1-9, the prompt and the choices.
print("OK: answer", ans, "(choice index", CORRECT_INDEX, ") variant", v)
