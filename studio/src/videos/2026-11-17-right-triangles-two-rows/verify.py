"""Verify 2026-11-17-right-triangles-two-rows (amc_practice_amc8_counting_template:c1-563).

Two rows of n dots, 1 unit apart across, rows `gap` apart. Count right triangles.
"""
from itertools import combinations
from math import isqrt, sqrt

CHOICES = [40, 43, 46, 52, 100]
CORRECT_INDEX = 2


def dots(n, gap=1):
    return [(x, y) for y in (0, gap) for x in range(n)]


def d2(p, q):
    return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2


def right_corner(tri):
    """Return the vertex with the right angle, or None (non-degenerate only)."""
    a, b, c = tri
    if (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) == 0:
        return "flat"
    for v, p, q in ((a, b, c), (b, a, c), (c, a, b)):
        if (p[0] - v[0]) * (q[0] - v[0]) + (p[1] - v[1]) * (q[1] - v[1]) == 0:
            return v
    return None


def classify(n, gap=1):
    total = flat = upright = slanted = 0
    for tri in combinations(dots(n, gap), 3):
        rc = right_corner(tri)
        if rc == "flat":
            flat += 1
            continue
        total += 1
        if rc is None:
            continue
        # has a vertical side?
        if any(p[0] == q[0] for p, q in combinations(tri, 2)):
            upright += 1
        else:
            slanted += 1
            # slanted corner must be the lone dot, centred over a 2-step pair
            others = [p for p in tri if p != rc]
            assert others[0][1] == others[1][1] != rc[1]
    return total, flat, upright, slanted


# --- the question ---
total, flat, upright, slanted = classify(5)
answer = upright + slanted
print(f"5 per row: triangles={total} flat={flat} upright={upright} slanted={slanted} answer={answer}")
assert flat == 2 * 10  # three dots in one row: 5 choose 3 = 10 per row
assert total == 100
assert upright == 40 and slanted == 6 and answer == 46
assert CHOICES[CORRECT_INDEX] == answer
assert 10 * 4 == 40          # sol 1 case one: corner dot x partner in the row
assert 3 + 3 == 6            # lone dot 2nd/3rd/4th, both rows

# hook: which wins? with a straight-up side (40) vs without (6)
assert upright > slanted

# --- sol 1 case two: Pythagoras table, p steps left, q steps right, row gap 1 ---
for p in range(0, 5):
    for q in range(0, 5):
        if p + q > 4 or p + q == 0:
            continue
        legs = (p * p + 1) + (q * q + 1)
        base = (p + q) ** 2
        # p = 0 or q = 0 means a row dot is straight below: corner is at the row dot (case one)
        if p >= 1 and q >= 1:
            assert (legs == base) == (p == 1 and q == 1), (p, q)
table = {(1, 1): (2 + 2, 4), (1, 2): (2 + 5, 9), (1, 3): (2 + 10, 16), (2, 2): (5 + 5, 16)}
for (p, q), (s, b) in table.items():
    assert s == p * p + 1 + q * q + 1 and b == (p + q) ** 2
print("Pythagoras table:", table)

# "both row dots on the same side -> angle too narrow": dot product > 0 (acute)
for c in range(5):
    for a, b in combinations(range(5), 2):
        if (a - c) * (b - c) > 0:  # same side
            assert (a - c) * (b - c) + 1 > 0
        if a == c or b == c:       # one row dot straight below -> corner is at that row dot
            pass

# --- sol 2: circle on the pair as diameter, other row 1 unit away ---
for d in range(1, 5):
    r = d / 2
    if r < 1:
        print(f"pair {d} step: radius {r} < 1, misses other row")
        continue
    off = sqrt(r * r - 1)  # horizontal offset of crossing from centre
    hits = []
    for left in range(0, 5 - d):
        centre = left + r
        for x in (centre - off, centre + off):
            if abs(x - round(x)) < 1e-9 and 0 <= round(x) <= 4:
                hits.append(round(x))
    print(f"pair {d} step: radius {r}, crosses at centre +- {off:.3f}, dots hit over all {5 - d} pairs: {sorted(set(hits))}")
    if d == 2:
        assert off == 0
    else:
        assert hits == []
two_step_pairs = [(a, a + 2) for a in range(5 - 2)]
assert len(two_step_pairs) == 3  # dots 1&3, 2&4, 3&5

# --- traps ---
assert upright == CHOICES[0]               # A: case one only
assert upright + 3 == CHOICES[1]           # B: slanted in one row only
assert upright + 2 * slanted == CHOICES[3]  # D: six counted twice (40 + 12)
assert total == CHOICES[4]                 # E: every triangle
assert 4 + 3 + 2 + 1 == 10 and 10 * 5 * 2 == 100

# --- variant: two rows of 6 dots ---
vt, vf, vu, vs = classify(6)
print(f"variant 6 per row: upright={vu} slanted={vs} answer={vu + vs}")
assert vu == 12 * 5 == 60
assert vs == 4 * 2 == 8
assert vu + vs == 68
assert 68 not in CHOICES

# sanity for the "farther apart" remark: rows 2 apart, 5 dots
print("rows 2 apart, 5 dots:", classify(5, gap=2)[2:])
print("verify: all checks pass")
