"""Verify amc_practice_amc10_counting_template:c2-033 and every number the narration states."""
from fractions import Fraction as F
from itertools import permutations
from math import comb, factorial

def power_fixed(p, k):
    """count x with p^k(x) = x (p = tuple, p[i] = image of i)"""
    c = 0
    for x in range(len(p)):
        y = x
        for _ in range(k):
            y = p[y]
        c += (y == x)
    return c

def cycle_len_of(p, x):
    y, L = p[x], 1
    while y != x:
        y, L = p[y], L + 1
    return L

N = 5
perms = list(permutations(range(N)))
assert len(perms) == 120
E = F(sum(power_fixed(p, 6) for p in perms), len(perms))
assert E == 3
choices = [2, 3, 4, 5, 6]
correct_index = 1
assert choices[correct_index] == E

# sigma^6(x)=x  <=>  cycle length divides 6
for p in perms:
    for x in range(N):
        y = x
        for _ in range(6):
            y = p[y]
        assert (y == x) == (6 % cycle_len_of(p, x) == 0)

# loop of 4: six steps = one lap plus two; loop of 5: one lap plus one
assert 6 % 4 == 2 and 6 % 5 == 1 and 6 % 3 == 0 and 6 % 2 == 0

# Solution 1: number 1's loop length is uniform, 1/5 each
for L in range(1, 6):
    cnt = sum(1 for p in perms if cycle_len_of(p, 0) == L)
    assert F(cnt, 120) == F(1, 5), (L, cnt)
assert F(4, 5) * F(1, 4) == F(1, 5)
assert F(4, 5) * F(3, 4) * F(1, 3) == F(1, 5)
p_home = 3 * F(1, 5)
assert p_home == F(3, 5)
assert F(sum(1 for p in perms if 6 % cycle_len_of(p, 0) == 0), 120) == F(3, 5)
assert 5 * F(3, 5) == 3

# Solution 2: expected number of k-loops = 1/k
def exp_loops(n, k, perms_):
    tot = 0
    for p in perms_:
        seen, cnt = set(), 0
        for x in range(n):
            if x in seen: continue
            L = cycle_len_of(p, x)
            y = x
            for _ in range(L):
                seen.add(y); y = p[y]
            cnt += (L == k)
        tot += cnt
    return F(tot, len(perms_))
for k in range(1, 6):
    assert exp_loops(N, k, perms) == F(1, k)
# loops of one: 5 numbers, chance 1/5 each
assert 5 * F(1, 5) == 1
# loops of two: 10 pairs, chance one swap 1/5 * 1/4 = 1/20
assert comb(5, 2) == 10 and F(1, 5) * F(1, 4) == F(1, 20)
assert F(sum(1 for p in perms if p[0] == 1 and p[1] == 0), 120) == F(1, 20)
assert 10 * F(1, 20) == F(1, 2) and 2 * F(1, 2) == 1
# loops of three: 10 groups, 2 ways round -> 20 loops, each chance 1/60
assert comb(5, 3) * 2 == 20
assert F(sum(1 for p in perms if p[0] == 1 and p[1] == 2 and p[2] == 0), 120) == F(1, 60)
assert F(1, 5) * F(1, 4) * F(1, 3) == F(1, 60)
assert 20 * F(1, 60) == F(1, 3) and 3 * F(1, 3) == 1
assert 1 + 1 + 1 == 3

# Example picture in 'asked': 1 -> 1, 2 -> 4 -> 5 -> 3 -> 2  (0-indexed)
ex = (0, 3, 1, 4, 2)   # 1->1, 2->4, 3->2, 4->5, 5->3
assert cycle_len_of(ex, 1) == 4 and cycle_len_of(ex, 0) == 1
assert power_fixed(ex, 6) == 1   # only 1 is home: not a choice value
assert power_fixed(ex, 6) not in choices
# after 6 steps 2 is two spots further round: 2->4->5->3->2->4->5 ends at 5
y = 1
for _ in range(6): y = ex[y]
assert y == 4  # number 5

