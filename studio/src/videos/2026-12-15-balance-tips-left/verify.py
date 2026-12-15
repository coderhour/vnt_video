"""Verify c2-129 (balance with weights 1,3,9,27,81,243). Run: python3 verify.py"""
from itertools import product
from math import comb

W = [1, 3, 9, 27, 81, 243]
CHOICES = [141, 182, 223, 264, 364]
CORRECT_INDEX = 2


def brute(weights, cond):
    n = 0
    for p in product((-1, 0, 1), repeat=len(weights)):  # 1 = left, -1 = right, 0 = off
        L = sum(w for w, s in zip(weights, p) if s == 1)
        R = sum(w for w, s in zip(weights, p) if s == -1)
        nl, nr = p.count(1), p.count(-1)
        if cond(L, R, nl, nr):
            n += 1
    return n


ans = brute(W, lambda L, R, nl, nr: L > R and nl > nr)
assert ans == 223 == CHOICES[CORRECT_INDEX]

# key fact: every weight beats the sum of all smaller ones; 1+3+9+27 = 40 < 81
for i, w in enumerate(W):
    assert w > sum(W[:i])
assert 1 + 3 + 9 + 27 == 40 < 81

# left heavier <=> heaviest weight used is on the left
for p in product((-1, 0, 1), repeat=6):
    L = sum(w for w, s in zip(W, p) if s == 1)
    R = sum(w for w, s in zip(W, p) if s == -1)
    used = [i for i in range(6) if p[i] != 0]
    assert (L > R) == (bool(used) and p[max(used)] == 1)

# placements with left heavier = 364 = 1+3+...+243 = (729-1)/2
assert brute(W, lambda L, R, nl, nr: L > R) == 364 == sum(W) == (3**6 - 1) // 2


def ties(k):  # k small weights, equal numbers on each pan
    return sum(comb(k, j) * comb(k - j, j) for j in range(k // 2 + 1))


def small_counts(k):  # placements of k small weights by (left count a, right count b)
    good = tie = 0
    for p in product((-1, 0, 1), repeat=k):
        a, b = p.count(1), p.count(-1)
        good += b <= a
        tie += a == b
    return good, tie


T = [ties(k) for k in range(6)]
assert T == [1, 1, 3, 7, 19, 51] and sum(T) == 82
rows = []
for k in range(6):
    good, tie = small_counts(k)
    assert tie == T[k]
    assert good == (3**k + T[k]) // 2
    rows.append(good)
assert rows == [1, 2, 6, 17, 50, 147] and sum(rows) == 223
# spoken tie counts
assert 1 + 3 * 2 == 7            # three small weights
assert 1 + 4 * 3 + comb(4, 2) == 19 and 4 * 3 == 12 and comb(4, 2) == 6
assert 1 + 5 * 4 + comb(5, 2) * comb(3, 2) == 51 and 5 * 4 == 20 and comb(5, 2) * 3 == 30
# spoken rows
assert (9 + 3) // 2 == 6 and 9 - 3 == 6 and 6 // 2 == 3 and 3 + 3 == 6
assert (27 + 7) // 2 == 17 and (81 + 19) // 2 == 50 and (243 + 51) // 2 == 147
# k=1 by hand: weight 1 left or off works, right ties count 1-1
assert small_counts(1) == (2, 1)
# k=2 ties: both off, or one each side (2 ways)
assert sum(1 for p in product((-1, 0, 1), repeat=2) if p.count(1) == p.count(-1)) == 3

# Solution 2: 364 - 82 = 282, half 141, +82 = 223
assert 364 - 82 == 282 and 282 // 2 == 141 and 141 + 82 == 223
assert brute(W, lambda L, R, nl, nr: L > R and nl - 1 > nr) == 141  # left ahead among small ones
assert sum(1 for p in product((-1, 0, 1), repeat=6)
           if sum(w for w, s in zip(W, p) if s == 1) > sum(w for w, s in zip(W, p) if s == -1)
           and p.count(1) - 1 == p.count(-1)) == 82   # ties among the small ones

# traps as spoken
assert (364 - 82) // 2 == 141            # A: strictly more among the smaller weights only
assert 364 // 2 == 182                   # B: half of 364
assert (364 + 2 * 82) // 2 == 264 and 2 * 82 == 164 and 364 + 164 == 528   # D: ties counted twice
assert 141 + 82 + 41 == 264
assert (3**6 - 1) // 2 == 364 and 3**6 == 729   # E: left heavier, count ignored
# B really is wrong: the counts don't split evenly
assert brute(W, lambda L, R, nl, nr: L > R and nl > nr) != 182

# Variant: weights 1, 2, 4, 8; left heavier AND left holds at least as many weights
V = [1, 2, 4, 8]
for i, w in enumerate(V):
    assert w > sum(V[:i])
assert 1 + 2 + 4 == 7 < 8
var = brute(V, lambda L, R, nl, nr: L > R and nl >= nr)
assert var == 35
assert 1 + 3 + 9 + 27 == 40
assert brute(V, lambda L, R, nl, nr: L > R) == 40
bad = brute(V, lambda L, R, nl, nr: L > R and nl < nr)
assert bad == 5
# bad: heaviest 4 on left, 1 and 2 both right (1); heaviest 8 on left, two of three small right, third off (3) or all three right (1)
assert 1 + 3 + 1 == 5 and comb(3, 2) == 3 and 40 - 5 == 35
assert var not in CHOICES

# Off-scale: figures have no lengths; weight blocks must not be drawn to mass scale (243:1 impossible anyway)
print("all checks pass: answer", ans, "variant", var)
