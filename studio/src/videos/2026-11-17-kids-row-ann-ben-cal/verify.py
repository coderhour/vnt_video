"""Verify c1-220: 7 kids in a row, Ann & Ben adjacent, Cal adjacent to neither. Answer 960 (choice C)."""
from itertools import permutations
from math import factorial as f

def adj(p, x, y):
    return abs(p.index(x) - p.index(y)) == 1

def count(n):
    kids = ["Ann", "Ben", "Cal"] + [f"k{i}" for i in range(n - 3)]
    together = good = bad = any_order_block = 0
    for p in permutations(kids):
        if adj(p, "Ann", "Ben"):
            together += 1
            if adj(p, "Cal", "Ann") or adj(p, "Cal", "Ben"):
                bad += 1
            else:
                good += 1
        # the three in consecutive spots, any order (trap B)
        pos = sorted(p.index(x) for x in ("Ann", "Ben", "Cal"))
        if pos[2] - pos[0] == 2:
            any_order_block += 1
    return together, bad, good, any_order_block

choices = [480, 720, 960, 1200, 1440]
correct_index = 2

t, b, g, blk = count(7)
print("7 kids: together", t, "bad", b, "good", g)
assert (t, b, g) == (1440, 480, 960)
assert choices[correct_index] == g

# Solution 1: glue then subtract
assert f(6) == 720 and 2 * f(6) == 1440
assert f(5) == 120 and 2 * 2 * f(5) == 480        # Cal left/right x Ann/Ben swap = 4 inner orders
assert 1440 - 480 == 960
inner = [o for o in permutations(["Ann", "Ben", "Cal"]) if adj(o, "Ann", "Ben")]
print("inner orders of the 3-kid block:", inner)
assert len(inner) == 4 and all(o[0] == "Cal" or o[2] == "Cal" for o in inner)

# Solution 2: gaps
assert f(4) == 24 and 24 * 5 * 4 * 2 == 960       # 4 others, 5 gaps, block gap, Cal different gap, swap

# Traps
assert 2 * f(6) == 1440                           # E: forgot Cal
assert b == 480                                   # A: the bad ones
assert 1440 - 2 * f(5) == 1200 and 2 * f(5) == 240  # D: Cal on one end only
assert f(3) * f(5) == 720 and blk == 720          # B: 3-kid block in any of 6 orders = 720 "bad"
assert 1440 - 720 == 720
# ACB / BCA are not in the 1440 at all
assert len([o for o in permutations(["Ann","Ben","Cal"])]) - len(inner) == 2

# Variant: 6 kids
t6, b6, g6, _ = count(6)
print("6 kids: together", t6, "bad", b6, "good", g6)
assert (t6, b6, g6) == (240, 96, 144)
assert 2 * f(5) == 240 and 4 * f(4) == 96 and 240 - 96 == 144
assert f(3) * 4 * 3 * 2 == 144                    # gaps: 3 others (6 orders), 4 gaps, 3 left, swap
print("all checks pass")
