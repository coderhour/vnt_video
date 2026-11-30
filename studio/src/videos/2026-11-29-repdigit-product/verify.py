"""Verify AB x C = DDD (c1-758): answer, variant, and every number the narration says."""
from itertools import product

CHOICES = [2, 3, 4, 5, 6]
CORRECT_INDEX = 1

# --- brute force over all digit assignments -------------------------------------------
all_eq = []      # (A,B,C,D) with AB*C == DDD, no leading zeros, repeats allowed
for A, B, C, D in product(range(10), repeat=4):
    if A == 0 or D == 0 or C == 0:      # no number starts with 0 (C alone is a number)
        continue
    if (10 * A + B) * C == 111 * D:
        all_eq.append((A, B, C, D))
good = [t for t in all_eq if len(set(t)) == 4]
print("all equations (repeats allowed):", [(f"{a}{b}", c, f"{d}{d}{d}") for a, b, c, d in all_eq])
print("distinct:", good)
assert len(good) == CHOICES[CORRECT_INDEX] == 3
assert sorted(good) == sorted([(3, 7, 6, 2), (7, 4, 3, 2), (7, 4, 9, 6)])
# C = 0 would give DDD = 0, so allowing it changes nothing
assert all((10*a+b)*0 != 111*d for a in range(1, 10) for b in range(10) for d in range(1, 10))

# --- solution 1 facts ------------------------------------------------------------------
assert 111 == 3 * 37
assert all(37 % p for p in range(2, 37))           # 37 is prime
assert [m for m in range(10, 100) if m % 37 == 0] == [37, 74]
assert 37 * 3 == 111                                # next multiple is three digits
assert 3 * 37 == 111 and 2 * 37 == 74
assert 37 * 3 == 111 and 37 * 6 == 222 and 37 * 9 == 333
assert 74 * 3 == 222 and 74 * 6 == 444 and 74 * 9 == 666
# 37 x C = 111 x D  ->  C = 3 x D ; 74 x C = 111 x D -> 2C = 3D
assert [c for c in range(1, 10) if (37 * c) % 111 == 0] == [3, 6, 9]
assert [c for c in range(1, 10) if (74 * c) % 111 == 0] == [3, 6, 9]
assert len(all_eq) == 6                             # six candidates before the distinct check
# the three that fail and why
assert (3, 7, 3, 1) in all_eq     # C = A = 3
assert (3, 7, 9, 3) in all_eq     # D = A = 3
assert (7, 4, 6, 4) in all_eq     # D = B = 4

# --- solution 2: go through the nine repdigits -----------------------------------------
splits = {}
for D in range(1, 10):
    n = 111 * D
    splits[n] = [(ab, n // ab) for ab in range(10, 100) if n % ab == 0 and 1 <= n // ab <= 9]
print(splits)
assert splits == {111: [(37, 3)], 222: [(37, 6), (74, 3)], 333: [(37, 9)], 444: [(74, 6)],
                  555: [], 666: [(74, 9)], 777: [], 888: [], 999: []}
assert 555 == 37 * 15 and 777 == 37 * 21 and 888 == 74 * 12 and 999 == 37 * 27
assert 666 == 37 * 18

# --- traps (as spoken) -----------------------------------------------------------------
# 6: let letters share digits (bank note)
assert len(all_eq) == 6
# 2: count the different products: 222 and 666
assert len({d for *_, d in good}) == 2
# 5: forget that D must differ from A and B (only check C vs A, B)
five = [t for t in all_eq if len({t[0], t[1], t[2]}) == 3]
assert len(five) == 5 and (3, 7, 9, 3) in five and (7, 4, 6, 4) in five
# 4: forget that C must differ from A (and B): only check D vs A, B
four = [t for t in all_eq if t[3] not in (t[0], t[1]) and t[0] != t[1]]
assert len(four) == 4 and (3, 7, 3, 1) in four

# --- variant: AB x CD = EEE, AB < CD, five different digits ----------------------------
var = []
for A, B, C, D, E in product(range(10), repeat=5):
    if A == 0 or C == 0 or E == 0:
        continue
    ab, cd = 10 * A + B, 10 * C + D
    if ab < cd and ab * cd == 111 * E and len({A, B, C, D, E}) == 5:
        var.append((ab, cd, 111 * E))
print("variant:", var)
assert sorted(var) == [(12, 37, 444), (12, 74, 888), (18, 37, 666), (24, 37, 888)]
assert len(var) == 4
# spoken facts in the variant answer
assert 37 * 12 == 444 and 37 * 15 == 555 and 37 * 18 == 666 and 37 * 21 == 777
assert 37 * 24 == 888 and 37 * 27 == 999 and 74 * 12 == 888
assert 37 * 9 == 333 and 37 * 30 == 1110
# the partner 3E or 3E/2 is at most 27 < 37, so CD (the bigger) holds the 37
assert max(3 * E for E in range(1, 10)) == 27
# with CD = 74 the partner is 3E/2: two-digit only for E = 8 (12)
assert [3 * E // 2 for E in range(2, 10, 2) if 3 * E // 2 >= 10] == [12]
print("all checks pass; answer", CHOICES[CORRECT_INDEX], "variant", len(var))

# --- extra spoken facts ----------------------------------------------------------------
assert 222 == 2 * 111 and 999 == 9 * 111
assert 3 * 9 == 27 < 37
assert [3 * E for E in range(4, 10)] == [12, 15, 18, 21, 24, 27]
for ab, ok in [(12, True), (15, False), (18, True), (21, False), (24, True), (27, False)]:
    E = ab // 3
    assert (len(set(f"{ab}37{E}")) == 5) == ok, ab
assert len(set("1274" + "8")) == 5 and 12 * 74 == 888
assert 3 + 1 == 4
print("extra checks pass")
