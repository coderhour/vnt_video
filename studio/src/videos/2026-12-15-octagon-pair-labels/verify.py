"""verify.py for 2026-12-15-octagon-pair-labels (amc_practice_amc10_mixed_template:c3-006)."""
from itertools import product

def ok(a, b):
    return a != b and a + b != 5

def count(n, need_all=True, nums=(1, 2, 3, 4)):
    c = 0
    for t in product(nums, repeat=n):
        if all(ok(t[i], t[(i + 1) % n]) for i in range(n)):
            if not need_all or set(t) == {1, 2, 3, 4}:
                c += 1
    return c

choices = [196, 392, 448, 450, 512]
correct_index = 1
ans = count(8)
assert ans == choices[correct_index] == 392, ans

# neighbor map: 1 and 4 may only touch 2 and 3, and vice versa
nb = {a: sorted(b for b in range(1, 5) if ok(a, b)) for a in range(1, 5)}
assert nb == {1: [2, 3], 2: [1, 4], 3: [1, 4], 4: [2, 3]}

# solution 1 numbers
assert 2 ** 4 == 16 and 16 - 2 == 14 and 14 * 14 == 196 and 2 * 196 == 392 and 2 * 14 * 14 == 392

# solution 2: inclusion-exclusion
total = count(8, need_all=False)
assert total == 512 == 2 * 16 * 16
for m in range(1, 5):  # missing one given number
    assert count(8, need_all=False, nums=tuple(x for x in range(1, 5) if x != m)) == 32 == 2 * 1 * 16
assert 4 * 32 == 128
# missing two numbers: same team -> 0, different teams -> 2
assert count(8, False, (2, 3)) == 0 and count(8, False, (1, 4)) == 0
for keep in [(1, 2), (1, 3), (4, 2), (4, 3)]:
    assert count(8, False, keep) == 2
assert 4 * 2 == 8
# missing three: one number alone can't touch itself
for k in range(1, 5):
    assert count(8, False, (k,)) == 0
assert 512 - 128 == 384 and 384 + 8 == 392 and 384 not in choices
# direct check: arrangements missing at least one number = 120
assert total - ans == 120 == 128 - 8

# traps
assert 14 * 14 == 196          # forgot the x2 team swap (bank note)
assert 2 * 15 * 15 == 450      # subtracted 1 instead of 2 (bank note)
assert 2 * 16 * 16 == 512      # forgot "every number appears" (bank note)
assert 2 * 14 * 16 == 448      # only one team made to use both numbers (not in bank notes)

# variant: hexagon, same rules
v = count(6)
assert v == 2 * (2 ** 3 - 2) ** 2 == 72, v
assert 2 ** 3 == 8 and 8 - 2 == 6 and 6 * 6 == 36 and 2 * 36 == 72
print("all checks pass: answer", ans, "variant", v)

# example octagon in the brief (sol1-count): A1..A8 = 1,2,4,2,1,3,1,2 is valid and uses all four numbers
ex = (1, 2, 4, 2, 1, 3, 1, 2)
assert all(ok(ex[i], ex[(i + 1) % 8]) for i in range(8)) and set(ex) == {1, 2, 3, 4}
print("example octagon ok")
