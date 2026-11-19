"""Brute-force check for 2026-11-18-boys-girls-round-table
(amc_practice_amc8_counting_template:c1-208).

Chairs 0..7 around the table. People: boys L(eo), B1, B2, B3; girls Z(oe), G1, G2, G3.
Rotations count as the same; mirror images do NOT (the question only names rotations).
"""
from itertools import permutations

BOYS = ["L", "B1", "B2", "B3"]
GIRLS = ["Z", "G1", "G2", "G3"]
N = 8


def is_boy(p):
    return p in BOYS


def alternates(s):
    return all(is_boy(s[i]) != is_boy(s[(i + 1) % len(s)]) for i in range(len(s)))


def beside(s, a, b):
    i, j = s.index(a), s.index(b)
    return (i - j) % len(s) in (1, len(s) - 1)


def rot_key(s):
    return min(tuple(s[k:] + s[:k]) for k in range(len(s)))


def rot_mirror_key(s):
    r = list(reversed(s))
    return min(rot_key(s), rot_key(r))


people = BOYS + GIRLS
labeled = [list(p) for p in permutations(people) if alternates(p) and beside(p, "L", "Z")]
classes = {rot_key(s) for s in labeled}

# --- answer -------------------------------------------------------------
choices = [36, 72, 144, 288, 576]
correct_index = 1
answer = len(classes)
assert answer == 72, answer
assert choices[correct_index] == answer
# every class has exactly 8 chair-labeled seatings (distinct people: no seating repeats under a spin)
assert len(labeled) == 8 * answer == 576
print("answer:", answer, "(choice B)")

# --- Solution 1: seat by seat (Leo fixed in chair 0) ----------------------
fixed = [s for s in labeled if s[0] == "L"]
assert len(fixed) == 72
# chairs beside Leo (1 and 7) are girls' chairs; girls' chairs = odd = 4, boys' = even = 4 (incl. Leo's)
assert all(not is_boy(s[1]) and not is_boy(s[7]) for s in fixed)
assert sum(1 for c in range(N) if c % 2 == 1) == 4
zoe_spots = {s.index("Z") for s in fixed}
assert zoe_spots == {1, 7}                       # Zoe: 2 choices
assert 3 * 2 * 1 == 6                            # other girls, other boys
assert 2 * 6 * 6 == 72
print("sol1: 2 x 6 x 6 =", 2 * 6 * 6)

# --- Solution 2: fair share ---------------------------------------------
no_zoe_rule = [list(p) for p in permutations(people) if p[0] == "L" and alternates(p)]
assert len(no_zoe_rule) == 6 * 24 == 144         # 3! boys x 4! girls
per_chair = {c: sum(1 for s in no_zoe_rule if s[c] == "Z") for c in (1, 3, 5, 7)}
assert len(set(per_chair.values())) == 1         # each girls' chair holds Zoe equally often
assert per_chair[1] + per_chair[7] == 144 // 2 == 72
print("sol2: 144 / 2 =", 144 // 2, "  per girls' chair:", per_chair)

# --- Traps -----------------------------------------------------------------
# A 36: Zoe on one side only
one_side = [s for s in fixed if s[1] == "Z"]
assert len(one_side) == 1 * 6 * 6 == 36
# A 36 (also): mirror images treated as the same too = 72 halved
assert len({rot_mirror_key(s) for s in labeled}) == 72 // 2 == 36
# C 144: forgot the Leo-Zoe rule
assert len(no_zoe_rule) == 144
# D 288: boys on four set chairs (even), Leo picks any of them -> 4 x 72
boys_even = [s for s in labeled if all(is_boy(s[c]) for c in (0, 2, 4, 6))]
assert len(boys_even) == 4 * 72 == 288
# each seating counted 4 times there: the spins by 0, 2, 4, 6 chairs keep boys on boys' chairs
from collections import Counter
cnt = Counter(rot_key(s) for s in boys_even)
assert set(cnt.values()) == {4} and len(cnt) == 72
# E 576: Leo in any of 8 chairs -> 8 x 72, each seating counted 8 times (one per spin)
assert len(labeled) == 8 * 72 == 576
cnt = Counter(rot_key(s) for s in labeled)
assert set(cnt.values()) == {8}
# hook: of every 8 chair-labeled seatings, 1 is new, 7 are repeats
assert len(labeled) - len(classes) == 7 * 72
print("traps: 36 36 144 288 576 ok")

# --- Variant: Leo sits between his two sisters Zoe and Mia ---------------
VG = ["Z", "M", "G1", "G2"]
vpeople = BOYS + VG
vlabeled = [p for p in permutations(vpeople)
            if all((p[i] in BOYS) != (p[(i + 1) % N] in BOYS) for i in range(N))
            and beside(list(p), "L", "Z") and beside(list(p), "L", "M")]
vans = len({rot_key(list(p)) for p in vlabeled})
assert vans == 2 * (2 * 1) * (3 * 2 * 1) == 24, vans
print("variant: 2 x 2 x 6 =", vans)
print("all checks passed")
