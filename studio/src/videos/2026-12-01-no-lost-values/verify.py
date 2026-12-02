"""Verification for 2026-12-01-no-lost-values
(amc_practice_amc10_counting_template:c2-059).

Question: how many f: {1..5} -> {1..5} have
  #distinct{f(f(1)),...,f(f(5))} == #distinct{f(1),...,f(5)} ?
Choices: 120, 196, 1185, 1305, 3125; correct_index 3 -> 1305.
"""
from itertools import product, permutations
from math import comb, factorial


def good(f, n):
    vals = {f[x] for x in range(n)}
    vals2 = {f[f[x]] for x in range(n)}
    return len(vals2) == len(vals)


def brute(n):
    return sum(good(f, n) for f in product(range(n), repeat=n))


def formula_terms(n):
    # value set S of size k: C(n,k) ways, f shuffles S (k!), others pick in S (k^(n-k))
    return [comb(n, k) * factorial(k) * k ** (n - k) for k in range(1, n + 1)]


# --- main question ---
N = 5
total = brute(N)
terms = formula_terms(N)
assert terms == [5, 160, 540, 480, 120], terms
assert sum(terms) == total == 1305
choices = [120, 196, 1185, 1305, 3125]
assert choices.index(total) == 3  # bank correct_index

# Key claim: good  <=>  f is one-to-one on its own value set S (f shuffles S)
for f in product(range(N), repeat=N):
    S = {f[x] for x in range(N)}
    shuffles = {f[s] for s in S} == S
    assert good(f, N) == shuffles

# Every good f also has image exactly S after the shuffle (outsiders land in S)
# Step counts used in narration, case k=2 / k=3
assert comb(5, 2) == 10 and factorial(2) == 2 and 2 ** 3 == 8 and 10 * 2 * 8 == 160
assert comb(5, 3) == 10 and factorial(3) == 6 and 3 ** 2 == 9 and 10 * 6 * 9 == 540
assert comb(5, 4) == 5 and factorial(4) == 24 and 4 ** 1 == 4 and 5 * 24 * 4 == 480

# Solution 2 (loops and one-step tails): count by number of tail numbers m = 5 - k
tails = [comb(5, m) * factorial(5 - m) * (5 - m) ** m for m in range(0, 5)]
assert tails == [120, 480, 540, 160, 5] and sum(tails) == 1305
# picture rule: good <=> every arrow lands on a loop number (a number on a cycle)
for f in product(range(N), repeat=N):
    cyc = set()
    for x in range(N):
        y = x
        for _ in range(N):
            y = f[y]
        # y is on a cycle; collect that cycle
        z = y
        while True:
            cyc.add(z)
            z = f[z]
            if z == y:
                break
    assert good(f, N) == all(f[x] in cyc for x in range(N))

# --- traps ---
one_to_one = sum(1 for f in product(range(N), repeat=N) if len(set(f)) == N)
assert one_to_one == 120                     # A: only one-to-one functions
fix_values = sum(1 for f in product(range(N), repeat=N) if all(f[f[x]] == f[x] for x in range(N)))
assert fix_values == 196                     # B: f keeps each value fixed
assert sum(terms[:4]) == 1185 == 1305 - 120  # C: leave out the one-to-one ones
assert N ** N == 3125                        # E: every function, no rule
# 196 = 5 + 80 + 90 + 20 + 1 (fixing instead of shuffling: k! -> 1)
assert [comb(5, k) * k ** (5 - k) for k in range(1, 6)] == [5, 80, 90, 20, 1]

# surprise hook: constant function passes
f = (2, 2, 2, 2, 2)
assert good(f, N)
# example that fails (used on screen): 1->2, 2->3, 3->3, 4->3, 5->3 ; values {2,3}, twice {3}
f = (1, 2, 2, 2, 2)  # 0-indexed: 1->2,2->3,3->3,4->3,5->3
assert {f[x] for x in range(5)} == {1, 2} and {f[f[x]] for x in range(5)} == {2}
assert not good(f, N)
# example that passes (used on screen): 1->2, 2->1, 3->1, 4->2, 5->2 ; values {1,2} swapped
f = (1, 0, 0, 1, 1)
assert good(f, N)
# example k=3 shown in sol2: 1->2,2->3,3->1 (loop), 4->1, 5->3
f = (1, 2, 0, 0, 2)
assert good(f, N)

# --- variant: {1,2,3,4} ---
vt = formula_terms(4)
assert vt == [4, 48, 72, 24], vt
assert brute(4) == sum(vt) == 148
assert comb(4, 2) * 2 * 2 ** 2 == 48 and comb(4, 3) * 6 * 3 == 72

print("all checks passed: 1305 (main), 148 (variant)")
