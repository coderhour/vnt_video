"""Verify amc_practice_amc8_geometry_template:c1-533 (answer 2 root 2 + 2 root 6, choice E) from coordinates."""
import cmath, math
q = math.sqrt
choices = [2*q(2), 2*q(6), 2*q(2) + 2*q(3), 4*q(3), 2*q(2) + 2*q(6)]; correct_index = 4
eq = lambda a, b: abs(a - b) < 1e-9
def build(leg, ab):
    """A, B = -ab/2, ab/2; C below, D the equilateral tip above."""
    A, B = complex(-ab / 2), complex(ab / 2); C = -1j * q(leg**2 - ab**2 / 4)
    D = A + (B - A) * cmath.exp(1j * math.pi / 3)
    assert eq(abs(A - C), leg) and eq(abs(B - C), leg) and eq(abs(D - A), ab) and eq(abs(D - B), ab) and C.imag < 0 < D.imag
    assert eq(C.real, 0) and eq(D.real, 0)                       # CD passes through M = 0, perpendicular to AB
    return abs(C), abs(D), abs(C - D)
AB = 4 * q(2)
assert eq(AB**2, 16 + 16) and 16 * 2 == 32
cm, md, cd = build(4, AB)
A, B, C = complex(-AB / 2), complex(AB / 2), complex(0, -cm)
assert eq(math.degrees(abs(cmath.phase((A - C) / (B - C)))), 90) and eq(math.degrees(abs(cmath.phase((A - C) / -C))), 45)
assert eq(cm, 2*q(2)) and eq(cm, AB / 2) and eq((AB / 2)**2, 8) and eq(md**2, 32 - 8) and 4 * 6 == 24 and eq(md, 2*q(6))
assert [i for i, c in enumerate(choices) if eq(c, cd)] == [correct_index]
# solution 2: sizes
assert 2.5**2 == 6.25 < 8 and eq(cm, q(8)) and 4.5**2 == 20.25 < 24 and eq(md, q(24)) and 2.5 + 4.5 == 7 < cd
assert eq(choices[3], q(48)) and 48 < 49 and eq(choices[2], q(8) + q(12)) and q(8) < 3 and q(12) < 4 and max(cm, md) < 5
assert [i for i, c in enumerate(choices) if c > 7] == [4]
# traps
assert eq(choices[0], cm) and eq(choices[1], md) and eq(4 * q(3) / 2, 2*q(3)) and eq(choices[2], cm + 2*q(3))
assert not any(eq(choices[3], z) for z in (cm, md, cd)) and not eq(q(2) + q(6), q(8))
# variant
c2, m2, d2 = build(5, 6)
assert 25 - 9 == 16 and eq(c2, 4) and 36 - 9 == 27 == 9 * 3 and eq(m2, 3*q(3)) and eq(d2, 4 + 3*q(3))
assert not any(eq(d2, c) for c in choices)
# drawn figure (off scale), px; AC = BC = 440 px stands for 4
C, A, B, D = 300+780j, 740+780j, 300+340j, 836.7+243.3j
assert abs(A - C) == abs(B - C) == 440 and abs(abs(D - A) - abs(D - B)) < .1
drawn = abs(D - C) / 110
assert abs(drawn - 6.9) < .01 and min(choices, key=lambda c: abs(c - drawn)) == choices[3]
print('verified: 2r2 + 2r6 (E), variant 4 + 3r3')
