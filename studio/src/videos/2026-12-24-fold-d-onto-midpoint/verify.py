"""Square 16, E midpoint of AB, fold D onto E, crease meets AD at F: AF."""
import json, math, re
_b, _q = "amc_practice_amc8_mock_test_template:c2-495".split(":")
Q = next(q for q in json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/{_b}.json"))["questions"] if q["id"] == _q)
CH = [int(re.search(r"\d+", c)[0]) for c in Q["choices"]]
ANS = CH[Q["correct_index"]]
from fractions import Fraction as F
def crease(s, e):
    """A(0,0) B(s,0) C(s,s) D(0,s), E(e,0). Perpendicular bisector of DE at x=0 and x=s."""
    y = lambda x: F(s, 2) + (x - F(e, 2)) * F(e, s)      # slope of DE is -s/e
    return y(0), y(s)
def refl(P, s, e):   # mirror P in the crease
    (x, y), (nx, ny) = P, (F(e), F(-s))                  # normal = D to E
    d = (nx * (x - F(e, 2)) + ny * (y - F(s, 2))) / (nx*nx + ny*ny)
    return x - 2*d*nx, y - 2*d*ny
AF, BQ = crease(16, 8)
assert refl((0, 16), 16, 8) == (8, 0) and refl((0, AF), 16, 8) == (0, AF)
FD = 16 - AF
assert AF == 6 == ANS and Q["correct_index"] == 1 and CH == [4, 6, 8, 10, 12] and 0 < BQ < 16
assert AF**2 + 8**2 == FD**2 and FD == 10 and 36 + 64 == 100
# spoken algebra: (16-x)^2 = 256 - 32x + x^2
assert all((16-x)**2 == 256 - 32*x + x*x for x in range(20)) and 256 - 64 == 192 and F(192, 32) == 6
# solution 2: sum 16, difference 64/16 = 4
assert F(64, 16) == 4 and [(p, 16-p) for p in range(8, 17) if p - (16-p) == 4] == [(10, 6)]
# traps: 8 = AE; 10 = FD; 12 leaves 4 but FD > 8; 4 = FE - AF
assert CH[2] == 16 // 2 and CH[3] == FD and 16 - 12 == 4 < 8 < FD and FD - AF == CH[0]
# variant: side 25, AE = 5
v, vq = crease(25, 5)
assert v == 12 and 25 - v == 13 and 13**2 - 12**2 == 5**2 == 25 and F(25, 25) == 1 and 0 < vq < 25
# only real position: a scan of F on AD
assert [x for x in range(0, 17) if x*x + 64 == (16-x)**2] == [6] and [x for x in range(0, 26) if x*x + 25 == (25-x)**2] == [12]
# off-scale figures before the pauses (side as ruler): F drawn at 4.6 of 16, and 9.5 of 25
assert min(CH, key=lambda c: abs(c - 4.6)) != ANS and abs(9.5 - v) > 2
C2, C3 = refl((16, 16), 16, 8), refl((25, 25), 25, 5)
print("main: F (0,%s) Q (16,%s) C' %s" % (AF, BQ, tuple(map(float, C2))), "| variant: F (0,%s) Q (25,%s) C' %s" % (v, vq, tuple(map(float, C3))))
print("OK: 6 (index 1), variant 12")
