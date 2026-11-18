"""Verify every number in the Stars and bars video and its short (run: python3 verify.py)."""
from itertools import product, combinations
from math import comb, prod


def share(n, k, lo=None, hi=None):
    """Brute force: ordered k-tuples of integers with sum n, lo[i] <= x[i] <= hi[i]."""
    lo = lo or [0] * k
    hi = hi or [n] * k
    return [t for t in product(*[range(lo[i], max(hi[i], lo[i]) + 1) for i in range(k)]) if sum(t) == n]


def rows(n, k):
    """All star/bar rows: n stars, k-1 bars, as strings."""
    L = n + k - 1
    out = []
    for bars in combinations(range(L), k - 1):
        out.append("".join("|" if i in bars else "*" for i in range(L)))
    return out


def decode(row):
    return tuple(len(p) for p in row.split("|"))


# --- The formula, checked by brute force for small n, k ---
for n in range(0, 13):
    for k in range(1, 7):
        assert len(share(n, k)) == comb(n + k - 1, k - 1) == comb(n + k - 1, n)

# --- Bijection: rows <-> sharings (proof) ---
for n in range(0, 9):
    for k in range(1, 5):
        rs = rows(n, k)
        decoded = [decode(r) for r in rs]
        assert len(set(decoded)) == len(rs)                 # different rows -> different sharings
        assert sorted(decoded) == sorted(share(n, k))       # every sharing appears

# intro list window (no count shown)
assert all(t in share(10, 3) for t in [(10,0,0),(9,1,0),(9,0,1),(8,2,0),(8,1,1),(8,0,2),(7,3,0)])

# --- says: 3 candies, 2 kids -> (0,3),(1,2),(2,1),(3,0): 4 = (3+2-1) choose 1 ---
assert share(3, 2) == [(0, 3), (1, 2), (2, 1), (3, 0)]
assert 3 + 2 - 1 == 4 and comb(4, 1) == 4

# --- proof: 6 cookies, 3 kids (Ava, Ben, Cy) ---
assert decode("**|***|*") == (2, 3, 1)       # L4
assert decode("**||****") == (2, 0, 4)       # L5: Ben gets zero
assert decode("||******") == (0, 0, 6)       # L5 flash
assert decode("***|*|**") == (3, 1, 2)       # L6 sharing chip -> row
# (the two bars are identical: swapping them gives the same row, so the bar spots are a choose, not 8 x 7)
assert decode("****|***|***") == (4, 3, 3) and decode("*||**|||*") == (1, 0, 2, 0, 0, 1)
assert decode("*****|******|*****") == (5, 6, 5) and decode("**|***|*|***") == (2, 3, 1, 3) and decode("*********|||") == (9, 0, 0, 0)
assert 3 * 2 * 1 == 6 and decode("*|**") == (1, 2)
assert 6 + 2 == 8 and 8 * 7 // 2 == 28 and comb(8, 2) == 28 == len(share(6, 3))
# hook: 10 candies, 3 kids: 12 spots, 12 choose 2 = 12*11/2 = 66
assert 10 + 2 == 12 and 12 * 11 // 2 == 66 and comb(12, 2) == 66 == len(share(10, 3))
# general: k boxes -> k-1 bars; n + (k-1) spots
assert all(len(r) == n + k - 1 and r.count("|") == k - 1 for n in range(5) for k in range(1, 5) for r in rows(n, k))

# --- Example 1 (bank amc_practice_amc10_counting_template:c1-257, d2; answer 126; choices hidden) ---
# 6 flavors, 4 scoops, repeats allowed, order doesn't matter = multisets of size 4 from 6
cups = {tuple(sorted(c)) for c in product(range(6), repeat=4)}
assert len(cups) == 126
assert 4 + 6 - 1 == 9 and 6 - 1 == 5 and comb(9, 5) == comb(9, 4) == 126
assert 9 * 8 * 7 * 6 == 3024 and 4 * 3 * 2 * 1 == 24 and 3024 // 24 == 126

# --- Example 2 (bank amc_practice_amc10_counting_template:c1-251, d1/2.5; answer 153) ---
# Choices changed from the bank's (120, 136, 153, 171, 231) to 120, 153, 171, 210, 231, each with a story.
ex2 = share(20, 3, lo=[3, 1, 0], hi=[20, 20, 20])
assert len(ex2) == 153
assert 20 - 3 - 1 == 16 and 16 + 2 == 18 and 18 * 17 // 2 == 153 and comb(18, 2) == 153
choices2 = [120, 153, 171, 210, 231]
assert choices2[1] == 153
assert comb(22, 2) == 231 == len(share(20, 3))                     # forget both minimums
assert 20 - 1 == 19 and comb(21, 2) == 210 == len(share(20, 3, lo=[0, 1, 0]))   # forget only x's three
assert 20 - 3 == 17 and comb(19, 2) == 171 == len(share(20, 3, lo=[3, 0, 0]))   # forget only y's one
assert comb(16, 2) == 120 and 16 * 15 // 2 == 120                   # bars chosen among the 16 stars only
# tip line: "every box needs at least one: hand out one each first"
for n in range(1, 12):
    for k in range(1, 5):
        assert len(share(n, k, lo=[1] * k)) == (comb(n - 1, k - 1) if n >= k else 0)

# --- Example 3 (bank amc_practice_amc10_counting_template:c1-276, d2/4.15; answer 219) ---
# Choice 216 (no story in the bank) replaced by 84.
nums = [m for m in range(1000, 10000) if sum(map(int, str(m))) == 10]
assert len(nums) == 219
assert 10 - 1 == 9 and 9 + 3 == 12 and 12 * 11 * 10 == 1320 and 1320 // 6 == 220 and comb(12, 3) == 220
assert len(share(9, 4)) == 220                       # first digit = 1 + a, a + b + c + d = 9
# only bad row: a = 9 (first digit 10); b, c, d <= 9 always since they share 9 stars
bad = [t for t in share(9, 4) if 1 + t[0] > 9 or max(t[1:]) > 9]
assert bad == [(9, 0, 0, 0)]                         # "ten, zero, zero, zero"
assert 220 - 1 == 219
choices3 = [84, 219, 220, 282, 286]
assert choices3[1] == 219
assert comb(13, 3) == 286 == len(share(10, 4))       # first digit allowed to be zero
assert len([t for t in share(10, 4) if max(t) == 10]) == 4 and 286 - 4 == 282 == len(share(10, 4, hi=[9] * 4))
assert 10 - 4 == 6 and comb(9, 3) == 84 == len(share(10, 4, lo=[1] * 4))   # every digit at least one
assert 84 != 219 and len([m for m in nums if "0" not in str(m)]) == 84

# --- Traps ---
# Trap 1: one bar per box: 3 candies, 2 kids, 2 bars -> 5 choose 2 = 10, but the list has 4
assert comb(3 + 2, 2) == 10 and len(share(3, 2)) == 4
# Trap 2: different toys: 3 different toys, 2 kids -> 2*2*2 = 8, stars and bars says 4
assert len(list(product(range(2), repeat=3))) == 8 == 2 * 2 * 2 and comb(4, 1) == 4

# --- Short: numbers only from the long video ---
assert comb(8, 2) == 28 and decode("**|***|*") == (2, 3, 1) and comb(9, 4) == 126 and 4 + 5 == 9

print("all checks pass")
