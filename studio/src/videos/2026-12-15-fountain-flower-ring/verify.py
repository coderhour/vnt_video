"""Verify amc_practice_amc10_mock_test_template:c4-131 (8-bed ring, 4 kinds, neighbors differ, all 4 used)."""
from itertools import product, combinations

def rings(n, kinds, need_all=False):
    c = 0
    for col in product(range(kinds), repeat=n):
        if all(col[i] != col[(i + 1) % n] for i in range(n)):
            if not need_all or len(set(col)) == kinds:
                c += 1
    return c

def rule(n, k):  # ring rule for even n: (k-1)^n + (k-1)
    return (k - 1) ** n + (k - 1)

# ring rule, brute-forced for every k used
for k in (1, 2, 3, 4):
    assert rings(8, k) == rule(8, k), k
assert rule(8, 4) == 6564 and 3 ** 8 == 6561          # 4 kinds
assert rule(8, 3) == 258 and 2 ** 8 == 256            # 3 kinds
assert rule(8, 2) == 2                                # 2 kinds: the two alternating rings
assert rule(8, 1) == 0                                # 1 kind: impossible

# main answer by brute force and by inclusion-exclusion
ans = rings(8, 4, need_all=True)
assert ans == 5544
assert 4 * 258 == 1032 and 6 * 2 == 12 and 4 * 0 == 0
assert 6564 - 1032 == 5532 and 5532 + 12 == 5544
assert 6564 - 4 * 258 + 6 * 2 - 4 * 0 == 5544
choices = [5532, 5544, 6561, 6564, 8748]
assert choices[1] == ans  # correct_index 1 -> choice B

# Solution 2: exact counts (rings using exactly 3 / exactly 2 kinds)
exact3_one_trio = 258 - 3 * 2
assert exact3_one_trio == 252 == rings(8, 3, need_all=True)
assert 4 * 252 == 1008
assert rings(8, 2, need_all=True) == 2 and 6 * 2 == 12
assert 1008 + 12 == 1020 and 6564 - 1020 == 5544
# check partition of all 6564 by number of kinds used
from collections import Counter
cnt = Counter()
for col in product(range(4), repeat=8):
    if all(col[i] != col[(i + 1) % 8] for i in range(8)):
        cnt[len(set(col))] += 1
assert cnt == {4: 5544, 3: 1008, 2: 12}

# trap choices (as spoken)
assert 6564 - 1032 == 5532          # A: stop after taking away the rings that miss one kind
assert 3 ** 8 == 6561               # C: ring rule without the "+ three"
assert rule(8, 4) == 6564           # D: all four kinds not required
assert 4 * 3 ** 7 == 8748 and 3 ** 7 == 2187  # E: row, first and last beds may match
# row count check: rows of 8 with neighbors different = 4*3^7
assert sum(1 for c in product(range(4), repeat=8) if all(c[i] != c[i+1] for i in range(7))) == 8748
# rows whose ends match = rows - rings
assert 8748 - 6564 == 2184

# why "six pairs": C(4,2) = 6, "four ways to drop a kind": C(4,3)=4
assert len(list(combinations(range(4), 2))) == 6 and len(list(combinations(range(4), 3))) == 4

# Variant: ring of 6 beds, 4 kinds, neighbors differ, all 4 used
assert rule(6, 4) == 732 == 729 + 3 and 3 ** 6 == 729
assert rule(6, 3) == 66 == 64 + 2
assert rule(6, 2) == 2
assert 4 * 66 == 264 and 6 * 2 == 12
assert 732 - 264 == 468 and 468 + 12 == 480
v = rings(6, 4, need_all=True)
assert v == 480
for k in (2, 3, 4):
    assert rings(6, k) == rule(6, k)

# Off-scale check: the figure is a ring of 8 equal beds; no lengths/areas. Nothing to rule.
print("all checks pass: answer 5544 (B), variant 480")

# "holds for any even ring" (checked for n = 2, 4, 6, 8 and k = 1..4)
for n in (2, 4, 6, 8):
    for k in (1, 2, 3, 4):
        assert rings(n, k) == rule(n, k), (n, k)
# spoken chain of Solution 2
assert 6564 - 1008 == 5556 and 5556 - 12 == 5544
# variant spoken chain
assert 732 - 264 + 12 == 480
print("extra checks pass")

# example rings drawn in the brief (R roses, T tulips, S sunflowers, B bluebells); beds 1..8
def ok_ring(s): return all(s[i] != s[(i + 1) % len(s)] for i in range(len(s)))
assert ok_ring("RTRTRTRT") and ok_ring("TRTRTRTR")                    # the two 2-kind rings
assert ok_ring("RTSBRTST") and set("RTSBRTST") == set("RTSB")         # a valid 4-kind ring
assert ok_ring("RTSRTSRT") and "B" not in "RTSRTSRT"                  # a ring skipping bluebells
row = "RTSBRTSR"                                                       # valid row, bed 8 = bed 1
assert all(row[i] != row[i + 1] for i in range(7)) and row[0] == row[7] and not ok_ring(row)
print("figure examples pass")
assert ok_ring("RTSBRT") and set("RTSBRT") == set("RTSB")             # variant ring drawn
print("variant figure passes")
