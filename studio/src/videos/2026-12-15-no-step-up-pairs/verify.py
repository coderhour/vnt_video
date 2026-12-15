"""Verify amc_practice_amc10_mixed_template:c4-136 (no k immediately followed by k+1 in orderings of 1..6)."""
from itertools import permutations, combinations
from math import factorial, comb

def links(p, step=1):
    return sum(1 for a, b in zip(p, p[1:]) if b == a + step)

def good(n, step=1):
    return sum(1 for p in permutations(range(1, n + 1)) if links(p, step) == 0)

# --- main answer (brute force)
G = {n: good(n) for n in range(1, 8)}
assert G[6] == 309
choices = [309, 360, 411, 600, 720]
assert choices[0] == G[6]  # correct_index 0 -> Choice A
assert (1, 3, 4, 2, 6, 5) and links((1, 3, 4, 2, 6, 5)) == 1  # example has 3 then 4

# --- Solution 1: glue + inclusion-exclusion, every spoken number
assert factorial(6) == 720 and factorial(5) == 120 and 5 * 120 == 600
assert comb(5, 2) == 10 and factorial(4) == 24 and 10 * 24 == 240
assert comb(5, 3) == 10 and factorial(3) == 6 and 10 * 6 == 60
assert comb(5, 4) == 5 and factorial(2) == 2 and 5 * 2 == 10
assert comb(5, 5) == 1 and factorial(1) == 1
assert 720 - 600 + 240 - 60 + 10 - 1 == 309
# each forced set of j links glues into 6-j tiles -> (6-j)! orderings (brute force over every link set)
LINKS = [(k, k + 1) for k in range(1, 6)]
for j in range(6):
    for S in combinations(LINKS, j):
        cnt = sum(1 for p in permutations(range(1, 7))
                  if all(p.index(b) == p.index(a) + 1 for a, b in S))
        assert cnt == factorial(6 - j), (S, cnt)
# example: links 3-4 and 4-5 -> tiles 345,1,2,6 -> 4 tiles
# a row like 3,4,5 is in both the 3-4 and 4-5 sets (subtracted twice)
# sum of single-link counts really is 600 (overlaps counted more than once)
assert sum(sum(1 for p in permutations(range(1, 7)) if p.index(b) == p.index(a) + 1) for a, b in LINKS) == 600

# --- Solution 2: erase the six. G(n) = (n-1) G(n-1) + (n-2) G(n-2)
def exactly_one(n):
    return sum(1 for p in permutations(range(1, n + 1)) if links(p) == 1)
assert G[2] == 1 and G[3] == 3
assert sorted(p for p in permutations(range(1, 4)) if links(p) == 0) == [(1, 3, 2), (2, 1, 3), (3, 2, 1)]
assert [p for p in permutations((1, 2)) if links(p) == 0] == [(2, 1)]
assert 3 * 3 + 2 * 1 == 11 == G[4]
assert 4 * 11 + 3 * 3 == 53 == G[5]
assert 5 * 53 == 265 and 4 * 11 == 44 and 265 + 44 == 309
for n in range(3, 8):
    assert G[n] == (n - 1) * G[n - 1] + (n - 2) * G[n - 2]
    assert exactly_one(n - 1) == (n - 2) * G[n - 2]   # glue the one banned pair: good ordering of n-2 tiles
# erasing the 6 from a good row: leftover has 0 or 1 links, and it is 1 exactly when 6 sat inside a link
case1 = case2 = 0
for p in permutations(range(1, 7)):
    if links(p):
        continue
    q = tuple(x for x in p if x != 6)
    assert links(q) <= 1
    if links(q) == 0:
        case1 += 1
    else:
        i = p.index(6)
        assert 0 < i < 5 and p[i + 1] == p[i - 1] + 1
        case2 += 1
assert case1 == 5 * 53 == 265 and case2 == 44
# case one: each good row of 1..5 has exactly 5 legal spots for the 6 (6 spots, not right after 5)
for q in permutations(range(1, 6)):
    if links(q) == 0:
        spots = sum(1 for i in range(6) if links(q[:i] + (6,) + q[i:]) == 0)
        assert spots == 5

# --- traps (bank choice_notes)
assert 720 - 600 + 240 == 360           # B: stop after adding back pairs
assert 720 - 309 == 411                 # C: rows that DO have a banned link
assert sum(1 for p in permutations(range(1, 7)) if links(p) > 0) == 411
assert 5 * 120 == 600                   # D: first sum only
assert factorial(6) == 720              # E: all orderings

# --- variant: no k immediately followed by k+2 (links 1-3, 2-4, 3-5, 4-6)
V = good(6, step=2)
assert V == 362
assert 4 * 120 == 480 and comb(4, 2) == 6 and 6 * 24 == 144 and comb(4, 3) == 4 and 4 * 6 == 24 and comb(4, 4) * 2 == 2
assert 720 - 480 + 144 - 24 + 2 == 362
for j in range(5):
    for S in combinations([(1, 3), (2, 4), (3, 5), (4, 6)], j):
        cnt = sum(1 for p in permutations(range(1, 7)) if all(p.index(b) == p.index(a) + 1 for a, b in S))
        assert cnt == factorial(6 - j)
assert V not in choices and V != 53

print("all checks pass: answer 309 (Choice A), variant 362")

# --- example rows used in brief.md
assert links((2, 5, 1, 4, 6, 3)) == 0 and links((3, 6, 4, 1, 5, 2)) == 0 and links((2, 5, 1, 4, 3)) == 0
assert [(a, b) for a, b in zip((6, 2, 1, 3, 4, 5), (2, 1, 3, 4, 5)) if b == a + 1] == [(3, 4), (4, 5)]
assert links((3, 4, 1, 5, 2)) == 1  # 3 6 4 1 5 2 with the 6 erased
print("brief examples ok")
