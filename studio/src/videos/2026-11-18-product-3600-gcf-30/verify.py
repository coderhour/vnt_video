"""Verify 2026-11-18-product-3600-gcf-30 (amc_practice_amc8_number_theory_template:c1-412)."""
from math import gcd

CHOICES = [1, 2, 3, 4, 6]
CORRECT_INDEX = 1


def pairs(product, g):
    return [(a, product // a) for a in range(1, product + 1)
            if product % a == 0 and gcd(a, product // a) == g]


# --- answer by brute force ---
good = pairs(3600, 30)
assert good == [(30, 120), (120, 30)], good
assert len(good) == CHOICES[CORRECT_INDEX] == 2

# --- intro / hook: 60 x 60 = 3600, but GCF is 60 ---
assert 60 * 60 == 3600 and gcd(60, 60) == 60

# --- Solution 1: the list ---
# both multiples of 30; each >= 30 so the other <= 3600 / 30 = 120
assert 3600 // 30 == 120
cands = [a for a in range(30, 121, 30)]
assert cands == [30, 60, 90, 120]
partner = {a: 3600 // a for a in cands}
assert partner == {30: 120, 60: 60, 90: 40, 120: 30}
assert all(3600 % a == 0 for a in cands)
assert 3600 // 90 == 40 and 40 % 30 != 0  # 90's partner 3600/90 = 40 is not a multiple of 30
assert gcd(30, 120) == 30                 # nothing bigger than 30 goes into 30
assert gcd(60, 60) == 60                  # 60,60 fails
survivors = [(a, partner[a]) for a in cands
             if partner[a] % 30 == 0 and gcd(a, partner[a]) == 30]
assert survivors == good
# every valid pair has both entries in the candidate list (completeness of the list)
assert all(a in cands and b in cands for a, b in good)
# the list really covers all pairs where 30 divides both
pairs_all = [(a, 3600 // a) for a in range(1, 3601) if 3600 % a == 0]
both30 = [(a, b) for a, b in pairs_all if a % 30 == 0 and b % 30 == 0]
assert both30 == [(30, 120), (60, 60), (120, 30)], both30

# --- Solution 2: GCF x partner ---
assert 30 * 30 == 900 and 3600 // 900 == 4 and 3600 % 900 == 0
xy = [(x, 4 // x) for x in range(1, 5) if 4 % x == 0]
assert xy == [(1, 4), (2, 2), (4, 1)]
assert gcd(2, 2) == 2 and 30 * 2 == 60     # sharing a 2 makes 60 go into both
coprime = [(x, y) for x, y in xy if gcd(x, y) == 1]
assert coprime == [(1, 4), (4, 1)]
assert [(30 * x, 30 * y) for x, y in coprime] == good
# general claim: if x, y share d > 1 then 30d divides both, so GCF > 30
for x, y in xy:
    assert (gcd(30 * x, 30 * y) == 30) == (gcd(x, y) == 1)

# --- traps (every wrong choice) ---
trap = {}
trap["A one order only"] = len([(a, b) for a, b in good if a <= b])          # 1
trap["C keeps 60,60"] = len(both30)                                           # 3
trap["D every candidate a counted"] = len(cands)                              # 4
trap["E keeps 60,60 then doubles for order"] = 2 * len(both30)                # 6
assert trap == {"A one order only": 1, "C keeps 60,60": 3,
                "D every candidate a counted": 4,
                "E keeps 60,60 then doubles for order": 6}, trap
assert sorted(set(trap.values()) | {2}) == sorted(CHOICES)

# --- habit line: 30 going into both isn't enough (60,60) ---
assert 60 % 30 == 0 and gcd(60, 60) != 30

# --- variant: product 432, GCF 6 -> 4 ---
v = pairs(432, 6)
assert 6 * 6 == 36 and 432 // 36 == 12 and 432 % 36 == 0
splits = [(x, 12 // x) for x in range(1, 13) if 12 % x == 0]
assert splits == [(1, 12), (2, 6), (3, 4), (4, 3), (6, 2), (12, 1)]
assert gcd(2, 6) == 2
vc = [(x, y) for x, y in splits if gcd(x, y) == 1]
assert vc == [(1, 12), (3, 4), (4, 3), (12, 1)]
assert sorted((6 * x, 6 * y) for x, y in vc) == sorted(v)
assert sorted(v) == [(6, 72), (18, 24), (24, 18), (72, 6)]
assert 6 * 12 == 72 and 6 * 3 == 18 and 6 * 4 == 24 and gcd(18, 24) == 6
assert len(v) == 4

print("answer:", len(good), good)
print("traps:", trap)
print("variant (432, GCF 6):", len(v), sorted(v))
print("all checks pass")
