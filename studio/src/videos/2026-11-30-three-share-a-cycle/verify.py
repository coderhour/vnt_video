"""Verify amc_practice_amc10_mock_test_template:c2-076 (three numbers in one cycle)."""
from fractions import Fraction as F
from itertools import permutations
from math import comb, factorial


def cycle_of(p, i):
    """p is a tuple: p[x] = sigma(x) for x in 0..n-1."""
    c, x = {i}, p[i]
    while x != i:
        c.add(x)
        x = p[x]
    return c


def prob_same_cycle(n, members):
    """Brute force over all n! permutations (0-based members)."""
    good = total = 0
    for p in permutations(range(n)):
        total += 1
        c = cycle_of(p, members[0])
        good += all(m in c for m in members)
    return F(good, total)


# --- Main question: n = 9, numbers 1, 2, 3 (0-based 0, 1, 2) -------------
ans = prob_same_cycle(9, [0, 1, 2])
assert ans == F(1, 3), ans
choices = [F(1, 6), F(1, 4), F(1, 3), F(3, 8), F(1, 2)]
assert choices.index(ans) == 2  # bank correct_index = 2 (C)

# --- Solution 1: follow the cycle of 1 ------------------------------------
# Length k of 1's cycle: each step closes with chance 1/(numbers still unused + 1)
for k in range(1, 10):
    pk = F(1)
    for step in range(1, k):          # steps that must NOT return to 1
        left = 9 - step + 1           # choices for sigma at this step
        pk *= F(left - 1, left)
    pk *= F(1, 9 - k + 1)             # the step that returns to 1
    assert pk == F(1, 9), (k, pk)
# brute-force the length distribution too
from collections import Counter
cnt = Counter(len(cycle_of(p, 0)) for p in permutations(range(9)))
assert all(cnt[k] == factorial(8) for k in range(1, 10))  # 40320 each
# given length k: other k-1 members are a random (k-1)-set of the 8 others
for k in range(1, 10):
    p23 = F(comb(6, k - 3), comb(8, k - 1)) if k >= 3 else F(0)
    assert p23 == F((k - 1) * (k - 2), 56), k
tops = [(k - 1) * (k - 2) for k in range(1, 10)]
assert tops == [0, 0, 2, 6, 12, 20, 30, 42, 56]
assert sum(tops) == 168
assert F(168, 9 * 56) == F(1, 3)
# step closing chances shown on screen: 1/9, 8/9*1/8, 8/9*7/8*1/7 ...
assert F(8, 9) * F(1, 8) == F(1, 9)
assert F(8, 9) * F(7, 8) * F(1, 7) == F(1, 9)


# --- Solution 2: erase the biggest number ---------------------------------
def erase(p, x):
    """Remove x from its cycle (a -> x -> b becomes a -> b); relabel nothing."""
    q = dict(enumerate(p))
    nxt = q.pop(x)
    for a in q:
        if q[a] == x:
            q[a] = nxt if nxt != x else a  # (if x fixed, no a points to it)
    return q


def as_tuple(q, n):
    return tuple(q[i] for i in range(n))


for n in range(4, 8):
    preimages = Counter()
    for p in permutations(range(n)):
        q = as_tuple(erase(p, n - 1), n - 1)
        preimages[q] += 1
        # membership of 0,1,2 in one cycle is unchanged
        before = {1, 2} <= cycle_of(p, 0)
        after = {1, 2} <= cycle_of(q, 0)
        assert before == after
    # every (n-1)-permutation comes from exactly n permutations -> still uniform
    assert len(preimages) == factorial(n - 1)
    assert set(preimages.values()) == {n}
# 9 -> 8: each 8-permutation comes from 9 (insert 9 after one of 8 numbers, or alone)
assert 8 + 1 == 9
# down to {1,2,3}: 6 permutations, two are 3-cycles
three_cycles = [p for p in permutations(range(3)) if len(cycle_of(p, 0)) == 3]
assert len(three_cycles) == 2  # 1->2->3->1 and 1->3->2->1
assert F(2, 6) == F(1, 3)
# answer does not depend on n (hook: "nine numbers or ninety")
for n in range(3, 9):
    assert prob_same_cycle(n, [0, 1, 2]) == F(1, 3), n
for n in [9, 90]:
    s = sum((k - 1) * (k - 2) for k in range(1, n + 1))
    assert F(s, n * (n - 1) * (n - 2)) == F(1, 3), n

# --- Traps -----------------------------------------------------------------
pair = prob_same_cycle(9, [0, 1])
assert pair == F(1, 2)                     # E: just two numbers share a cycle
assert pair * pair == F(1, 4)              # B: multiply two 1/2s as if independent
# why B fails: given 1,2 together, 3 joins with chance 2/3, not 1/2
assert ans / pair == F(2, 3)
assert F(1, 6) == F(1, factorial(3))       # A: count only 1->2->3->1 of 6 orders
assert (F(1, 4) + F(1, 2)) / 2 == F(3, 8)  # D: split the difference of 1/4 and 1/2
# pairs check for n = 3: 1 and 2 share a cycle in 3 of 6 (1/2 again)
assert sum({1} <= cycle_of(p, 0) for p in permutations(range(3))) == 3

# --- Variant: numbers 1..12, chance that 1, 2, 3, 4 share a cycle -----------
# erase 12, 11, ..., 5 -> permutations of {1,2,3,4}; 4-cycles: 3! = 6 of 24
four_cycles = [p for p in permutations(range(4)) if len(cycle_of(p, 0)) == 4]
assert len(four_cycles) == 6 and F(6, 24) == F(1, 4)
for n in range(4, 9):
    assert prob_same_cycle(n, [0, 1, 2, 3]) == F(1, 4), n
s = sum((k - 1) * (k - 2) * (k - 3) for k in range(1, 13))
var = F(s, 12 * 11 * 10 * 9)
assert var == F(1, 4), var

print("all checks pass: answer 1/3 (C); variant 1/4")
