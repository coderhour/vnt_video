"""Verification for 2026-12-01-couples-ten-chairs (amc_practice_amc10_counting_template:c2-029).

Five married couples, round table, 10 numbered chairs, men/women alternate, no one next to own partner.
Answer 3120 (choice C, index 2). Variant: 4 couples, 8 numbered chairs -> 96.
Chairs are 1..n*2; chair 1 and chair 2n are neighbours.
"""
from itertools import permutations
from math import factorial

def brute(n):
    """Full brute force over all seatings of n couples (person k<n = man k, k>=n = woman k-n)."""
    N = 2 * n
    count = 0
    for perm in permutations(range(N)):          # perm[c] = person in chair c (0-indexed)
        ok = True
        for c in range(N):
            a, b = perm[c], perm[(c + 1) % N]
            if (a < n) == (b < n):               # same sex side by side
                ok = False; break
            if a % n == b % n:                   # partners side by side
                ok = False; break
        if ok:
            count += 1
    return count

def men_count(n):
    """Women Ava.. fixed in chairs 1,3,5,..; count the men's seatings (chairs 2,4,..,2n)."""
    women_chair = {j: 2 * j + 1 for j in range(n)}          # woman j in chair 2j+1
    gaps = [2 * j + 2 for j in range(n)]                     # chair 2n is next to chair 1
    def nb(c):
        return {(c - 2) % (2 * n) + 1, c % (2 * n) + 1}       # neighbours of chair c (1-indexed)
    sols = []
    for p in permutations(range(n)):                         # man p[k] sits in gaps[k]
        if all(women_chair[p[k]] not in nb(gaps[k]) for k in range(n)):
            sols.append({p[k]: gaps[k] for k in range(n)})   # man -> chair
    return sols

# ---- main question ----
M5 = men_count(5)
assert len(M5) == 13
assert brute(5) == 3120 == 2 * factorial(5) * 13
choices = [1560, 2880, 3120, 3360, 10560]
assert choices.index(3120) == 2   # correct_index 2

# Each man's allowed chairs: the three far from his wife (Adam = man 0, wife Ava in chair 1)
names = ["Adam", "Ben", "Carl", "Dan", "Ed"]
allowed = {m: sorted({s[m] for s in M5}) for m in range(5)}
assert allowed[0] == [4, 6, 8]          # chair 6 is straight across from chair 1
assert allowed[1] == [6, 8, 10] and allowed[2] == [2, 8, 10] and allowed[3] == [2, 4, 10] and allowed[4] == [2, 4, 6]
for m in range(5):
    across = (2 * m + 1 + 5 - 1) % 10 + 1
    assert across in allowed[m]
    assert sorted(allowed[m]) == sorted({(across - 3) % 10 + 1, across, (across + 1) % 10 + 1})

# Solution 1: casework on Adam's chair: 4 + 5 + 4
by_adam = {c: [s for s in M5 if s[0] == c] for c in (4, 6, 8)}
assert {c: len(v) for c, v in by_adam.items()} == {4: 4, 6: 5, 8: 4}
# Adam in chair 6: Ben in 8 or 10, Ed in 2 or 4, then Carl/Dan fill the rest: 1 + 2 + 1 + 1
sub = {}
for s in by_adam[6]:
    sub[(s[1], s[4])] = sub.get((s[1], s[4]), 0) + 1
assert sub == {(8, 2): 1, (8, 4): 2, (10, 2): 1, (10, 4): 1}
# Adam in chair 4: Ed in 2 -> 1 way; Ed in 6 -> Dan in 2 (2 ways) or Dan in 10 (1 way)
sub4 = {}
for s in by_adam[4]:
    sub4[(s[4], s[3])] = sub4.get((s[4], s[3]), 0) + 1
assert sub4 == {(2, 10): 1, (6, 2): 2, (6, 10): 1}
# mirror: chair c -> 2 - c (mod 10) swaps Bea<->Eve, Cleo<->Dina (and their men)
def mirror(s):
    swap = {0: 0, 1: 4, 4: 1, 2: 3, 3: 2}
    return {swap[m]: (2 - c - 1) % 10 + 1 for m, c in s.items()}
mirrored = [mirror(s) for s in by_adam[4]]
assert all(s in by_adam[8] for s in mirrored) and len(mirrored) == len(by_adam[8])

# Women's order doesn't matter: every one of the 120 orders leaves 13 men's seatings
assert brute(5) == 2 * 120 * 13

# Solution 2: the code word + spin trick. Code letter per man: X = straight across from his wife, R / L = the men's chair two numbers up / down from across
def code(s):
    out = ""
    for m in range(5):
        across = (2 * m + 1 + 5 - 1) % 10 + 1
        d = (s[m] - across) % 10
        out += {0: "X", 2: "R", 8: "L"}[d]
    return out
codes = sorted(code(s) for s in M5)
assert len(set(codes)) == 13
valid = set(codes)
# rotating a valid code word (Adam's letter to Ben, ...) gives a valid code word
for w in valid:
    assert w[-1] + w[:-1] in valid
# constant words: exactly 3, all valid
assert {"XXXXX", "LLLLL", "RRRRR"} <= valid
# every other word has 5 different rotations
others = valid - {"XXXXX", "LLLLL", "RRRRR"}
for w in others:
    assert len({w[i:] + w[:i] for i in range(5)}) == 5
assert len(others) == 10   # two groups of five
# so the men's count = 3 + (multiple of 5): ends in 3 or 8
assert len(M5) % 5 == 3
# choices / 240: 6.5, 12, 13, 14, 44 -> only 13 is whole and 3 more than a multiple of 5
men_from_choice = [c / 240 for c in choices]
assert men_from_choice == [6.5, 12, 13, 14, 44]
fits = [c for c, m in zip(choices, men_from_choice) if m == int(m) and int(m) % 5 == 3]
assert fits == [3120]

# ---- traps ----
assert 120 * 13 == 1560                     # A: forgot women can take either set of chairs
assert 240 * 12 == 2880 and 240 * 14 == 3360  # B, D: men's count one short / one over
# E: each man banned from only ONE chair (say, the chair just clockwise of his wife) -> derangements
def one_ban():
    cnt = 0
    for p in permutations(range(5)):
        # man p[k] in gap k (chair 2k+2); ban the gap clockwise of his wife: gap index = wife index
        if all(p[k] != k for k in range(5)):
            cnt += 1
    return cnt
assert one_ban() == 44 and 240 * 44 == 10560
# 2*120*44 also = no-partner rule only on one side
# Hook fact: of the 120 ways to seat the men, only 13 keep couples apart (most fail)
assert 120 - 13 == 107 and 107 > 60

# ---- variant: 4 couples, 8 numbered chairs ----
M4 = men_count(4)
assert len(M4) == 2
assert brute(4) == 2 * factorial(4) * 2 == 96
# Adam (wife Ava in chair 1) can't take 2 or 8 -> chair 4 or 6, one seating each
assert sorted(s[0] for s in M4) == [4, 6]
print("all checks pass: 3120; variant 96")
