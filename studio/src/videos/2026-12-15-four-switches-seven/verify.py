"""Verify amc_practice_amc10_number_theory_template:c4-108 (answer 595, choice C) and every spoken number."""
from itertools import combinations
from math import comb

choices = [210, 455, 595, 735, 4845]
correct_index = 2

# Brute force: four different powers 2^0..2^19, sum a multiple of 7 (sums are automatically < 2^20 and distinct).
sums = {sum(2**e for e in c) for c in combinations(range(20), 4)}
assert all(s < 2**20 for s in sums)
assert len(sums) == comb(20, 4) == 4845          # binary: every choice gives a different number
good = [s for s in sums if s % 7 == 0]
assert len(good) == 595 == choices[correct_index]

# Remainder cycle 1, 2, 4 (spoken: 1 ->1, 2 ->2, 4 ->4, 8 ->1, 16 ->2, 32 ->4)
assert [2**k % 7 for k in range(6)] == [1, 2, 4, 1, 2, 4]
assert 8 % 7 == 1 and 16 % 7 == 2 and 32 % 7 == 4
# group sizes among exponents 0..19
grp = {r: [e for e in range(20) if 2**e % 7 == r] for r in (1, 2, 4)}
assert grp[1] == list(range(0, 19, 3)) and len(grp[1]) == 7   # 0,3,...,18
assert grp[2] == list(range(1, 20, 3)) and len(grp[2]) == 7   # 1,4,...,19
assert grp[4] == list(range(2, 18, 3)) and len(grp[4]) == 6   # 2,5,...,17
assert 7 + 7 + 6 == 20

# Patterns: multisets of four remainders from {1,2,4} with sum divisible by 7
from itertools import combinations_with_replacement as cwr
pats = [p for p in cwr((1, 2, 4), 4) if sum(p) % 7 == 0]
assert sorted(pats) == sorted([(1, 1, 1, 4), (1, 2, 2, 2), (2, 4, 4, 4)])
assert 4 * 1 == 4 and 4 * 4 == 16          # smallest / biggest total: so only 7 or 14
assert 1 + 1 + 1 + 4 == 7 and 2 + 2 + 2 + 1 == 7 and 4 + 4 + 4 + 2 == 14
# non-patterns spoken? (none spoken beyond the three)

# Counts per pattern
c1114 = comb(7, 3) * 6
c2221 = comb(7, 3) * 7
c4442 = comb(6, 3) * 7
assert comb(7, 3) == 35 and comb(6, 3) == 20
assert c1114 == 210 and c2221 == 245 and c4442 == 140
assert 210 + 245 + 140 == 595
# cross-check by brute force per pattern
def pat(c):
    return tuple(sorted(2**e % 7 for e in c))
from collections import Counter
cnt = Counter(pat(c) for c in combinations(range(20), 4) if sum(2**e for e in c) % 7 == 0)
assert cnt == {(1, 1, 1, 4): 210, (1, 2, 2, 2): 245, (2, 4, 4, 4): 140}

# Solution 2: doubling maps each pattern to the next (remainders x2 mod 7)
dbl = lambda p: tuple(sorted(2 * r % 7 for r in p))
assert dbl((1, 1, 1, 4)) == (1, 2, 2, 2)      # 2,2,2,8 -> 8 leaves 1
assert dbl((1, 2, 2, 2)) == (2, 4, 4, 4)
assert dbl((2, 4, 4, 4)) == (1, 1, 1, 4)      # 8,8,8,4 -> 1,1,1,4 (back to the start)
assert 2 * 7 == 14                              # doubling a multiple of 7 stays a multiple of 7
# a smallest example: 1+2^? ... 1+8+64+(2^2=4)? spoken example: 1 + 8 + 64 + 4 = 77 = 7*11
assert 1 + 8 + 64 + 4 == 77 and 77 % 7 == 0 and 77 == 7 * 11

# Traps
assert choices[0] == 210 == c1114                               # only 1+1+1+4
assert choices[1] == 455 == c1114 + c2221                       # forgot 4+4+4+2
assert choices[4] == 4845 == comb(20, 4)                        # every choice of four powers
assert choices[3] == 735 == 35 * 7 * 3 == 3 * c2221             # as if every group had seven exponents
assert 35 * 7 == 245 and 245 * 3 == 735
# "about a third of 4845?" not spoken.

# Variant: four different powers 2^0..2^11, multiple of 7 -> 48
v = [c for c in combinations(range(12), 4) if sum(2**e for e in c) % 7 == 0]
assert len(v) == 48
assert comb(4, 3) == 4 and 4 * 4 == 16 and 16 * 3 == 48
vg = {r: sum(1 for e in range(12) if 2**e % 7 == r) for r in (1, 2, 4)}
assert vg == {1: 4, 2: 4, 4: 4}
assert 2**12 == 4096
print("all checks pass: answer", choices[correct_index], "variant", len(v))

# extra spoken numbers
assert 7 * 6 * 5 // (3 * 2 * 1) == 35 and (6 * 5 * 4) // 6 == 20
assert 2**19 + 2**18 + 2**17 + 2**16 < 2**20     # any four stay below 2^20
assert 12 == 4 * 3 and comb(4, 3) * 4 == 16
print("extra checks pass")
