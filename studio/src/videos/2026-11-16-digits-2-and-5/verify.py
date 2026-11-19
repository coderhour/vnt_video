"""Verify every number in the digits-2-and-5 explainer (run: python3 verify.py).
Question amc_practice_amc8_counting_template:c1-121:
how many four-digit numbers contain at least one digit 2 and at least one digit 5?"""
from itertools import product, permutations

FOUR = range(1000, 10000)


def has(n, *ds):
    s = str(n)
    return all(d in s for d in ds)


# --- Answer (brute force) ---
both = [n for n in FOUR if has(n, "2", "5")]
answer = len(both)
choices = [840, 920, 974, 1200, 1432]
correct_index = 1
assert answer == 920 and choices[correct_index] == answer          # choice B

# --- Asked: examples ---
assert has(2500, "2", "5") and has(5222, "2", "5") and not has(2200, "2", "5")

# --- Solution 1: count the misses ---
assert len(FOUR) == 9 * 10 * 10 * 10 == 9000
no2 = [n for n in FOUR if "2" not in str(n)]
no5 = [n for n in FOUR if "5" not in str(n)]
neither = [n for n in FOUR if "2" not in str(n) and "5" not in str(n)]
assert len(no2) == 8 * 9 * 9 * 9 == 5832                            # first digit not 0 or 2
assert len(no5) == 5832
assert "2" not in "3100" and "5" not in "3100"                       # in both piles
assert len(neither) == 7 * 8 * 8 * 8 == 3584                        # first digit not 0, 2, 5
assert 5832 + 5832 == 11664
assert 11664 - 3584 == 8080
misses = {n for n in FOUR if "2" not in str(n) or "5" not in str(n)}
assert len(misses) == 8080
assert 9000 - 8080 == 920

# --- Solution 2: split on the first digit ---
endings = ["".join(t) for t in product("0123456789", repeat=3)]
assert len(endings) == 10 * 10 * 10 == 1000
assert sum(1 for e in endings if "5" not in e) == 9 * 9 * 9 == 729
assert 1000 - 729 == 271
assert sum(1 for n in both if str(n)[0] == "2") == 271               # case 1
assert sum(1 for n in both if str(n)[0] == "5") == 271               # case 2
others = [d for d in "123456789" if d not in "25"]
assert others == list("1346789") and len(others) == 7
both_end = [e for e in endings if "2" in e and "5" in e]
other_digits = [d for d in "0123456789" if d not in "25"]
assert len(other_digits) == 8 and "0" in other_digits
assert len(list(permutations("25x"))) == 3 * 2 * 1 == 6
three_kinds = {"".join(p) for x in other_digits for p in permutations("25" + x)}
assert len(three_kinds) == 8 * 6 == 48
two2 = {"".join(p) for p in permutations("225")}
two5 = {"".join(p) for p in permutations("552")}
assert len(two2) == 3 and len(two5) == 3
assert three_kinds | two2 | two5 == set(both_end)
assert len(both_end) == 48 + 3 + 3 == 54
assert 7 * 54 == 378
assert sum(1 for n in both if str(n)[0] in "1346789") == 378          # case 3
assert 271 + 271 + 378 == 920

# --- Traps ---
# C 974: let the first digit be zero (all strings 0000-9999)
strings = ["".join(t) for t in product("0123456789", repeat=4)]
c = sum(1 for s in strings if "2" in s and "5" in s)
assert c == 10000 - 9**4 - 9**4 + 8**4 == 974
assert sum(1 for s in strings if s[0] == "0" and "2" in s and "5" in s) == 54   # zero = 8th "other" lead
assert 920 + 54 == 974
assert "0257"[0] == "0" and has(257, "2", "5")
# E 1432: zero allowed to lead only in the overlap pile
assert 8 * 8 * 8 * 8 == 4096 and 4096 - 3584 == 512
assert 9000 - 5832 - 5832 + 4096 == 1432 == 920 + 512
# D 1200: place a 2 (4 spots), a 5 (3 spots), fill the other two freely
placements = []
for i in range(4):
    for j in range(4):
        if i == j:
            continue
        for a, b in product("0123456789", repeat=2):
            d = [None] * 4
            d[i], d[j] = "2", "5"
            rest = [k for k in range(4) if d[k] is None]
            d[rest[0]], d[rest[1]] = a, b
            placements.append("".join(d))
assert len(placements) == 4 * 3 * 10 * 10 == 1200
assert placements.count("2257") == 2                                   # counted twice
assert "0257" in placements                                            # zero up front sneaks in
# A 840: too small
assert 840 < 920 and 920 - 840 == 80

# --- Variant: three-digit numbers with at least one 0 and at least one 5 ---
THREE = range(100, 1000)
v = [n for n in THREE if has(n, "0", "5")]
assert len(THREE) == 9 * 10 * 10 == 900
assert sum(1 for n in THREE if "0" not in str(n)) == 9 * 9 * 9 == 729
assert sum(1 for n in THREE if "5" not in str(n)) == 8 * 9 * 9 == 648
assert sum(1 for n in THREE if "0" not in str(n) and "5" not in str(n)) == 8 * 8 * 8 == 512
assert 729 + 648 - 512 == 865 and 900 - 865 == 35
assert len(v) == 35

print("all checks pass: answer 920 (B); variant 35")
