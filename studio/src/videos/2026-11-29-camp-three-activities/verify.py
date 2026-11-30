"""Verify 2026-11-29-camp-three-activities (amc_practice_amc8_counting_template:c1-449).

40 campers, each in >= 1 of canoe (22), archery (18), crafts (20); exactly 3 in all three.
How many chose exactly one?  Choices 3, 14, 17, 20, 23; correct_index 4 -> 23.
Brute force over every Venn filling (7 regions, abc fixed) and check the answer is forced.
"""
from itertools import product

CHOICES = [3, 14, 17, 20, 23]
CORRECT_INDEX = 4


def fillings(n, sizes, triple):
    """All Venn fillings: only_a, only_b, only_c, ab, ac, bc (non-negative ints), abc = triple."""
    A, B, C = sizes
    out = []
    for ab, ac, bc in product(range(n + 1), repeat=3):
        a = A - ab - ac - triple
        b = B - ab - bc - triple
        c = C - ac - bc - triple
        if min(a, b, c) < 0:
            continue
        if a + b + c + ab + ac + bc + triple != n:
            continue
        out.append((a, b, c, ab, ac, bc, triple))
    return out


def exactly(f):
    a, b, c, ab, ac, bc, t = f
    return a + b + c, ab + ac + bc, t


# ---------- main question ----------
N, SIZES, T = 40, (22, 18, 20), 3
fs = fillings(N, SIZES, T)
assert fs, "no valid Venn filling"
ones = {exactly(f)[0] for f in fs}
twos = {exactly(f)[1] for f in fs}
assert ones == {23} and twos == {14}, (ones, twos)
ANSWER = 23
assert CHOICES[CORRECT_INDEX] == ANSWER
print(f"main: {len(fs)} valid fillings, exactly-one always {ones}, exactly-two always {twos}")
print("  sample filling (a,b,c,ab,ac,bc,abc):", fs[0])

# Solution 1 (as spoken): extra sign-ups
signups = 22 + 18 + 20
assert signups == 60
extra = signups - 40
assert extra == 20
assert 3 * 2 == 6                 # all-three campers make two extras each
assert extra - 6 == 14            # fourteen extras left -> fourteen two-activity campers
assert 40 - 14 - 3 == 23
assert 23 * 1 + 14 * 2 + 3 * 3 == 60 and (23, 28, 9) == (23, 14 * 2, 3 * 3)   # quick check line

# Solution 2 (as spoken): pretend everyone picked two
assert 40 * 2 == 80
assert 80 - 60 == 20              # twenty short
# one-activity campers are 1 short each, all-three 1 over each, two-activity exact:
# ones - 3 = 20
assert 23 - 3 == 20 and 20 + 3 == 23
for f in fs:
    o, w, t = exactly(f)
    assert 2 * 40 - (o + 2 * w + 3 * t) == o - t

# "The three lists add up to more than forty"
assert signups > 40

# Traps (as spoken)
assert CHOICES[0] == 3            # all-three count read as the answer
assert CHOICES[1] == 14           # stop at the two-activity campers
assert 14 + 3 == 17 == CHOICES[2] # everyone in more than one activity
assert 60 - 40 == 20 == CHOICES[3]  # extra sign-ups, not campers
assert 40 - 20 == 20              # "call the twenty the overlap campers": 40 - 20 is 20 again
assert 14 + 3 != 20               # the overlap campers are really 17, not 20
# "an all-three camper makes two extras, not one": counting it once gives 20 - 3 = 17 two-activity, 40-17-3=20
assert 20 - 3 == 17 and 40 - 17 - 3 == 20

# ---------- variant ----------
VN, VSIZES, VT = 50, (25, 21, 19), 4
vf = fillings(VN, VSIZES, VT)
assert vf, "variant: no valid filling"
vones = {exactly(f)[0] for f in vf}
vtwos = {exactly(f)[1] for f in vf}
assert vones == {39} and vtwos == {7}, (vones, vtwos)
VANSWER = 39
for f in vf:
    o, w, t = exactly(f)
    assert 2 * 50 - (o + 2 * w + 3 * t) == o - t
print(f"variant: {len(vf)} fillings, exactly-one {vones}, exactly-two {vtwos}")
assert 50 * 2 == 100
assert 25 + 21 + 19 == 65
assert 100 - 65 == 35
assert 35 + 4 == 39
assert 65 - 50 == 15 and 4 * 2 == 8 and 15 - 8 == 7     # extras method
assert 50 - 7 - 4 == 39
assert 39 * 1 + 7 * 2 + 4 * 3 == 65 and (7 * 2, 4 * 3) == (14, 12)

# ---------- figure: Venn circles drawn equal size (no area ruler) ----------
# Nothing is to scale; the brief fixes three equal circles. No length/area appears in the figure.
print("all checks passed: answer", ANSWER, "variant", VANSWER)
