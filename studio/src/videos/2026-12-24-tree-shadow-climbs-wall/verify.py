"""amc_practice_amc8_mixed_template:c1-956: 2 m pole, 3 m shadow; tree 12 m from a wall, shadow climbs 2 m up it."""
from fractions import Fraction as F

def tree(pole, shadow, wall, up):
    """height whose top ray, falling pole per shadow, is `up` high at the wall"""
    hits = [h for h in (F(k, 60) for k in range(60 * 60)) if h - F(pole, shadow) * wall == up]
    assert len(hits) == 1
    return hits[0]

choices = [8, 10, 14, 18, 20]
T = tree(2, 3, 12, 2)
assert T == 10 == choices[1]
# solution 1
assert 12 == 4 * 3 and 4 * 2 == 8 == T - 2 and 8 + 2 == 10
# solution 2: no wall
end = T * F(3, 2)
assert end == 15 == 12 + 3 and end - 12 == 3 and 15 == 5 * 3 and 5 * 2 == 10
assert T - F(2, 3) * 12 == 2                       # ray 2 m high where the wall stood
# traps
r = F(2, 3)
assert 12 * r == 8 == choices[0]
assert 12 + 2 == 14 == choices[2] and 3 > 2
assert 12 / r == 18 == choices[3] and 18 > 12
assert 12 / r + 2 == 20 == choices[4]
# variant: 3 m pole, 4 m shadow, 8 m to the wall, 3 m up
v = tree(3, 4, 8, 3)
assert v == 9 and 8 == 2 * 4 and 2 * 3 == 6 and 6 + 3 == 9
assert v * F(4, 3) == 12 == 8 + 4 == 3 * 4 and 3 * 3 == 9
# off-scale figure (px) used before the pause: every labelled length used as a ruler reads nearest 8, never 10
ground, up, tr, pole, psh = 600, 130, 400, 130, F(130 * 600, 270)
assert F(tr - up, ground) == F(pole) / psh         # one slant for all rays
for px, m in ((ground, 12), (up, 2), (pole, 2), (psh, 3)):
    assert min(choices, key=lambda c: abs(c - tr * F(m) / px)) == 8, (px, m)
# the bank's own SVG is to scale (tree 120 px, ground 144 px): it reads the answer, don't trace it
assert F(120, 144) * 12 == T
print('OK: 10 (index 1); variant 9')
