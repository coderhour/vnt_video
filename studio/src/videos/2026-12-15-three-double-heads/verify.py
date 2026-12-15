"""Verify c4-110 (amc_practice_amc10_mixed_template): 10 flips, exactly 3 HH places -> 187 (choice D, index 3)."""
from itertools import product, combinations
from math import comb
from collections import Counter

CHOICES = [47, 84, 120, 187, 404]
CORRECT_INDEX = 3


def doubles(s):
    return sum(1 for i in range(len(s) - 1) if s[i] == 'H' and s[i + 1] == 'H')


def blocks(s):
    return sum(1 for i in range(len(s)) if s[i] == 'H' and (i == 0 or s[i - 1] == 'T'))


def brute(n, k):
    return sum(1 for s in product('HT', repeat=n) if doubles(s) == k)


# --- main answer, brute force ---
ans = brute(10, 3)
assert ans == 187 == CHOICES[CORRECT_INDEX]
assert doubles('HHHT') == 2 and doubles('HHHH') == 3  # prompt example, hook claim

# --- rule: doubles = heads - blocks (every string of length 10) ---
for s in product('HT', repeat=10):
    assert doubles(s) == s.count('H') - blocks(s)
assert doubles('HHHHH') == 4  # "a block of five heads holds four doubles"


# --- Solution 1: by heads h, blocks r = h - 3 ---
def sol1(n, k):
    parts = {}
    for h in range(n + 1):
        r = h - k
        if r < 1:
            continue
        splits = comb(h - 1, r - 1)       # cut h heads into r blocks
        gaps = n - h + 1                  # gaps around n-h tails
        place = comb(gaps, r)             # one block per gap
        if place:
            parts[h] = (splits, gaps, place, splits * place)
    return parts

p = sol1(10, 3)
assert p == {4: (1, 7, 7, 7), 5: (4, 6, 15, 60), 6: (10, 5, 10, 100), 7: (20, 4, 1, 20)}, p
# brute check of each case
for h, (_, _, _, cnt) in p.items():
    assert cnt == sum(1 for s in product('HT', repeat=10) if doubles(s) == 3 and s.count('H') == h)
assert 6 * 5 // 2 == 15 and 4 * 15 == 60
assert 5 * 4 // 2 == 10 and comb(5, 3) == comb(5, 2) == 10 and 10 * 10 == 100
assert 6 * 5 * 4 // 6 == 20 and comb(6, 3) == 20
assert 7 + 60 + 100 + 20 == 187
# 8 heads in 5 blocks: needs 4 separating tails, only 2 tails
assert 5 - 1 == 4 and 10 - 8 == 2 and comb(3, 5) == 0


# --- Solution 2: squash the extras (7 flips, r lone heads, none touching), share 3 extras ---
def lone(n, r):
    return sum(1 for s in product('HT', repeat=n) if s.count('H') == r and doubles(s) == 0)

def share(extras, r):
    return sum(1 for t in product(range(extras + 1), repeat=r) if sum(t) == extras)

sol2 = {r: (lone(7, r), share(3, r)) for r in range(1, 6)}
assert sol2 == {1: (7, 1), 2: (15, 4), 3: (10, 10), 4: (1, 20), 5: (0, 35)}, sol2
assert sum(a * b for a, b in sol2.values()) == 187
assert 15 * 4 == 60 and 10 * 10 == 100 and 1 * 20 == 20
# two lone heads in 7 flips: five tails, six gaps, pick two
assert comb(6, 2) == 15
# the four ways to share 3 extras between two heads
assert sorted(t for t in product(range(4), repeat=2) if sum(t) == 3) == [(0, 3), (1, 2), (2, 1), (3, 0)]
assert ['HTHTHTH'] == [''.join(s) for s in product('HT', repeat=7) if s.count('H') == 4 and doubles(s) == 0]

# --- Traps ---
dist = Counter(doubles(s) for s in product('HT', repeat=10))
assert dist[4] == 116                                   # "exactly four doubles alone adds 116"
assert sum(v for k, v in dist.items() if k >= 3) == 404  # E: at least three
assert comb(9, 3) == 84                                  # B: pick 3 of the 9 neighbour places
assert comb(10, 3) == 120 == 10 * 9 * 8 // 6             # C: pick 3 of all 10 flips
assert 47 < 60                                           # A: five-heads case alone gives 60
# B story: "some picks fill many ways, and some can't be filled at all"
fills = Counter()
for pick in combinations(range(9), 3):
    c = sum(1 for s in product('HT', repeat=10)
            if {i for i in range(9) if s[i] == s[i + 1] == 'H'} == set(pick))
    fills[c] += 1
assert fills[0] > 0 and any(c > 1 for c in fills)
def fill_count(pick):
    return sum(1 for s in product('HT', repeat=10)
               if {i for i in range(9) if s[i] == s[i + 1] == 'H'} == set(pick))
assert fill_count((0, 1, 3)) == 0   # places 1, 2, 4: forces a 4th double (brief's 'can't be filled' example)
assert fill_count((0, 1, 2)) > 1    # places 1, 2, 3 (HHHH first): many fillings
print('pick 1,2,3 fills', fill_count((0, 1, 2)))
# example strings used on screen
for s, d, h, b in [('THHHTTHHTH', 3, 6, 3), ('HHHT', 2, 3, 1)]:
    assert (doubles(s), s.count('H'), blocks(s)) == (d, h, b)
squashed = 'THTTHTH'   # THHHTTHHTH with the 3 extras (flips 3, 4, 8) pulled out
assert len(squashed) == 7 and doubles(squashed) == 0 and squashed.count('H') == 3
assert ''.join(c for i, c in enumerate('THHHTTHHTH') if i not in (2, 3, 7)) == squashed
print('B fillings per pick:', dict(sorted(fills.items())))

# --- Variant: 8 flips, exactly 3 doubles -> 39 ---
v = brute(8, 3)
assert v == 39
pv = sol1(8, 3)
assert pv == {4: (1, 5, 5, 5), 5: (4, 4, 6, 24), 6: (10, 3, 1, 10)}, pv
assert 4 * 6 == 24 and 5 + 24 + 10 == 39
# 7 heads, 1 tail: 4 blocks need 3 separating tails
assert 8 - 7 == 1 < 3
# variant answer never spoken before its pause
assert 39 not in (7, 15, 60, 10, 100, 20, 187, 84, 116, 404, 120, 47, 4, 5, 6, 3, 9, 2)

print('main', ans, 'variant', v, 'cases', p, 'dist', sorted(dist.items()))
print('OK')
