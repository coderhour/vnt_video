"""Checks for 2026-12-15-four-step-loops (amc_practice_amc10_mock_test_template:c2-138).

Question: how many f: {1..12} -> {1..12} satisfy f(f(n)) = 13 - n for every n?  Answer 120 (choice C).
"""
from itertools import product
from math import comb, factorial


def count_dfs(m):
    """Count f on {1..m} with f(f(n)) = m+1-n by search with forced moves (exact, all functions)."""
    N = m + 1

    def assign(f, n, v):
        # set f(n) = v and follow what the rule forces: f(v) = N - n, ...
        stack = [(n, v)]
        f = dict(f)
        while stack:
            a, b = stack.pop()
            if a in f:
                if f[a] != b:
                    return None
                continue
            f[a] = b
            stack.append((b, N - a))   # f(f(a)) = N - a
        return f

    def rec(f):
        free = [n for n in range(1, m + 1) if n not in f]
        if not free:
            assert all(f[f[n]] == N - n for n in range(1, m + 1))
            return 1
        n = free[0]
        total = 0
        for v in range(1, m + 1):
            g = assign(f, n, v)
            if g is not None:
                total += rec(g)
        return total

    return rec({})


def count_brute(m):
    """Plain brute force over all m^m functions (small m only)."""
    N = m + 1
    c = 0
    for vals in product(range(1, m + 1), repeat=m):
        f = (None,) + vals
        if all(f[f[n]] == N - n for n in range(1, m + 1)):
            c += 1
    return c


def formula(m):
    """Pairs {n, m+1-n}: group them two by two, 2 ways to join each group."""
    p = m // 2
    if m % 2 or p % 2:
        return 0
    groupings = factorial(p) // (factorial(p // 2) * 2 ** (p // 2))
    return groupings * 2 ** (p // 2)


# --- the search agrees with plain brute force where brute force is possible
for m in (2, 4, 6, 8):
    assert count_dfs(m) == count_brute(m), m
assert count_brute(4) == 2
assert count_brute(6) == 0
assert count_brute(8) == 12          # the variant (8^8 = 16,777,216 functions checked)

# --- the main answer
ans = count_dfs(12)
assert ans == 120
assert formula(12) == 120
choices = [15, 60, 120, 720, 960]
assert choices.index(ans) == 2      # correct_index = 2 (choice C)

# --- solution 1: follow 1 around its loop, 10 * 6 * 2
# f(1) = c can't be 1 or 12:
#   f(1)=1  -> f(f(1)) = 1, not 12.   f(1)=12 -> f(12)=12 -> f(f(12)) = 12, not 1.
assert 10 * 6 * 2 == 120


def all_functions_12():
    """Every solution, built by the forced search."""
    N = 13
    out = []

    def assign(f, n, v):
        stack = [(n, v)]
        f = dict(f)
        while stack:
            a, b = stack.pop()
            if a in f:
                if f[a] != b:
                    return None
                continue
            f[a] = b
            stack.append((b, N - a))
        return f

    def rec(f):
        free = [n for n in range(1, 13) if n not in f]
        if not free:
            out.append(f)
            return
        for v in range(1, 13):
            g = assign(f, free[0], v)
            if g is not None:
                rec(g)

    rec({})
    return out


sols = all_functions_12()
assert len(sols) == 120
for f in sols:
    # applying f to the rule: f(13 - n) = 13 - f(n)
    assert all(f[13 - n] == 13 - f[n] for n in range(1, 13))
    # no fixed points, every loop has length 4: n -> f(n) -> 13-n -> 13-f(n) -> n
    for n in range(1, 13):
        c = f[n]
        assert c not in (n, 13 - n)
        assert f[c] == 13 - n and f[13 - n] == 13 - c and f[13 - c] == n
# f(1) takes each of the 10 allowed values equally often (12 times each)
from collections import Counter
cnt = Counter(f[1] for f in sols)
assert set(cnt) == set(range(2, 12)) and set(cnt.values()) == {12}

# the example shown on screen: groups {1,12}+{2,11}, {3,10}+{4,9}, {5,8}+{6,7}
ex = {1: 2, 2: 12, 12: 11, 11: 1, 3: 4, 4: 10, 10: 9, 9: 3, 5: 6, 6: 8, 8: 7, 7: 5}
assert ex in sols
# a loop that never touches its partner fails: try 1 -> 2 -> 3 (not 12)
assert ex[ex[1]] == 12

# --- solution 2: group the six pairs, then join each group
groupings = 5 * 3 * 1
assert groupings == 15 == comb(6, 2) * comb(4, 2) * comb(2, 2) // factorial(3)
assert groupings * 2 ** 3 == 120
# the two ways to join {a, 13-a} with {b, 13-b} are the two directions of one loop
a, b = 1, 2
loopA = [a, b, 13 - a, 13 - b]          # 1 -> 2 -> 12 -> 11 -> 1
loopB = [a, 13 - b, 13 - a, b]          # 1 -> 11 -> 12 -> 2 -> 1
assert loopB == [loopA[0]] + loopA[:0:-1]  # loopB is loopA run backwards

# --- traps
assert 15 == groupings                    # A: forgot the 2 ways to join each group
assert 60 == 15 * 2 * 2                   # B: only two of the three groups doubled
assert 720 == 15 * 6 * 8                  # D: groups in order (3! = 6)
assert 960 == 15 * 4 ** 3                 # E: four ways per group
# E's "four ways": f(1) in {2, 11} and f(2) chosen freely is wrong, because f(1)=2 forces f(2)=12
assert all(f[2] == 12 for f in sols if f[1] == 2)

# --- variant: {1..8}, f(f(n)) = 9 - n -> 12
assert count_dfs(8) == 12 == count_brute(8)
assert 6 * 2 == 12                        # solution-1 style: 6 choices for f(1), then 2
assert 3 * 2 ** 2 == 12                   # solution-2 style: 3 groupings x 2 x 2
# bonus remark: odd number of pairs leaves one pair alone -> zero (e.g. {1..10})
assert count_dfs(10) == 0
assert count_brute(6) == 0

print("all checks pass: answer 120 (C); variant 12")
