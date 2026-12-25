"""Lamp on a 6 m pole, Zoe 2 m tall walks away at 4 m/s: the shadow's tip moves at 6 m/s (B). Variant 10 ft/s."""
from fractions import Fraction as F

CH = [4, 6, 8, 12, 24]; IDX = 1


def tip(pole, h, d):
    """Where the ray from (0, pole) through (d, h) meets the ground."""
    return F(d) if d == 0 else F(d) * pole / (pole - h)


def speed(pole, h, v):
    s = {(tip(pole, h, a + v * dt) - tip(pole, h, a)) / dt for a in map(F, range(0, 40, 3)) for dt in (F(1, 10), F(1), F(7, 2))}
    assert len(s) == 1                      # the same from every start and for every length of time
    return s.pop()


P, H, V = 6, 2, 4
assert speed(P, H, V) == 6 == CH[IDX]
# solution 1
assert P - H == 4 and F(H, P - H) == F(1, 2)
assert all(tip(P, H, d) - d == F(d) / 2 for d in range(1, 50))
grow = F(V, 2)
assert grow == 2 and V + grow == 6
# solution 2: one second after leaving the pole
T = tip(P, H, V)
assert F(H, P) == F(1, 3) and T == 6 and T - V == 2 == T / 3 and F(V) / T == F(2, 3)
# traps
assert CH[0] == V and F(P, H) == 3 and CH[3] == V * 3 and CH[2] == V * H and CH[4] == V * P
# variant: 25 ft pole, 5 ft Leo, 8 ft/s
assert speed(25, 5, 8) == 10 and 25 - 5 == 20 and F(5, 20) == F(1, 4) and F(8, 4) == 2 and 8 + 2 == 10


# off-scale drawing before the pause: pole px, Zoe px, her drawn distance px -> tip/distance ratio must not suggest the answer
def drawn(pole, z, v, ans, ch):
    r = F(pole, pole - z) * v
    assert abs(r - ans) >= 1 and min(ch, key=lambda c: abs(c - r)) != ans, float(r)


drawn(500, 280, 4, 6, CH)
drawn(500, 240, 8, 10, [8, 10, 12, 13, 40])
print("OK 6 (B), variant 10")
