"""Verify 2026-11-18-isosceles-perimeter-20 (amc_practice_amc8_geometry_template:c1-576)."""

def is_tri(x, y, z):
    s = sorted((x, y, z))
    return s[0] + s[1] > s[2]

def isosceles(maxp, flat=False, tri=True):
    """Set of sorted side triples, isosceles, whole sides, perimeter <= maxp."""
    out = set()
    for x in range(1, maxp + 1):
        for y in range(x, maxp + 1):
            for z in range(y, maxp + 1):
                if x + y + z > maxp or not (x == y or y == z):
                    continue
                s = (x, y, z)
                if tri and not (is_tri(*s) or (flat and s[0] + s[1] == s[2])):
                    continue
                out.add(s)
    return out

def legs_of(t):
    x, y, z = t
    return y  # the repeated value is always the middle one when sorted

ALL = isosceles(19)
ans = len(ALL)
choices = [35, 41, 45, 50, 81]
assert ans == 41 and choices[1] == ans, ans  # correct_index = 1

# Solution 1: by leg length; base runs 1 .. min(2*leg - 1, 19 - 2*leg)
col = [sum(1 for t in ALL if legs_of(t) == a) for a in range(1, 11)]
assert col == [1, 3, 5, 7, 9, 7, 5, 3, 1, 0], col
for a in range(1, 10):
    assert col[a - 1] == min(2 * a - 1, 19 - 2 * a)
assert 1 + 3 + 5 + 7 + 9 == 25 == 5 * 5 and 7 + 5 + 3 + 1 == 16 == 4 * 4 and 25 + 16 == 41
# hook: legs 5 -> 9 triangles, legs 9 -> 1; legs 10 already make 20
assert col[4] == 9 and col[8] == 1 and 2 * 10 == 20
# no triangle in two rows: the repeated side is unique per triple
assert len({(legs_of(t), t) for t in ALL}) == len(ALL)

# Extra check, not narrated: count by base. base b in a triangle (a, a, b): legs a with 2a > b and 2a + b <= 19
def base_of(t):
    x, y, z = t
    return z if x == y else x
row = {}
for t in ALL:
    a = legs_of(t); b = base_of(t)
    row.setdefault(b, []).append(a)
rows = [len(row.get(b, [])) for b in range(1, 11)]
assert rows == [9, 7, 7, 5, 5, 3, 3, 1, 1, 0], rows
ranges = {b: (min(v), max(v)) for b, v in row.items()}
assert ranges == {1: (1, 9), 2: (2, 8), 3: (2, 8), 4: (3, 7), 5: (3, 7), 6: (4, 6), 7: (4, 6), 8: (5, 5), 9: (5, 5)}, ranges
assert 6 + 6 + 10 == 22  # base 10 needs legs >= 6 -> perimeter 22, too big
assert sum(rows) == 41

# Traps
equi = [t for t in ALL if t[0] == t[2]]
assert len(equi) == 6 and max(equi) == (6, 6, 6) and 3 * 7 == 21
assert ans - len(equi) == 35                          # A: skipped equilaterals
p20 = isosceles(20) - ALL
assert sorted(p20) == [(2, 9, 9), (4, 8, 8), (6, 6, 8), (6, 7, 7)], sorted(p20)
assert sorted(legs_of(t) for t in p20) == [6, 7, 8, 9]
assert len(isosceles(20)) == 45                      # C: "less than 20" read as "20 or less"
flats20 = isosceles(20, flat=True) - isosceles(20)
assert sorted(flats20) == [(a, a, 2 * a) for a in range(1, 6)], sorted(flats20)
assert len(isosceles(20, flat=True)) == 50 == 41 + 4 + 5   # D: also flat ones (perimeter 4*leg <= 20)
nocheck = isosceles(19, tri=False)
assert len(nocheck) == 81   # same count as sets of sides: each (legs, base) pair is one side list
# without the triangle rule, legs a and base b with 2a + b <= 19, b >= 1 (counted as leg/base pairs)
pairs = [(a, b) for a in range(1, 10) for b in range(1, 20) if 2 * a + b <= 19]
cnt = [sum(1 for a2, b in pairs if a2 == a) for a in range(1, 10)]
assert cnt == [17, 15, 13, 11, 9, 7, 5, 3, 1] and len(pairs) == 81 == 9 * 9   # E: forgot the triangle rule

# Solution 2: 81 pairs fit the perimeter; take away the broken ones (base >= 2 * legs)
broken = [sum(1 for a2, b in pairs if a2 == a and b >= 2 * a) for a in range(1, 10)]
assert broken == [16, 12, 8, 4, 0, 0, 0, 0, 0], broken
assert [(2 * a, 19 - 2 * a) for a in range(1, 5)] == [(2, 17), (4, 15), (6, 13), (8, 11)]
assert 5 + 5 + 10 == 20 and sum(broken) == 40 and 81 - 40 == 41
assert all(2 + b <= 19 for b in range(1, 18)) and 2 + 18 > 19

# Variant: perimeter 16 or less
V = isosceles(16)
vcol = [sum(1 for t in V if legs_of(t) == a) for a in range(1, 9)]
assert vcol == [1, 3, 5, 7, 6, 4, 2, 0], vcol
for a in range(1, 9):
    assert vcol[a - 1] == max(0, min(2 * a - 1, 16 - 2 * a))
assert 1 + 3 + 5 + 7 == 16 and 6 + 4 + 2 == 12 and len(V) == 28
assert 2 * 8 == 16 and 16 - 10 == 6
print("answer", ans, "| cols", col[:9], "| rows", rows[:9], "| traps 35 45 50 81 ok | variant", len(V))
