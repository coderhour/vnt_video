"""Verify c4-092: positive (x,y,z) with 6x+10y+15z=1000. Answer 528 (choice C, index 2). Variant: =500 -> 120."""
from math import comb


def brute(N):
    sols = []
    for x in range(1, N // 6 + 1):
        for y in range(1, N // 10 + 1):
            r = N - 6 * x - 10 * y
            if r > 0 and r % 15 == 0:
                sols.append((x, y, r // 15))
    return sols


sols = brute(1000)
assert len(sols) == 528
choices = [465, 496, 528, 561, 595]
assert choices.index(len(sols)) == 2

# the forced forms
assert all(z % 2 == 0 for _, _, z in sols)          # 6x,10y,1000 even -> 15z even -> z even
assert all(x % 5 == 0 for x, _, _ in sols)          # 10y,15z,1000 multiples of 5 -> 6x too -> 5 | x
assert all(y % 3 == 1 for _, y, _ in sols)          # 1000 = 999+1, 10y = 9y+y -> y leaves remainder 1
assert 1000 % 3 == 1 and 10 % 3 == 1
# smallest values: x=5, y=1, z=2
assert min(x for x, _, _ in sols) == 5 and min(y for _, y, _ in sols) == 1 and min(z for _, _, z in sols) == 2
# each term in blocks of 30: 6x=30a, 10y=30b+10, 15z=30c
assert 1000 - 10 == 990 == 30 * 33
abc = set()
for x, y, z in sols:
    a, b, c = x // 5, (y - 1) // 3, z // 2
    assert 6 * x == 30 * a and 10 * y == 30 * b + 10 and 15 * z == 30 * c
    assert a + b + c == 33 and a >= 1 and c >= 1 and b >= 0
    abc.add((a, b, c))
assert len(abc) == 528

# Solution 1: list by a; for each a, c runs 1..33-a (b = 33-a-c >= 0)
rows = [33 - a for a in range(1, 33)]
assert rows[0] == 32 and rows[-1] == 1
assert sum(rows) == 528 == 32 * 33 // 2
# a=1 row: c = 1..32 -> 32 options; check against brute
assert sum(1 for x, _, _ in sols if x == 5) == 32
assert max(x for x, _, _ in sols) == 160  # a=32, b=0, c=1 -> x=160, y=1, z=2
assert (160, 1, 2) in sols and 6 * 160 + 10 + 30 == 1000

# Solution 2: stars and bars. b+1 >= 1: a + (b+1) + c = 34, all >= 1 -> C(33,2)
assert comb(33, 2) == 528
# 34 blocks in a row have 33 gaps; choose 2 for dividers
assert sum(1 for a in range(1, 34) for bb in range(1, 34) for c in range(1, 34) if a + bb + c == 34) == 528

# Traps
assert comb(32, 2) == 496 == sum(1 for a, b, c in abc if b >= 1)        # forgot y = 1 (b >= 1)
assert comb(34, 2) == 561                                                # x or z allowed 0 (one of them)
assert sum(1 for a in range(0, 34) for c in range(1, 34) if a + c <= 33) == 561  # x may be 0
assert sum(1 for a in range(1, 34) for c in range(0, 34) if a + c <= 33) == 561  # z may be 0
assert comb(35, 2) == 595 == sum(1 for a in range(0, 34) for c in range(0, 34) if a + c <= 33)  # both may be 0
assert comb(31, 2) == 465 == sum(range(1, 31))  # list stopped at 30: count for a sum of 32 (off by one)
assert sum(1 for a in range(1, 33) for b in range(1, 33) for c in range(1, 33) if a + b + c == 32) == 465

# Hook: more than 500 or fewer? 528 > 500
assert len(sols) > 500

# Variant: 6x+10y+15z = 500
v = brute(500)
assert len(v) == 120
assert 500 % 3 == 2 and all(y % 3 == 2 for _, y, _ in v)  # y = 2, 5, 8, ...
assert all(x % 5 == 0 and z % 2 == 0 for x, _, z in v)
assert 500 - 20 == 480 == 30 * 16  # 10y = 30b + 20
assert sum(16 - a for a in range(1, 16)) == 120 == comb(16, 2)  # a + b + c = 16, a,c >= 1, b >= 0
assert (75, 2, 2) in v and 450 + 20 + 30 == 500  # a=15, b=0, c=1

print("all checks pass: 528 (C); variant 120")
