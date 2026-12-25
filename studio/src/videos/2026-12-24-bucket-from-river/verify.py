"""A -> straight river bank -> B: shortest walk 10 (C). Variant 20."""
import math
from fractions import Fraction as F

CH = [6, 8, 10, 11, 14]; IDX = 2


def best(a, b, gap, n=200000):
    """Brute force over the touch spot x on the bank (x measured from A's closest point)."""
    return min((math.hypot(a, gap * i / n) + math.hypot(b, gap - gap * i / n), gap * i / n) for i in range(n + 1))


a, b, gap = 3, 5, 6
d, x = best(a, b, gap)
assert abs(d - 10) < 1e-6 and CH[IDX] == 10
down = a + b
assert down == 8 and gap**2 == 36 and down**2 == 64 and 36 + 64 == 100 == 10 * 10
# mirror: any spot on the bank is as far from B as from B'
assert all(math.isclose(math.dist((t / 10, 0), (gap, b)), math.dist((t / 10, 0), (gap, -b))) for t in range(-50, 120))
# solution 2: 4 down for 3 across, 5 along
assert down * 3 == gap * 4 and 3**2 + 4**2 == 5**2
legs = F(5, 4) * a, F(5, 4) * b
assert legs == (F(15, 4), F(25, 4)) and sum(legs) == F(40, 4) == 10
assert abs(x - F(3, 4) * a) < 0.01 and x < gap - x                 # spot 2 1/4 from A's side: closer to A
assert math.isclose(math.hypot(a, 2.25), legs[0]) and math.isclose(math.hypot(b, 3.75), legs[1])
# traps
assert CH[0] == gap and CH[1] == a + b and CH[4] == a + gap + b
t = a + math.hypot(gap, b)
assert gap**2 + b**2 == 61 and 10.5 < t < 11 and round(t) == CH[3]
assert all(c < 10 for c in CH[:2]) and t > 10 and CH[4] > 10      # A, B too short to be walked; D, E real but longer
# variant
v, _ = best(5, 7, 16)
assert abs(v - 20) < 1e-6 and 5 + 7 == 12 and 12**2 == 144 and 16**2 == 256 and 144 + 256 == 400 == 20 * 20


# off-scale drawings: heights ha, hb and gap g in px; no single label may work as a ruler for the shortest path
def off(ha, hb, g, a, b, gap, ans, ch):
    s = math.hypot(ha + hb, g)
    for px, u in ((ha, a), (hb, b), (g, gap)):
        e = s / px * u
        assert abs(e - ans) >= 1 and min(ch, key=lambda c: abs(c - e)) != ans, e


off(140, 230, 1000, 3, 5, 6, 10, CH)
off(250, 330, 560, 5, 7, 16, 20, [16, 18, 20, 22, 28])
print("OK 10 (C), variant 20")
