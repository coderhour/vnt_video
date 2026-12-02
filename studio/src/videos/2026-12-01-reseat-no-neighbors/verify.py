"""Verify c2-321 (amc_practice_amc8_mock_test_template): reseat 5 friends, no old neighbors side by side."""
from itertools import permutations

def ok(row, banned):
    return all(frozenset((row[i], row[i + 1])) not in banned for i in range(len(row) - 1))

ROW_BANNED = {frozenset((k, k + 1)) for k in range(1, 5)}
good = [p for p in permutations(range(1, 6)) if ok(p, ROW_BANNED)]
choices = [2, 10, 14, 16, 44]
assert len(good) == 14 and choices[2] == 14

# Solution 1: by middle chair
mid = {m: [p for p in good if p[2] == m] for m in range(1, 6)}
assert {m: len(v) for m, v in mid.items()} == {1: 4, 2: 2, 3: 2, 4: 2, 5: 4}
assert sorted(mid[1]) == sorted([(2, 4, 1, 3, 5), (2, 4, 1, 5, 3), (5, 3, 1, 4, 2), (3, 5, 1, 4, 2)])
# friend one in middle: two is at an end
assert all(p[0] == 2 or p[4] == 2 for p in mid[1])
# with two at left, five next: three and four fill right side together -> fails
assert not any(p[0] == 2 and p[1] == 5 for p in mid[1])
assert sorted(mid[3]) == sorted([(4, 1, 3, 5, 2), (2, 5, 3, 1, 4)])
assert sorted(mid[2]) == sorted([(1, 4, 2, 5, 3), (3, 5, 2, 4, 1)])
# mirror (k -> 6-k) maps middle 1 <-> 5 and 2 <-> 4
mirror = lambda p: tuple(6 - x for x in p)
assert sorted(map(mirror, mid[1])) == sorted(mid[5]) and sorted(map(mirror, mid[2])) == sorted(mid[4])
assert 4 + 4 + 2 + 2 + 2 == 14

# Solution 2: evens 2 and 4
allowed = lambda a: {b for b in range(1, 6) if b != a and abs(a - b) != 1}
assert allowed(2) == {4, 5} and allowed(4) == {1, 2}
apart = [p for p in good if abs(p.index(2) - p.index(4)) != 1]
assert sorted(apart) == sorted([(2, 5, 3, 1, 4), (4, 1, 3, 5, 2)])
b24 = [p for p in good if p.index(4) - p.index(2) == 1]
b42 = [p for p in good if p.index(2) - p.index(4) == 1]
assert len(b24) == 6 and len(b42) == 6
assert sorted(p for p in b24 if p[:2] == (2, 4)) == [(2, 4, 1, 3, 5), (2, 4, 1, 5, 3)]
assert sorted(p for p in b24 if p[3:] == (2, 4)) == [(1, 3, 5, 2, 4), (3, 1, 5, 2, 4)]
assert sorted(p for p in b24 if p[:2] != (2, 4) and p[3:] != (2, 4)) == [(3, 5, 2, 4, 1), (5, 2, 4, 1, 3)]
assert sorted(tuple(reversed(p)) for p in b24) == sorted(b42)
assert 2 + 6 + 6 == 14
# a valid row keeps friend one in his old chair (trap 44 story)
assert (1, 4, 2, 5, 3) in good

# Traps as spoken
der = [p for p in permutations(range(1, 6)) if all(p[i] != i + 1 for i in range(5))]
assert len(der) == 44                       # only "nobody in their old chair"
assert 4 + 4 + 2 * 2 + 2 + 2 == 16          # middle three counted as 2 orders x 2 ends = 4
assert 2 * 2 == 4 and (4, 1, 3, 5, 2) in good and (2, 1, 3, 5, 4) not in good
assert 4 + 2 + 2 + 2 == 10                  # middle five case missed
assert len(apart) == 2                       # stop after "two and four apart"

# Names: Amir=1, Bella=2, Cleo=3, Dina=4, Ezra=5 (old order); variant newcomer Faye=5
# trap 16: Cleo middle as 2 orders (Amir/Ezra) x 2 ends; Bella can't sit by Amir
assert (2, 1, 3, 5, 4) not in good and (4, 5, 3, 1, 2) not in good

# Variant: Amir, Bella, Cleo, Dina sat in a row (banned AB, BC, CD); Faye (5) joins, row of five
V_BANNED = {frozenset((1, 2)), frozenset((2, 3)), frozenset((3, 4))}
vgood = [p for p in permutations(range(1, 6)) if ok(p, V_BANNED)]
assert len(vgood) == 20
vmid = {m: [p for p in vgood if p[2] == m] for m in range(1, 6)}
assert {m: len(v) for m, v in vmid.items()} == {5: 8, 1: 4, 4: 4, 2: 2, 3: 2}
assert all({p[0], p[1]} in ({1, 3}, {2, 4}) for p in vmid[5]) and 2 * 2 * 2 == 8
assert all(p[0] == 2 or p[4] == 2 for p in vmid[1])           # Bella takes an end
assert sorted(vmid[2]) == [(1, 4, 2, 5, 3), (3, 5, 2, 4, 1)]  # Dina and Faye beside Bella
vmir = lambda p: tuple({1: 4, 2: 3, 3: 2, 4: 1, 5: 5}[x] for x in p)
assert sorted(map(vmir, vmid[1])) == sorted(vmid[4]) and sorted(map(vmir, vmid[2])) == sorted(vmid[3])
assert 8 + 4 + 4 + 2 + 2 == 20 and 20 not in choices
print("all checks pass: answer 14, variant 20")
