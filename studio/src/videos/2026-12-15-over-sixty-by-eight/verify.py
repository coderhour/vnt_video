"""Checks for 2026-12-15-over-sixty-by-eight (amc_practice_amc10_mock_test_template:c2-114).
Q: how many subsets of {1..15} have a sum that is a multiple of 8 and greater than 60? Answer 2048 (choice C, index 2).
Variant: subsets of {1..8}, sum a multiple of 4 and greater than 18. Answer 32."""
from itertools import combinations
from collections import Counter

def sums(n):
    out = [0]
    for k in range(1, n + 1):
        out = out + [s + k for s in out]
    return out  # one entry per subset

CHOICES = [1024, 2047, 2048, 4096, 16384]
CORRECT_INDEX = 2

# --- brute force of the question ---
S = sums(15)
assert len(S) == 2 ** 15 == 32768
mult8 = [s for s in S if s % 8 == 0]
assert len(mult8) == 4096                     # choice D (forgets "over 60")
answer = sum(1 for s in mult8 if s > 60)
assert answer == 2048 == CHOICES[CORRECT_INDEX]
assert 2 ** 15 // 2 == 16384                   # choice E = half of all (forgets "multiple of 8")
n60 = S.count(60)
assert sum(1 for s in S if s > 60) == (32768 - n60) // 2 < 16384   # true count over 60 is a bit less than half
assert sum(1 for s in S if s == 60) > 0 and 60 % 8 != 0   # sum 60 exists, but is not a multiple of 8
assert sum(range(1, 16)) == 120 == 8 * 15

# --- Solution 1: families of eight (fix the other 12 numbers, toggle 1, 2, 4) ---
others = [k for k in range(1, 16) if k not in (1, 2, 4)]
assert len(others) == 12
helpers = sorted(a + b + c for a in (0, 1) for b in (0, 2) for c in (0, 4))
assert helpers == list(range(8))              # 1, 2, 4 make 0..7, once each
fam = 0
for r in range(13):
    for comb in combinations(others, r):
        base = sum(comb)
        hits = [h for h in helpers if (base + h) % 8 == 0]
        assert len(hits) == 1                 # exactly one per family
        fam += 1
assert fam == 2 ** 12 == 4096
# worked example on screen: others {3, 9, 14} -> base 26, add 6 (= 2 + 4) -> 32
assert 3 + 9 + 14 == 26 and [h for h in helpers if (26 + h) % 8 == 0] == [6] and 26 + 6 == 32
# the family of {3,9,14}: sums 26..33
assert [26 + h for h in helpers] == list(range(26, 34))

# --- mirror: set <-> leftover set, sums add to 120 ---
for s in S:
    assert (s % 8 == 0) == ((120 - s) % 8 == 0)
    assert s != 60 or s % 8 != 0
# multiples of 8 from 0 to 120 pair up around 60
m = list(range(0, 121, 8))
assert len(m) == 16 and [x for x in m if x < 60] == [0, 8, 16, 24, 32, 40, 48, 56]
assert all(120 - x in m for x in m)
assert 4096 // 2 == 2048
# example pair on screen: {3,9,14,2,4} sum 32 <-> leftover sum 88
ex = {2, 3, 4, 9, 14}
assert sum(ex) == 32 and 120 - 32 == 88 and sum(set(range(1, 16)) - ex) == 88 and 88 % 8 == 0

# --- Solution 2: remainder buckets stay flat ---
def buckets(nums, m=8):
    c = Counter({0: 1})
    hist = []
    for k in nums:
        new = Counter()
        for r, v in c.items():
            new[r] += v
            new[(r + k) % m] += v
        c = new
        hist.append([c[r] for r in range(m)])
    return hist
h = buckets([1, 2, 4])
assert h[0] == [1, 1, 0, 0, 0, 0, 0, 0]
assert h[1] == [1, 1, 1, 1, 0, 0, 0, 0]
assert h[2] == [1] * 8                         # flat after 1, 2, 4
order = [1, 2, 4] + others
h = buckets(order)
for i in range(2, 15):
    assert h[i] == [2 ** (i - 2)] * 8          # flat stays flat, doubles each step
assert h[-1] == [4096] * 8
# flat + flat shifted by any k is flat doubled (e.g. adding 3 to [1]*8)
flat = [1] * 8
assert [flat[r] + flat[(r - 3) % 8] for r in range(8)] == [2] * 8
# natural order 1..15 also ends flat (bucket 0 = 4096), and is flat from step 4 on
hn = buckets(range(1, 16))
assert hn[-1] == [4096] * 8
assert hn[2] != [1] * 8                        # 1,2,3 alone is NOT flat: why we pick 1,2,4

# --- traps ---
assert 4096 // 4 == 1024                       # A: halving one time too many
assert 2048 - 1 == 2047                        # B: taking away one set too many
assert sum(1 for s in mult8 if s >= 60) == 2048  # >= 60 vs > 60 makes no difference
assert 0 % 8 == 0 and not 0 > 60               # empty set is a multiple of 8 but already out

# --- Variant: {1..8}, multiple of 4, greater than 18 ---
V = sums(8)
assert len(V) == 256 and sum(range(1, 9)) == 36 and 36 % 4 == 0 and 18 % 4 != 0
vm = [s for s in V if s % 4 == 0]
assert len(vm) == 64 == 2 ** 8 // 4
assert sorted(a + b for a in (0, 1) for b in (0, 2)) == [0, 1, 2, 3]
vans = sum(1 for s in vm if s > 18)
assert vans == 32 == 2 ** 6 // 2
print("all checks pass: answer", answer, "variant", vans)
