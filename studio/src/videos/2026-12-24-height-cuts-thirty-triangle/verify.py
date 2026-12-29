"""Verify amc_practice_amc8_geometry_template:c1-521 (answer 2 root 3, choice B) from coordinates."""
import cmath, math
q = math.sqrt; r3 = q(3); eq = lambda a, b: abs(a - b) < 1e-9
choices = [r3, 2*r3, 3*r3, 4*r3, 6*r3]; correct_index = 1
def ang(v, p, z): return abs(math.degrees(cmath.phase((p - v) / (z - v))))
def build(ab, a=30):
    A, B, C = 0j, complex(ab), complex(ab, ab * math.tan(math.radians(a)))
    E = C / abs(C) * (B * (C / abs(C)).conjugate()).real        # foot of the perpendicular from B
    assert eq(ang(B, A, C), 90) and eq(ang(E, B, C), 90) and 0 < abs(E) < abs(C)
    return A, B, C, E
A, B, C, E = build(12)
bc, ec, be, ae, ac = abs(B - C), abs(E - C), abs(B - E), abs(A - E), abs(A - C)
assert [i for i, c in enumerate(choices) if eq(c, ec)] == [correct_index]
assert eq(ang(C, A, B), 60) and eq(ang(B, E, C), 30) and eq(ang(A, B, E), 30)
assert eq(bc, 4*r3) and eq(bc * r3, 12) and eq(bc, ac / 2) and eq(ec, bc / 2) and eq(be, 6) and eq(be, 12 / 2) and eq(ec * r3, 6) and 2 * 3 == 6
assert 2**2 - 1**2 == 3
# traps
assert eq(choices[3], bc) and eq(choices[4], ae) and eq(choices[0], bc / 2 / 2)
assert eq(choices[2], (be / 2) * r3)                            # BE = 6 taken as the longest side; EC as the middle side
assert bc > max(be, ec)
# variant: AC = 28
A, B, C, E = build(28 * r3 / 2)
assert eq(abs(A - C), 28) and eq(abs(B - C), 14) and eq(abs(E - C), 7)
for s in (1, 5, 12, 33):
    A, B, C, E = build(s); assert eq(abs(E - C) * 4, abs(A - C))
# drawn figure (off scale): angle A drawn 36, AB = 700 px (question scene) stands for 12
A, B, C, E = build(12, 36); d = abs(E - C)
assert min(choices, key=lambda c: abs(c - d)) == choices[2]
a, b, c, e = 130+740j, 830+740j, 830+231.4j, 588.2+407.1j
assert abs(ang(a, b, c) - 36) < .05 and abs(ang(e, b, c) - 90) < .1 and abs(abs(e - c) / 700 * 12 - d) < .01
print('verified: 2r3 (B), variant 7')
