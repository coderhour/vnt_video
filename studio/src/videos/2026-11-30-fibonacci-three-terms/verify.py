"""Checks for 2026-11-30-fibonacci-three-terms (amc_practice_amc10_mock_test_template:c2-067)."""
from itertools import combinations
from math import comb

F = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89]
CHOICES = [36, 39, 41, 43, 45]
CORRECT_INDEX = 2


def ok(t):  # indices, sorted
    return all(t[i + 1] - t[i] > 1 for i in range(len(t) - 1))


def picks(k, lim, pool=range(10)):
    return [t for t in combinations(pool, k) if ok(t) and sum(F[i] for i in t) <= lim]


# 1. Brute force directly over integers: greedy Zeckendorf for 1..100, check uniqueness too.
def all_reps(n):
    return [t for k in range(1, 11) for t in combinations(range(10), k)
            if ok(t) and sum(F[i] for i in t) == n]

reps = {n: all_reps(n) for n in range(1, 101)}
assert all(len(r) == 1 for r in reps.values()), "every n in 1..100 has exactly one representation"
assert reps[100] == [(2, 4, 9)]  # 3 + 8 + 89, the prompt's example
ans = sum(1 for n in range(1, 101) if len(reps[n][0]) == 3)
assert ans == 41 and CHOICES[CORRECT_INDEX] == 41
assert len(picks(3, 100)) == 41

# 2. Solution 1: by biggest number
by_big = {}
for t in picks(3, 100):
    by_big[F[t[2]]] = by_big.get(F[t[2]], 0) + 1
assert by_big == {8: 1, 13: 3, 21: 6, 34: 10, 55: 15, 89: 6}, by_big
# pools: everything below the biggest except its neighbour; non-neighbour pairs from k in a row = C(k-1, 2)
for j, k in [(4, 3), (5, 4), (6, 5), (7, 6), (8, 7)]:
    pool = range(j - 1)
    assert len(pool) == k
    pairs = [p for p in combinations(pool, 2) if ok(p)]
    assert len(pairs) == comb(k - 1, 2) == by_big[F[j]]
    assert all(F[j] + F[a] + F[b] <= 100 for a, b in pairs)
# biggest 5 or less: no pick
assert all(F[t[2]] >= 8 for t in picks(3, 100))
# triangle numbers: each new pool number pairs with all older ones but its neighbour
assert [1, 1 + 2, 1 + 2 + 3, 1 + 2 + 3 + 4, 1 + 2 + 3 + 4 + 5] == [1, 3, 6, 10, 15]
# 89 case: pool 1,2,3,5,8 (55 neighbour, 13+1 = 14 > 11 too big); all 6 non-neighbour pairs have sum <= 11
p89 = [(F[a], F[b]) for a, b in combinations(range(5), 2) if ok((a, b))]
assert p89 == [(1, 3), (1, 5), (1, 8), (2, 5), (2, 8), (3, 8)]
assert all(a + b <= 11 for a, b in p89) and max(a + b for a, b in p89) == 11
assert 13 + 1 > 11
assert 1 + 3 + 6 + 10 + 15 + 6 == 41

# 3. Solution 2: split on 89. Without 89 max sum 55+21+8 = 84 <= 100, so all C(7,3) = 35 picks work.
no89 = [t for t in combinations(range(9), 3) if ok(t)]
assert max(sum(F[i] for i in t) for t in no89) == 55 + 21 + 8 == 84
assert len(no89) == comb(7, 3) == 7 * 6 * 5 // 6 == 35 == 1 + 3 + 6 + 10 + 15
# spacer bijection (a, b, c) -> (a, b-1, c-2)
img = {(a, b - 1, c - 2) for a, b, c in no89}
assert img == set(combinations(range(7), 3))
assert 35 + 6 == 41

# 4. Other counts (complement cross-check): 1-term 10, 2-term 33, 4-term 15, 5-term 1
cnt = {k: sum(1 for n in range(1, 101) if len(reps[n][0]) == k) for k in range(1, 6)}
assert cnt == {1: 10, 2: 33, 3: 41, 4: 15, 5: 1}

# 5. Trap stories ("what you'd get if")
assert 35 + 1 == 36                    # A: 89 only with the example 100
assert 35 + comb(5, 2) == 45           # E: 89 with all ten pairs from 1,2,3,5,8
assert sorted((F[a], F[b]) for a, b in combinations(range(5), 2) if not ok((a, b))) == [(1, 2), (2, 3), (3, 5), (5, 8)]
assert 41 - 2 == 39 and 41 + 2 == 43   # B, D: two off
assert len(picks(3, 99)) == 40         # not a choice (strict < 100)
# letting 1 and 2 team up gives 48 (not a choice)
c12 = sum(1 for t in combinations(range(10), 3)
          if all(t[i + 1] - t[i] > 1 or t[i] == 0 for i in range(2)) and sum(F[i] for i in t) <= 100)
assert c12 == 48

# 6. Variant: 1..60, exactly three terms -> 21
v = sum(1 for n in range(1, 61) if len(reps[n][0]) == 3)
assert v == 21 == len(picks(3, 60))
no55 = [t for t in combinations(range(8), 3) if ok(t)]
assert max(sum(F[i] for i in t) for t in no55) == 34 + 13 + 5 == 52 <= 60
assert len(no55) == comb(6, 3) == 20
w55 = [(F[a], F[b]) for a, b in combinations(range(7), 2) if ok((a, b)) and F[a] + F[b] <= 5]
assert w55 == [(1, 3)]
assert 89 > 60

print("all checks pass: answer 41 (C), variant 21")
