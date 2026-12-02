"""verify.py for 2026-12-01-extra-side-corners (amc_practice_amc8_geometry_template:c1-113).
Every number the narration states is checked here. Exact arithmetic with Fraction."""
from fractions import Fraction as F

choices = [6, 8, 9, 10, 12]
correct_index = 2

def interior(n): return 180 - F(360, n)
def exterior(n): return F(360, n)

# --- main question: brute force n = 3..1000
sols = [n for n in range(3, 1001) if interior(n + 1) - interior(n) == 4]
assert sols == [9], sols
assert choices[correct_index] == 9

# hook / question: one extra side -> every corner 4 degrees wider (n = 9)
assert interior(9) == 140 and interior(10) == 144

# sol1: bug turns total 360; outside angle = 360/n; inside + outside = 180
for n in range(3, 50):
    assert interior(n) + exterior(n) == 180
    assert n * exterior(n) == 360
# inside grows by 4 <=> outside shrinks by 4
assert exterior(9) - exterior(10) == 4
# table from the choices
table = {6: 60, 8: 45, 9: 40, 10: 36, 12: 30}
for n, v in table.items():
    assert exterior(n) == v, n
assert 45 - 40 == 5 and exterior(8) - exterior(9) == 5          # near miss 8/9
assert 40 - 36 == 4                                              # 9/10
# check line: 140 and 144
assert interior(9) == 140 and interior(10) == 144

# sol2: 360/n - 360/(n+1) = 360/(n(n+1))
for n in range(3, 200):
    assert exterior(n) - exterior(n + 1) == F(360, n * (n + 1))
    assert 360 * (n + 1) - 360 * n == 360
assert F(360, 4) == 90
assert [n for n in range(1, 100) if n * (n + 1) == 90] == [9]
assert 9 * 10 == 90

# traps
gap = lambda n: exterior(n) - exterior(n + 1)
# D 10: "answered with the bigger polygon" -> n + 1 = 10
assert 9 + 1 == 10
# "ten sides gives thirty-six, eleven sides about thirty-three. A gap of about three."
assert exterior(10) == 36 and round(exterior(11)) == 33 and round(gap(10)) == 3
# B 8: five degrees apart
assert gap(8) == 5
# A 6: more than eight degrees apart
assert 8 < gap(6) < 9
# E 12: about two degrees apart
assert round(gap(12)) == 2
# "more sides, smaller gap" (strictly decreasing)
assert all(gap(n) > gap(n + 1) for n in range(3, 500))

# --- variant: n vs n+2 sides, interior 2 degrees smaller
vs = [n for n in range(3, 2001) if interior(n + 2) - interior(n) == 2]
assert vs == [18], vs
for n in range(3, 200):
    assert exterior(n) - exterior(n + 2) == F(720, n * (n + 2))
assert 360 * 2 == 720 and 720 // 2 == 360
assert [n for n in range(1, 400) if n * (n + 2) == 360] == [18]
assert 18 * 20 == 360 and exterior(18) == 20 and exterior(20) == 18

# --- off-scale figure check: pre-pause polygon fragments are drawn with corner angles
# 126 and 133 degrees. As regular-polygon corners they would mean 360/54 and 360/47 sides,
# neither near the answer 9 (140 deg) or the variant's 18 (160 deg); nearest choice is 6/8.
for a in (126, 133):
    implied = 360 / (180 - a)
    nearest = min(choices, key=lambda c: abs(c - implied))
    assert nearest != 9, (a, implied)
    assert abs(implied - 18) > 5
# the drawn difference 133 - 126 = 7, not 4 (no ruler for the 4-degree gap)
assert 133 - 126 != 4

print("all checks pass: n = 9 (choice C), variant n = 18")