# Traps
assert 1 + 1 == 2             # A: lengths one and two only
assert 1 + 1 + 1 + 1 == 4     # C: add one for a six-loop
assert sum(power_fixed(p, 6) for p in perms if max(cycle_len_of(p, x) for x in range(5)) == 6) == 0  # no 6-loops
assert 5 == N                 # D: every number home
assert 1 + 2 + 3 == 6         # E: adding the lengths instead of one each
# D is really false: some perms leave numbers away
assert any(power_fixed(p, 6) < 5 for p in perms)

# Variant: random rearrangement of 1..7, sigma^12
perms7 = list(permutations(range(7)))
assert len(perms7) == factorial(7) == 5040
V = F(sum(power_fixed(p, 12) for p in perms7), 5040)
assert V == 5, V
assert [L for L in range(1, 8) if 12 % L == 0] == [1, 2, 3, 4, 6]

# ---- Narration numbers (script as written) ----
def shape(p):
    seen, out = set(), []
    for x in range(len(p)):
        if x in seen: continue
        L = cycle_len_of(p, x); y = x
        for _ in range(L): seen.add(y); y = p[y]
        out.append(L)
    return tuple(sorted(out, reverse=True))
from collections import Counter
cls = Counter(shape(p) for p in perms)
assert cls == {(1,1,1,1,1): 1, (2,1,1,1): 10, (2,2,1): 15, (3,1,1): 20, (3,2): 20, (4,1): 30, (5,): 24}
# walk scene: loop of three = two full laps in six steps; four = one lap + 2; five = one lap + 1
assert 6 // 3 == 2 and divmod(6, 4) == (1, 2) and divmod(6, 5) == (1, 1)
# Solution 1 census
assert 4 * 3 * 2 * 1 == 24 == cls[(5,)]
assert 5 * 6 == 30 == cls[(4, 1)] and 3 * 2 * 1 == 6
assert all(power_fixed(p, 6) == 0 for p in perms if shape(p) == (5,))
assert all(power_fixed(p, 6) == 1 for p in perms if shape(p) == (4, 1))
assert 24 + 30 == 54 and 120 - 54 == 66
assert all(power_fixed(p, 6) == 5 for p in perms if shape(p) not in [(5,), (4, 1)])
assert sum(1 for p in perms if shape(p) not in [(5,), (4, 1)]) == 66
assert 66 * 5 + 30 * 1 == 360 == sum(power_fixed(p, 6) for p in perms)
assert F(360, 120) == 3
# Solution 2: ten groups of three, two ways around = twenty loops, 1/60 each
assert comb(5, 3) == 10 and 10 * 2 == 20
# Variant: sizes up to 7 dividing 12, no 12-loop fits; each size k <= 7 contributes 1
for k in range(1, 8):
    assert exp_loops(7, k, perms7) * k == 1
assert sum(exp_loops(7, k, perms7) * k for k in [1, 2, 3, 4, 6]) == 5
assert 12 > 7

# sol2 L7: loops x chance = 1/size for sizes that fit (n = 5)
assert comb(5, 4) * 6 * F(1, 120) == F(1, 4)    # 30 four-loops, each needs 4 arrows right: 1!/5! = 1/120
assert 24 * F(1, 120) == F(1, 5)                # 24 five-loops
assert 5 * F(1, 5) == 1 and 10 * F(1, 20) == F(1, 2) and 20 * F(1, 60) == F(1, 3)

# Fixer: new Solution 2 reasons
assert 5 * 4 // 2 == 10 == comb(5, 2)                 # loops of two: five times four over two
assert comb(5, 3) == comb(5, 2) == 10                  # ten groups of three = one for each pair left out
assert F(1, 5) * F(1, 4) == F(1, 20)                   # pair swaps: 1->2 (1/5), then back (1/4)
assert 10 * F(1, 20) == F(1, 2)
assert F(1, 5) * F(1, 4) * F(1, 3) == F(1, 60)         # three hits in a row
assert 10 * 2 == 20 and 20 * F(1, 60) == F(1, 3)
# a 3-loop in a fixed direction has chance 1/60 (check all three arrows at once), pair 1/20
assert F(sum(1 for p in perms if p[0] == 1 and p[1] == 0), 120) == F(1, 20)
assert F(sum(1 for p in perms if p[0] == 1 and p[1] == 2 and p[2] == 0), 120) == F(1, 60)
# Solution 1: five lone numbers times six loops of four = thirty
assert 5 * 6 == 30

print("ok: answer", E, "(choice B), variant", V)
