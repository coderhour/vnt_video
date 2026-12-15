"""Verify 2026-12-15-bare-core-box (amc_practice_amc10_mock_test_template:c1-939)."""
from itertools import product

def counts(a, b, c):
    """Brute force: (no paint, exactly one painted face) for an a x b x c box."""
    bare = one = 0
    for i, j, k in product(range(a), range(b), range(c)):
        f = (i in (0, a-1)) + (j in (0, b-1)) + (k in (0, c-1))
        # a face direction with size 1 has both sides painted: count 2 faces
        f += (a == 1) + (b == 1) + (c == 1)
        if f == 0: bare += 1
        if f == 1: one += 1
    return bare, one

def formula(a, b):
    x, y = a - 2, b - 2
    return x*x*y, 2*x*x + 4*x*y

# formulas match brute force
for a in range(3, 12):
    for b in range(3, 12):
        assert counts(a, a, b) == formula(a, b), (a, b)

# main problem: brute force over a, b (formula for big, brute force for small)
sols = [(a, b) for a in range(3, 300) for b in range(3, 300)
        if formula(a, b)[0] >= 1 and formula(a, b)[0] == formula(a, b)[1]]
for a, b in sols:
    if a < 20: assert counts(a, a, b)[0] == counts(a, a, b)[1]
print("solutions", sols, [a*a*b for a, b in sols])
assert sols == [(7, 12), (8, 8), (10, 6), (14, 5)]
vols = [a*a*b for a, b in sols]
assert vols == [588, 512, 600, 980]
choices = [512, 588, 600, 980, 1176]
assert max(vols) == 980 == choices[3]  # correct_index 3, choice D
# a, b < 3 give no bare cube
for a in range(1, 3):
    for b in range(1, 30):
        assert counts(a, a, b)[0] == 0 and counts(b, b, a)[0] == 0

# narration numbers
# (x-4)(y-2) = xy - 2x - 4y + 8
for x in range(-10, 10):
    for y in range(-10, 10):
        assert (x-4)*(y-2) == x*y - 2*x - 4*y + 8
pairs = [(1, 8), (2, 4), (4, 2), (8, 1)]
assert [(p+4, q+2) for p, q in pairs] == [(5, 10), (6, 6), (8, 4), (12, 3)]
assert [(p+6, q+4) for p, q in pairs] == [(7, 12), (8, 8), (10, 6), (14, 5)]
# negative case: y >= 1 so y-2 >= -1; both negative -> y-2 = -1, x-4 = -8, x = -4
assert 8 // -1 == -8 and -8 + 4 == -4
# y = 2x/(x-4) = 2 + 8/(x-4)
for x in (5, 6, 8, 12):
    assert 2*x % (x-4) == 0 and 2*x//(x-4) == 2 + 8//(x-4)
assert [x for x in range(1, 1000) if x != 4 and 2*x % (x-4) == 0 and 2*x//(x-4) >= 1] == [5, 6, 8, 12]
# check line for 14x14x5
assert 12*12 == 144 and 144*3 == 432 and 2*144 == 288 and 4*12*3 == 144 and 288 + 144 == 432
assert counts(14, 14, 5) == (432, 432)
assert 14*14 == 196 and 196*5 == 980
# other volumes as spoken
assert 7*7*12 == 588 and 8**3 == 512 and 10*10*6 == 600

# traps: A, B, C are real boxes (valid, not largest)
for v, (a, b) in zip([588, 512, 600], [(7, 12), (8, 8), (10, 6)]):
    assert counts(a, a, b)[0] == counts(a, a, b)[1] and a*a*b == v < 980
# E: 1176 = 14 x 14 x 6, mixes 14 (from 14x14x5) and 6 (from 10x10x6); fails the check
assert 14*14*6 == 1176
assert counts(14, 14, 6) == (576, 480) == formula(14, 6)
assert 12*12*4 == 576 and 2*144 + 4*12*4 == 480 and 4*12*4 == 192
# no box of volume 1176 works at all
assert not any(a*a*b == 1176 for a, b in sols)

# variant: one-face = twice bare -> 2x^2 y = 2x^2 + 4xy -> xy = x + 2y -> (x-2)(y-1) = 2
vs = [(a, b) for a in range(3, 300) for b in range(3, 300)
      if formula(a, b)[0] >= 1 and 2*formula(a, b)[0] == formula(a, b)[1]]
print("variant", vs, [a*a*b for a, b in vs])
assert vs == [(5, 5), (6, 4)]
for a, b in vs:
    bare, one = counts(a, a, b); assert one == 2*bare
assert counts(5, 5, 5) == (27, 54) and counts(6, 6, 4) == (32, 64)
assert 5**3 == 125 and 6*6*4 == 144 and max(125, 144) == 144
for x in range(-10, 10):
    for y in range(-10, 10):
        assert (x-2)*(y-1) == x*y - x - 2*y + 2
# variant negatives: y-1 >= 0, so no negative pair
# intro sample figure 5x5x3 is not a solution and not near the answer
assert formula(5, 3) == (9, 30)
print("all checks pass")

# --- extra checks (advisor) ---
# variant keeps "at least one bare cube": without it, every 2x2xb box gives 0 = 2*0 (no largest)
assert all(formula(2, b) == (0, 0) for b in range(2, 50))
# narration line: y = 2 + 8/(x-4); x-4 in {1,2,4,8}
assert [d for d in range(1, 9) if 8 % d == 0] == [1, 2, 4, 8]
# sol2 negative case: y-2 = -1 -> x-4 = -8 -> x = -4
assert (-8) * (-1) == 8 and -8 + 4 == -4
# variant line: 5^3 = 125 < 144
assert 5**3 == 125 < 144
# intro / thumb sample figure 5x5x3: proportions 5:3, NOT the answer box's 14:5 (= 2.8)
assert abs(5/3 - 14/5) > 1 and abs(5/3 - 12/7) < abs(5/3 - 14/5)
print("extra checks pass")
