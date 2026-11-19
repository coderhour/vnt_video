"""Verify 2026-11-16-painted-box-36 (amc_practice_amc8_counting_template:c1-776).

A box n x n x (n+1) is painted on all six faces and cut into unit cubes.
Exactly 36 cubes have no paint. How many have exactly one painted face?
Choices: A 54, B 60, C 66, D 72, E 84; correct_index = 2 (C, 66).
"""
from itertools import product


def paint_counts(a, b, c):
    """Brute force: for every unit cube, count how many box faces it touches."""
    counts = {0: 0, 1: 0, 2: 0, 3: 0}
    for x, y, z in product(range(a), range(b), range(c)):
        k = sum(v in (0, m - 1) for v, m in ((x, a), (y, b), (z, c)))
        counts[k] += 1
    return counts


def core(a, b, c):
    return (a - 2) * (b - 2) * (c - 2)


CHOICES = [54, 60, 66, 72, 84]
CORRECT_INDEX = 2

# --- Step 1: find n (try n = 2, 3, 4, ...) -----------------------------
table = {n: paint_counts(n, n, n + 1)[0] for n in range(2, 12)}
assert table[2] == 0 and table[3] == 2 and table[4] == 12 and table[5] == 36 and table[6] == 80
hits = [n for n, z in table.items() if z == 36]
assert hits == [5], hits
n = 5
a, b, c = n, n, n + 1                      # 5 x 5 x 6
assert (n - 2, n - 2, n - 1) == (3, 3, 4)  # the hidden core
assert 3 * 3 * 4 == 36
assert all(table[k] < table[k + 1] for k in range(2, 11))  # grows, so only one n works

counts = paint_counts(a, b, c)
total = a * b * c
assert total == 150
assert counts == {0: 36, 1: 66, 2: 40, 3: 8}, counts
answer = counts[1]
assert answer == CHOICES[CORRECT_INDEX] == 66

# --- Solution 1: face by face -------------------------------------------
end_face = (5 - 2) * (5 - 2)    # each 5 x 5 end face: middle 3 x 3
long_face = (5 - 2) * (6 - 2)   # each 5 x 6 long face: middle 3 x 4
assert end_face == 9 and long_face == 12
assert 2 * end_face == 18 and 4 * long_face == 48
assert 2 * end_face + 4 * long_face == 66
# check the face story cube by cube: one-face cubes on each face
per_face = {}
for x, y, z in product(range(a), range(b), range(c)):
    touched = [(ax, v) for ax, (v, m) in enumerate(((x, a), (y, b), (z, c))) if v in (0, m - 1)]
    if len(touched) == 1:
        per_face[touched[0]] = per_face.get(touched[0], 0) + 1
assert sorted(per_face.values()) == [9, 9, 12, 12, 12, 12], per_face

# --- Solution 2: the core's skin ----------------------------------------
# every one-face cube sits right on top of one face square of the 3 x 3 x 4 core
core_sa = 2 * (3 * 3 + 3 * 4 + 3 * 4)
assert (3 * 3, 3 * 4, 3 * 4) == (9, 12, 12)
assert 9 + 12 + 12 == 33 and core_sa == 66

# --- Check: take away the rest (used as a quick check line, optional) ----
corners = 8
edge = 8 * (5 - 2) + 4 * (6 - 2)   # 8 edges of length 5, 4 edges of length 6
assert edge == 24 + 16 == 40
assert total - 36 - edge - corners == 66

# --- Traps -----------------------------------------------------------------
trap_A = 6 * 9                       # 3 x 3 middle on all six faces (bank note)
trap_B = 4 * 9 + 2 * 12              # faces mixed up: 3x3 on the four long faces, 3x4 on the two ends
trap_D = 6 * 12                      # 3 x 4 middle on all six faces
trap_E = 36 + 40 + 8                 # every cube that is NOT one-face (= 150 - 66)
assert (trap_A, trap_B, trap_D, trap_E) == (54, 60, 72, 84)
assert trap_E == total - 66
assert sorted([trap_A, trap_B, answer, trap_D, trap_E]) == CHOICES

# --- Variant: n x (n+1) x (n+2), 24 unpainted -----------------------------
vt = {m: paint_counts(m, m + 1, m + 2)[0] for m in range(2, 10)}
assert vt[3] == 6 and vt[4] == 24 and vt[5] == 60
assert [m for m, z in vt.items() if z == 24] == [4]
vc = paint_counts(4, 5, 6)
assert core(4, 5, 6) == 2 * 3 * 4 == 24
v_faces = 2 * (2 * 3) + 2 * (2 * 4) + 2 * (3 * 4)   # 4x5, 4x6, 5x6 faces
assert (2 * 3, 2 * 4, 3 * 4) == (6, 8, 12)
assert (12, 16, 24) == (2 * 6, 2 * 8, 2 * 12)
assert v_faces == 12 + 16 + 24 == 52
assert 2 * (6 + 8 + 12) == 52
assert vc[1] == 52, vc

print("n =", n, "box 5x5x6, counts", counts)
print("answer", answer, "-> choice", "ABCDE"[CORRECT_INDEX])
print("traps", trap_A, trap_B, trap_D, trap_E)
print("variant: box 4x5x6, counts", vc, "-> 52")
print("all checks pass")
