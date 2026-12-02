"""Verify c1-306 (amc_practice_amc8_mixed_template): climbing four-digit multiples of 9."""
from itertools import combinations as C

def climbing(n):
    s = str(n)
    return all(a < b for a, b in zip(s, s[1:]))

# --- brute force over every four-digit number
ans = [n for n in range(1000, 10000) if climbing(n) and n % 9 == 0]
choices = [11, 12, 14, 15, 17]
assert len(ans) == 14 and choices[2] == 14  # correct_index 2

# key: no zero, each set -> one number
assert all('0' not in str(n) for n in range(1000, 10000) if climbing(n))
sets = list(C(range(1, 10), 4))
assert len(sets) == len([n for n in range(1000, 10000) if climbing(n)])
# narration example: 8,2,5,1 -> only climbing order 1258
from itertools import permutations
assert [p for p in permutations((8, 2, 5, 1)) if list(p) == sorted(p)] == [(1, 2, 5, 8)]
assert 1 + 2 + 3 + 4 == 10 and 6 + 7 + 8 + 9 == 30
assert [m for m in range(10, 31) if m % 9 == 0] == [18, 27]

# --- total 18, by smallest digit
s18 = [c for c in sets if sum(c) == 18]
by_small = {k: [c for c in s18 if c[0] == k] for k in range(1, 7)}
assert by_small[1] == [(1,2,6,9),(1,2,7,8),(1,3,5,9),(1,3,6,8),(1,4,5,8),(1,4,6,7)]
assert by_small[2] == [(2,3,4,9),(2,3,5,8),(2,3,6,7),(2,4,5,7)]
assert by_small[3] == [(3,4,5,6)]
assert 18 - 1 == 17 and 18 - 2 == 16 and 18 - 3 == 15
assert 4 + 5 + 6 + 7 == 22 and not by_small[4]
assert len(s18) == 6 + 4 + 1 == 11

# --- total 27, by smallest digit
s27 = [c for c in sets if sum(c) == 27]
assert 2 + 7 + 8 + 9 == 26 and all(c[0] >= 3 for c in s27)
assert [c for c in s27 if c[0] == 3] == [(3, 7, 8, 9)] and 27 - 3 == 24
assert [c for c in s27 if c[0] == 4] == [(4, 6, 8, 9)]
assert [c for c in s27 if c[0] == 5] == [(5, 6, 7, 9)]
assert 6 + 7 + 8 + 9 == 30
assert len(s27) == 3 and 11 + 3 == 14

# --- solution 2: mirror d -> 10 - d, total S -> 40 - S
flip = lambda c: tuple(sorted(10 - d for d in c))
assert all(sum(flip(c)) == 40 - sum(c) for c in sets)
s13 = [c for c in sets if sum(c) == 13]
assert 40 - 27 == 13 and s13 == [(1,2,3,7),(1,2,4,6),(1,3,4,5)]
assert sorted(flip(c) for c in s13) == s27
assert 40 - 18 == 22

# --- traps (as spoken)
assert len(s18) == 11 and len(s27) == 3             # A: "the total-18 list alone", 3 total-27 sets left out
assert len(s18) + 1 == 12                           # B: stopped after first big set 3789
assert 2 + 2 + 5 + 9 == 18 and not climbing(2259) and 14 + 1 == 15   # D: 2259 sneaks in (sum 18, flat step 2-2)
no_zero_9 = [c for c in C(range(1, 10), 4) if sum(c) == 9]
with_zero_9 = [c for c in C(range(0, 10), 4) if sum(c) == 9]
assert no_zero_9 == []                              # E: "every set for nine needs a zero"
assert all(c[0] == 0 for c in with_zero_9)
assert with_zero_9 == [(0,1,2,6),(0,1,3,5),(0,2,3,4)] and 14 + len(with_zero_9) == 17   # E: 14 + 3 = 17

# --- variant: three-digit climbing multiples of 9
v = [n for n in range(100, 1000) if climbing(n) and n % 9 == 0]
assert len(v) == 10
assert [9 * k for k in range(1, 5)] == [9, 18, 27, 36] and 4 + 5 + 6 + 7 == 22
assert 1 + 2 + 3 == 6 and 7 + 8 + 9 == 24 and [m for m in range(6, 25) if m % 9 == 0] == [9, 18]
v3 = list(C(range(1, 10), 3))
assert [c for c in v3 if sum(c) == 9] == [(1,2,6),(1,3,5),(2,3,4)]
assert [c for c in v3 if sum(c) == 18] == [(1,8,9),(2,7,9),(3,6,9),(3,7,8),(4,5,9),(4,6,8),(5,6,7)]
g18 = {k: [c for c in v3 if sum(c) == 18 and c[0] == k] for k in range(1, 6)}
assert [len(g18[1]) + len(g18[2]), len(g18[3]), len(g18[4]), len(g18[5])] == [2, 2, 2, 1] and 2 + 2 + 2 + 1 == 7
assert 3 + 7 == 10
assert 1 + 4 + 7 == 12  # "like one four seven" example is not a multiple of 9

# --- 5589 is not climbing; no 27-set with a zero (needs 0 + three digits = 27 -> 9+9+9)
assert not climbing(5589)
assert not [c for c in C(range(0, 10), 4) if c[0] == 0 and sum(c) == 27]
print("all checks pass: answer 14 (C), variant 10")
