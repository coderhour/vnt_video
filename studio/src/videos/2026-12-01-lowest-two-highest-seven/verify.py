"""Verify c1-098: 4-digit codes (0000-9999), smallest digit exactly 2, largest exactly 7."""
from itertools import product
from math import factorial

def count(n, lo, hi):
    return sum(1 for c in product(range(10), repeat=n) if min(c) == lo and max(c) == hi)

choices = [46, 256, 302, 671, 1040]
ans = count(4, 2, 7)
assert ans == 302 and choices.index(ans) == 2, ans
assert "0527" == "".join(map(str, (0, 5, 2, 7)))  # example code is a valid 4-digit code

# hook: more codes than a year has days?  -> fewer (302 < 365)
assert ans < 365

MID = {3, 4, 5, 6}
codes = [c for c in product(range(10), repeat=4) if min(c) == 2 and max(c) == 7]
assert all(set(c) <= {2, 3, 4, 5, 6, 7} for c in codes)
by_mid = {k: sum(1 for c in codes if sum(d in MID for d in c) == k) for k in range(5)}
assert max(k for k in by_mid if by_mid[k]) == 2  # at most two middle digits
# Solution 1 casework, as spoken
assert 4 * 3 == 12 and 4 * 4 == 16 and 12 * 16 == 192 == by_mid[2]
assert 2 * 2 * 2 == 8 and 8 - 2 == 6 and 4 * 4 == 16 and 16 * 6 == 96 == by_mid[1]
assert 2 ** 4 == 16 and 16 - 2 == 14 == by_mid[0]
assert 192 + 96 + 14 == 302

# Solution 2: peel one end at a time
in27 = [c for c in product(range(10), repeat=4) if 2 <= min(c) and max(c) <= 7]
assert len(in27) == 6 ** 4 == 1296
no2 = [c for c in in27 if 2 not in c]
assert len(no2) == 5 ** 4 == 625
with2 = [c for c in in27 if 2 in c]
assert len(with2) == 1296 - 625 == 671
with2_no7 = [c for c in with2 if 7 not in c]
assert len(with2_no7) == 5 ** 4 - 4 ** 4 == 625 - 256 == 369
assert 671 - 369 == 302 == len([c for c in with2 if 7 in c])

# Traps as spoken
assert 1296 - 625 - 625 == 46                      # A: subtract both, never add back
neither = [c for c in in27 if 2 not in c and 7 not in c]
assert len(neither) == 4 ** 4 == 256               # removed twice
assert 46 + 256 == 302
assert len([c for c in product(range(10), repeat=4) if set(c) <= MID]) == 256  # B: middle digits only
assert all(2 not in c and 7 not in c for c in neither)  # none of them work
assert (2, 2, 3, 3) in with2 and 7 not in (2, 2, 3, 3)  # D: 671 still has codes with no 7
assert 1296 - 256 == 1040                           # E: remove only codes with neither end digit
assert (2, 2, 2, 2) in in27 and (2, 2, 2, 2) not in neither and 7 not in (2, 2, 2, 2)

# Variant: 3-digit codes, smallest exactly 1, largest exactly 5
v = count(3, 1, 5)
assert v == 24, v
vmid = {2, 3, 4}
vcodes = [c for c in product(range(10), repeat=3) if min(c) == 1 and max(c) == 5]
vk = {k: sum(1 for c in vcodes if sum(d in vmid for d in c) == k) for k in range(4)}
assert vk[2] == 0 and vk[3] == 0
assert 3 * 2 * 3 == 18 == vk[1]
assert 2 ** 3 == 8 and 8 - 2 == 6 == vk[0]
assert 18 + 6 == 24
print("all checks pass: answer", ans, "(index 2), variant", v, "cases", by_mid)
