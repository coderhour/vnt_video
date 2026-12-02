"""Verify amc_practice_amc8_number_theory_template:c1-328 and every number the narration states."""
from math import gcd

# The largest whole-number square tile that covers an a x b rectangle exactly has side gcd(a, b).
def largest_tile(a, b):
    return max(s for s in range(1, min(a, b) + 1) if a % s == 0 and b % s == 0)

for a in range(1, 30):
    for b in range(1, 30):
        assert largest_tile(a, b) == gcd(a, b)

# Main question: a <= b <= 20 (positive sides: a zero side is no rectangle)
pairs = [(a, b) for b in range(1, 21) for a in range(1, b + 1) if largest_tile(a, b) == 4]
choices = [9, 10, 15, 19, 25]
correct_index = 1
assert len(pairs) == 10 == choices[correct_index], pairs
print("answer pairs:", pairs)

# Hook: 8 x 16 has both sides multiples of 4, but its largest tile is 8 (two tiles cover it)
assert 8 % 4 == 0 and 16 % 4 == 0 and largest_tile(8, 16) == 8 and (8 // 8) * (16 // 8) == 2

# Solution 1: multiples of four up to twenty
assert [m for m in range(1, 21) if m % 4 == 0] == [4, 8, 12, 16, 20]
# rows by x (x <= y <= 5, coprime)
rows = {x: [y for y in range(x, 6) if gcd(x, y) == 1] for x in range(1, 6)}
assert rows == {1: [1, 2, 3, 4, 5], 2: [3, 5], 3: [4, 5], 4: [5], 5: []}, rows
assert gcd(2, 2) == 2 and gcd(2, 4) == 2 and gcd(3, 3) == 3 and gcd(5, 5) == 5
assert 5 + 2 + 2 + 1 == 10
assert sorted((4 * x, 4 * y) for x in rows for y in rows[x]) == sorted(pairs)
assert (4, 4) in pairs and (4, 8) in pairs and (16, 20) in pairs

# Solution 2: columns by y (x from 1 to y coprime to y)
cols = {y: [x for x in range(1, y + 1) if gcd(x, y) == 1] for y in range(1, 6)}
assert cols == {1: [1], 2: [1], 3: [1, 2], 4: [1, 3], 5: [1, 2, 3, 4]}
assert 1 + 1 + 2 + 2 + 4 == 10

# Traps
t15 = [(x, y) for y in range(1, 6) for x in range(1, y + 1)]
assert len(t15) == 15  # every x <= y pair, no shared-factor check (bank note)
assert len([(x, y) for x in range(1, 6) for y in range(1, 6)]) == 25  # ordered, no check (bank note)
ordered_coprime = [(x, y) for x in range(1, 6) for y in range(1, 6) if gcd(x, y) == 1]
assert len(ordered_coprime) == 19 == 9 * 2 + 1  # both orders, with the check
mixed = [p for p in pairs if p[0] != p[1]]
assert len(mixed) == 9 and [p for p in pairs if p[0] == p[1]] == [(4, 4)]  # leave out 4x4 -> 9
assert largest_tile(8, 16) == 8 and (8, 16) in [(4 * x, 4 * y) for x, y in t15]

# Variant: largest tile side 3, a <= b <= 18
vpairs = [(a, b) for b in range(1, 19) for a in range(1, b + 1) if largest_tile(a, b) == 3]
assert len(vpairs) == 12, vpairs
vcols = {y: len([x for x in range(1, y + 1) if gcd(x, y) == 1]) for y in range(1, 7)}
assert vcols == {1: 1, 2: 1, 3: 2, 4: 2, 5: 4, 6: 2}
assert [x for x in range(1, 7) if gcd(x, 6) == 1] == [1, 5]
assert 1 + 1 + 2 + 2 + 4 + 2 == 12

# Off-scale check: numbers shown before the pause must not land nearest the answer 10.
def nearest(v):
    return min(choices, key=lambda c: (abs(c - v), c))
pre_pause = {"bound 20": 20, "side 4": 4, "hook 8": 8, "hook 16": 16, "hook tile 8": 8, "hook tiles 2": 2,
             "hook area": 8 * 16, "hook 8/16 ratio x10": 5}
for name, v in pre_pause.items():
    assert nearest(v) != 10, (name, v)
assert nearest(12) == 10  # so never show 12 (or 10/11) as a label before the pause
print("all checks pass: answer 10 (choice B), variant 12")
