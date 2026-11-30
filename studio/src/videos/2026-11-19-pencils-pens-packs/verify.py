"""Verify 2026-11-19-pencils-pens-packs (bank amc_practice_amc8_number_theory_template:c1-320).

Mr. Cho has 60 pencils and n pens, n a whole number 1..100. The greatest number of identical packs
(using all of them) is 6. How many n? Choices 3, 4, 5, 6, 16; correct_index 3 (= 6).
"""
from math import gcd

CHOICES = [3, 4, 5, 6, 16]
CORRECT_INDEX = 3

# Identical packs using everything: the pack count p must split both piles; the most packs = gcd.
def most_packs(a, b):
    return max(p for p in range(1, min(a, b) + 1) if a % p == 0 and b % p == 0)

# ---- brute force -------------------------------------------------------------
good = [n for n in range(1, 101) if most_packs(60, n) == 6]
assert good == [6, 18, 42, 54, 66, 78], good
assert all(gcd(60, n) == 6 for n in good)
assert len(good) == CHOICES[CORRECT_INDEX] == 6
print("answer:", len(good), good)

# ---- Solution 1: list the multiples of 6, cross out the ones a bigger pack count splits ----
mult6 = list(range(6, 101, 6))
assert len(mult6) == 16 and mult6[-1] == 96 and 6 * 16 == 96 and 6 * 17 == 102 > 100
bigger = [p for p in range(7, 61) if 60 % p == 0]
assert bigger == [10, 12, 15, 20, 30, 60]
# 12 packs: multiples of 12 among them (12, 24, ..., 96): eight numbers
by12 = [n for n in mult6 if n % 12 == 0]
assert by12 == [12 * i for i in range(1, 9)] and len(by12) == 8
# 10, 15, 20, 30, 60 are all multiples of 5, so they only split numbers ending in 0 or 5
assert all(p % 5 == 0 for p in [10, 15, 20, 30, 60])
left = [n for n in mult6 if n not in by12]
end05 = [n for n in left if n % 10 in (0, 5)]
assert end05 == [30, 90] and 60 in by12
assert all(30 % 10 == 0 and 90 % 10 == 0 and 60 % 10 == 0 for _ in [0])  # 10 packs split 30 and 90
left = [n for n in left if n not in end05]
assert 16 - 8 - 2 == 6 and left == good
# none of the six left is split by any bigger pack count
assert all(n % p for n in left for p in bigger)
print("sol1: 16 multiples - 8 (twelves) - 2 (30, 90) =", len(left), left)

# ---- Solution 2: 10 pencils per pack, n = 6k, k <= 16, k shares no factor with 10 ----
assert 60 // 6 == 10
ks = [k for k in range(1, 17) if gcd(k, 10) == 1]
odd = [k for k in range(1, 17) if k % 2]
assert odd == [1, 3, 5, 7, 9, 11, 13, 15]
assert ks == [k for k in odd if k not in (5, 15)] == [1, 3, 7, 9, 11, 13]
assert [6 * k for k in ks] == good
# the rule: most packs = 6 exactly when gcd(k, 10) = 1 (for every k, not just these)
for k in range(1, 17):
    assert (gcd(60, 6 * k) == 6) == (gcd(k, 10) == 1)
    # sharing a 2 -> 12 packs work; sharing a 5 -> 30 packs work
    if k % 2 == 0:
        assert 60 % 12 == 0 and (6 * k) % 12 == 0
    if k % 5 == 0:
        assert 60 % 30 == 0 and (6 * k) % 30 == 0
print("sol2: k =", ks)

# ---- traps (each as spoken) -----------------------------------------------------
# E 16: every multiple of 6 up to 100. 12 pens: 12 packs (5 pencils + 1 pen each).
assert len(mult6) == 16 and 60 // 12 == 5 and 12 // 12 == 1
# B 4: k shares no factor with 60 -> crosses out 18 and 54 too
k60 = [k for k in range(1, 17) if gcd(k, 60) == 1]
assert [6 * k for k in k60] == [6, 42, 66, 78] and len(k60) == 4
assert set(good) - {6 * k for k in k60} == {18, 54}
# 18 = 6 x 3, 60 = 6 x 10; bigger factors of 18 are 9 and 18, neither splits 60
assert [p for p in range(7, 19) if 18 % p == 0] == [9, 18] and 60 % 9 and 60 % 18
assert most_packs(60, 18) == 6 and most_packs(60, 54) == 6
# A 3: that same list (6, 42, 66, 78) leaving out 6 itself
assert len([n for n in [6 * k for k in k60] if n != 6]) == 3
assert 6 in good and 60 // 6 == 10 and 6 // 6 == 1  # 6 pens: one per pack
# C 5: k checked against 6 (the pack count) instead of 10
k6 = [k for k in range(1, 17) if gcd(k, 6) == 1]
assert k6 == [1, 5, 7, 11, 13] and [6 * k for k in k6] == [6, 30, 42, 66, 78] and len(k6) == 5
assert most_packs(60, 30) == 30 and 60 // 30 == 2 and 30 // 30 == 1  # 30 pens: 30 packs
assert set(good) - {6 * k for k in k6} == {18, 54}
trap_values = {"E": 16, "B": 4, "A": 3, "C": 5}
assert sorted(trap_values.values()) == sorted(c for i, c in enumerate(CHOICES) if i != CORRECT_INDEX)
print("traps:", trap_values)

# ---- variant: 90 pencils, n from 1 to 100, most packs is 6 ----------------------
var = [n for n in range(1, 101) if most_packs(90, n) == 6]
assert 90 // 6 == 15
vk = [k for k in range(1, 17) if gcd(k, 15) == 1]
assert vk == [1, 2, 4, 7, 8, 11, 13, 14, 16]
assert [6 * k for k in vk] == var
threes = [k for k in range(1, 17) if k % 3 == 0]
fives_left = [k for k in range(1, 17) if k % 5 == 0 and k % 3]
assert threes == [3, 6, 9, 12, 15] and fives_left == [5, 10]
assert 16 - 5 - 2 == len(var) == 9
assert any(k % 2 == 0 for k in vk)  # even k now survive
print("variant:", len(var), var)
print("all checks passed")
