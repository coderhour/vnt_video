"""Verify amc_practice_amc8_counting_template:c1-219 (three couples, round table of 6, no partners adjacent,
rotations equal). Run: python3 studio/src/videos/2026-12-21-couples-round-table/verify.py"""
from itertools import permutations
from math import factorial as f

def classes(people, ok):
    """Count seatings around a round table of len(people) chairs, up to rotation, that satisfy ok(seating)."""
    n = len(people)
    seen, count = set(), 0
    for p in permutations(people):
        key = min(tuple(p[i:] + p[:i]) for i in range(n))
        if key in seen:
            continue
        seen.add(key)
        if ok(p):
            count += 1
    return count

def adj(p, a, b):
    n = len(p); i, j = p.index(a), p.index(b)
    return (i - j) % n in (1, n - 1)

# Couples: Ivy-Ian, Nora-Ned, Tess-Tom
C = [("Ivy", "Ian"), ("Nora", "Ned"), ("Tess", "Tom")]
P = [x for c in C for x in c]

total = classes(P, lambda p: True)
assert total == 120 == f(5)                                   # 5*4*3*2*1
good = classes(P, lambda p: not any(adj(p, a, b) for a, b in C))
assert good == 32
choices = [16, 24, 32, 40, 48]; correct_index = 2
assert choices[correct_index] == good

# Inclusion-exclusion terms as spoken
one = classes(P, lambda p: adj(p, "Ivy", "Ian"))
assert one == 48 == 2 * f(4) and f(4) == 24                  # block + 4 people: fix block, 24 ways, 2 flips
assert 3 * one == 144 and 144 > 120                           # "only 120 in all"
two = classes(P, lambda p: adj(p, "Ivy", "Ian") and adj(p, "Nora", "Ned"))
assert two == 24 == 4 * f(3) and f(3) == 6                    # rest fill in 6 ways, x4 flips
assert 3 * two == 72                                          # 3 ways to pick two couples
three = classes(P, lambda p: all(adj(p, a, b) for a, b in C))
assert three == 16 == 2 * 8 and 2 ** 3 == 8                   # other two blocks 2 ways, 8 flip patterns
# an all-glued seating counted 1 - 3 + 3 = 1 after the add-back step -> still "good"
assert 1 - 3 + 3 == 1
assert 120 - 144 + 72 - 16 == 32

# Solution 2: Ivy fixed at chair 0 (top), chairs 0..5 clockwise; cases by Ian's chair
def seatings_fixed(ian_chair):
    rest = ["Nora", "Ned", "Tess", "Tom"]
    empty = [c for c in range(1, 6) if c != ian_chair]
    n = 0
    for perm in permutations(rest):
        seat = {0: "Ivy", ian_chair: "Ian"}
        seat.update(dict(zip(empty, perm)))
        p = [seat[i] for i in range(6)]
        if not any(adj(p, a, b) for a, b in C):
            n += 1
    return n
assert seatings_fixed(1) == 0 and seatings_fixed(5) == 0      # beside Ivy: impossible
assert seatings_fixed(3) == 16 == 2 * 2 * 2 * 2               # across: two side-by-side pairs {1,2},{4,5}
assert seatings_fixed(2) == 8 == 4 * 2                        # two chairs right: lone chair 1, row 3-4-5, middle 4
assert seatings_fixed(4) == 8                                 # mirror
assert 16 + 8 + 8 == 32
# Ian at 2: lone chair 1 touches only Ivy (0) and Ian (2); row 3,4,5 with middle 4
assert {(1 - 1) % 6, (1 + 1) % 6} == {0, 2}

# Trap stories (as spoken)
assert 120 - 144 + 72 == 48          # E: stop after adding back pairs (bank choice_note)
assert seatings_fixed(3) == 16       # A: only Ian straight across
assert 16 + 8 == 24                  # B: forget one side case
assert 8 * 1 == 8 and 8 * 2 == 16 and 120 - 144 + 72 - 8 == 40  # D: glued blocks given one way around: eight, not sixteen
assert 120 - 144 == -24              # "below zero" moment

# Variant: Hazel + two couples (Nora-Ned, Tess-Tom), round table of 5, rotations equal
V = ["Hazel", "Nora", "Ned", "Tess", "Tom"]
VC = C[1:]
vtot = classes(V, lambda p: True); assert vtot == 24 == f(4)
v1 = classes(V, lambda p: adj(p, "Nora", "Ned")); assert v1 == 12 == f(3) * 2
assert 2 * v1 == 24
v2 = classes(V, lambda p: all(adj(p, a, b) for a, b in VC)); assert v2 == 8 == f(2) * 4
vgood = classes(V, lambda p: not any(adj(p, a, b) for a, b in VC))
assert vgood == 8 == 24 - 24 + 8

# No figure with lengths: a round table with 6 equally spaced chairs, no off-scale concern.
print("all checks pass: answer 32 (choice C), variant 8")
