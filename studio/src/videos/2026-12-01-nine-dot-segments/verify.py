"""verify.py for 2026-12-01-nine-dot-segments (amc_practice_amc8_counting_template:c1-556)."""
from itertools import combinations
from math import comb, gcd

CHOICES = [20, 28, 30, 32, 36]
CORRECT_INDEX = 1


def grid(w, h):
    return [(x, y) for y in range(h) for x in range(w)]


def blocked(p, q, pts):
    """True if some other grid point lies strictly between p and q."""
    for r in pts:
        if r in (p, q):
            continue
        cross = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
        if cross == 0 and min(p[0], q[0]) <= r[0] <= max(p[0], q[0]) and min(p[1], q[1]) <= r[1] <= max(p[1], q[1]):
            return True
    return False


def good_count(w, h):
    pts = grid(w, h)
    return sum(1 for p, q in combinations(pts, 2) if not blocked(p, q, pts))


P = grid(3, 3)
pairs = list(combinations(P, 2))
# all pairs: 9 x 8 / 2 = 36
assert 9 * 8 == 72 and 72 // 2 == 36 == len(pairs) == comb(9, 2)
bad = [(p, q) for p, q in pairs if blocked(p, q, P)]
good = 36 - len(bad)
assert len(bad) == 8 and good == 28 == good_count(3, 3)
assert CHOICES[CORRECT_INDEX] == good
# the 8 bad segments: 3 rows, 3 columns, 2 diagonals (each end to end, through the middle point)
rows = [b for b in bad if b[0][1] == b[1][1]]
cols = [b for b in bad if b[0][0] == b[1][0]]
diags = [b for b in bad if b not in rows and b not in cols]
assert (len(rows), len(cols), len(diags)) == (3, 3, 2) and 3 + 3 + 2 == 8 and 36 - 8 == 28
# every bad segment has length 2 across (end to end) and exactly one point in the middle
for p, q in bad:
    assert ((p[0] + q[0]) % 2, (p[1] + q[1]) % 2) == (0, 0)
# through the center (1,1): 4 of them; through a side midpoint: the other 4
center = [b for b in bad if ((b[0][0] + b[1][0]) // 2, (b[0][1] + b[1][1]) // 2) == (1, 1)]
assert len(center) == 4 and len(bad) - len(center) == 4

# Solution 2: sort good segments by shape (steps across, steps down)
shape = {}
for p, q in pairs:
    if not blocked(p, q, P):
        s = tuple(sorted((abs(p[0] - q[0]), abs(p[1] - q[1]))))
        shape[s] = shape.get(s, 0) + 1
assert shape == {(0, 1): 12, (1, 1): 8, (1, 2): 8}
assert 12 + 8 + 8 == 28
# 12 short sides: 3 rows x 2 + 3 columns x 2
assert 3 * 2 + 3 * 2 == 12
# 8 small diagonals: 4 small squares x 2
assert 4 * 2 == 8
# 8 long slants (one across, two down or two across, one down): 4 skinny rectangles x 2
skinny = [(x, y, a, b) for a, b in ((1, 2), (2, 1)) for x in range(3 - a) for y in range(3 - b)]
assert len(skinny) == 4 and 4 * 2 == 8
# blocked shapes: (0,2) and (2,2) -> 6 + 2
assert all(tuple(sorted((abs(p[0]-q[0]), abs(p[1]-q[1])))) in {(0, 2), (2, 2)} for p, q in bad)
# a segment is clear exactly when gcd(across, down) == 1
for p, q in pairs:
    assert (gcd(abs(p[0] - q[0]), abs(p[1] - q[1])) == 1) == (not blocked(p, q, P))

# Traps (as spoken)
assert 36 == CHOICES[4]                      # E: every pair, nothing removed
assert 36 - 6 == 30 == CHOICES[2]            # C: remove 3 rows + 3 columns only
assert 36 - 4 == 32 == CHOICES[3]            # D: remove only the 4 through the center
assert 12 + 8 == 20 == CHOICES[0]            # A: "that's what you'd get if you" join only neighbors (sides + small diagonals)
# and the 8 long slants are clear: no point between their ends
assert shape[(1, 2)] == 8

# Variant: 3 rows of 4 dots
VP = grid(4, 3)
assert len(VP) == 12 and 12 * 11 // 2 == 66 == comb(12, 2)
vbad = [(p, q) for p, q in combinations(VP, 2) if blocked(p, q, VP)]
# rows of 4: pairs with a dot between = 1st-3rd, 2nd-4th, 1st-4th = 3 per row
row4 = [(a, b) for a, b in combinations(range(4), 2) if b - a >= 2]
assert len(row4) == 3 and 3 * 3 == 9
assert 4 * 1 == 4              # 4 columns of 3 dots, 1 each
# diagonals with 3 dots: 2 each way = 4
assert len(vbad) == 9 + 4 + 4 == 17
assert 66 - 17 == 49 == good_count(4, 3)
vrows = [b for b in vbad if b[0][1] == b[1][1]]
vcols = [b for b in vbad if b[0][0] == b[1][0]]
assert len(vrows) == 9 and len(vcols) == 4 and len(vbad) - 9 - 4 == 4

# Point-view check (not narrated): corners see 5, sides 7, center 8 -> (20+28+8)/2 = 28
see = {p: sum(1 for q in P if q != p and not blocked(p, q, P)) for p in P}
assert sum(see.values()) == 56 and 56 // 2 == 28

print("all checks pass: answer 28 (choice B), variant 49")

# "Any other line hits at most two points": exactly 8 lines hold 3+ points
lines3 = set()
for a, b, c in combinations(P, 3):
    if (b[0]-a[0])*(c[1]-a[1]) == (b[1]-a[1])*(c[0]-a[0]):
        lines3.add(frozenset((a, b, c)))
assert len(lines3) == 8
# variant: lines of 3+ points = 3 rows + 4 columns + 4 diagonals; rows hold 4
print("line check pass")
