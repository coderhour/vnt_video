"""Check: AB = AC, D on AB, CD = CB, angle ACD = 30 (amc8 mock c2-395). Every number the narration says, plus the drawn figures."""
import math
from fractions import Fraction as F


def fig(apex, w=400.0):
    """B left, C right, A on top (y up), D on AB with CD = CB."""
    b = math.radians((180 - apex) / 2)
    B, C, A = (0.0, 0.0), (w, 0.0), (w / 2, w / 2 * math.tan(b))
    bd = 2 * w * math.cos(b)
    D = (bd * math.cos(b), bd * math.sin(b))
    assert abs(math.dist(C, D) - w) < 1e-9 and 0 < bd < math.dist(A, B)
    return dict(A=A, B=B, C=C, D=D)


def ang(p, q, r):
    a, b = [(k[0] - q[0], k[1] - q[1]) for k in (p, r)]
    return math.degrees(math.acos((a[0] * b[0] + a[1] * b[1]) / math.hypot(*a) / math.hypot(*b)))


def acd(a):
    P = fig(a)
    return ang(P["A"], P["C"], P["D"])


CHOICES = [30, 35, 40, 50, 70]
assert [a for a in range(1, 60) if abs(acd(a) - 30) < 1e-6] == [40] and CHOICES[2] == 40  # correct_index 2
P = fig(40)
near = lambda x, y: abs(x - y) < 1e-6
assert near(ang(P["C"], P["B"], P["A"]), 70) and near(ang(P["A"], P["C"], P["B"]), 70) and near(ang(P["C"], P["D"], P["B"]), 70)
assert near(ang(P["D"], P["C"], P["B"]), 40)                       # little angle at C = top angle
# Solution 1: 30 + a = 90 - a/2 -> 3a/2 = 60 -> a/2 = 20
assert 90 - 30 == 60 and F(60) / 3 == 20 and 2 * 20 == 40 and 30 + 40 == 90 - 40 // 2 == 70 and 70 - 40 == 30
# Solution 2: outside angle CDB = a + 30; 3a + 60 = 180
assert 180 - 60 == 120 and 120 // 3 == 40 and 30 + 30 == 60
# Traps: B = half the base angle 70; D = 3a + 30 = 180; test: base minus top
assert 70 // 2 == 35 and (180 - 30) // 3 == 50 and (180 - 50) // 2 == 65 and 65 - 50 == 15 and near(acd(50), 15)
assert [c for c in CHOICES if F(180 - c, 2) - c == 30] == [40]      # the quick test: base minus top = 30
# Variant: 18 degrees
assert [a for a in range(1, 60) if abs(acd(a) - 18) < 1e-6] == [48]
assert 18 + 18 == 36 and 180 - 36 == 144 and 144 // 3 == 48 and (180 - 48) // 2 == 66 and 66 - 48 == 18
# Figures before the pause are off-scale: apex drawn 46 (question) / 42 (variant)
Q = fig(46)
drawn = [ang(Q["B"], Q["A"], Q["C"]), ang(Q["D"], Q["C"], Q["B"])]
assert all(min(CHOICES, key=lambda c: abs(c - d)) == 50 for d in drawn) and near(acd(46), 21)
assert abs(42 - 48) >= 6 and near(acd(42), 27)
for a in (40, 42, 46, 48):
    print(a, {k: tuple(round(c, 1) for c in v) for k, v in fig(a).items()})
print("ok: 40 (C); variant 48")
