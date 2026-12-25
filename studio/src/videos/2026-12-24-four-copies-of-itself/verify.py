"""Verify amc_practice_amc8_geometry_template:c1-661 and its variant. Run: python3 verify.py"""
from fractions import Fraction as F
CH = [36, 48, 72, 96, 144]; IDX = 2

def shorts(L, n, den=60):
    """every short side w (multiples of 1/den, 0 < w <= L) for which an L/n by w piece has the big shape"""
    out = []
    for k in range(1, L*den + 1):
        w = F(k, den); a, b = sorted((F(L, n), w))      # b = long side of a piece
        if F(L)/w == b/a: out.append(w)
    return out

# main
assert shorts(12, 4) == [6]
w = shorts(12, 4)[0]
assert 12*w == CH[IDX] == 72
assert F(12, 4) == 3 and w*w == 12*3 == 36 and w > 3          # w is the long side of a piece
for k in range(1, 12*60 + 1): assert F(12)/F(k, 60) != 3/F(k, 60)   # "three over w" never matches "twelve over w"
# solution 2: quarter area, sides halved, long side of a piece = 6 = short side of the big one
piece = sorted((F(3), w)); big = sorted((F(12), w))
assert piece[0]*piece[1] == F(1, 4)*big[0]*big[1]
assert piece[0]/big[0] == piece[1]/big[1] == F(1, 2) and piece[1] == big[0] == 6
assert sorted((F(12, 4), w)) == [3, 6] and F(12, 4) != 6       # piece is 3 by w, so its 6 is w
# traps
assert w*w == CH[0] and 12*4 == CH[1] and 12*12 == CH[4]
assert F(12, 12) == 1 and F(12, 3) != 1                        # 144: big is a square, a piece is 3 by 12
assert 12*8 == CH[3] and 12 < 2*8 and 8 > 2*3                  # 96: 12 by 8 against 8 by 3
# variant
assert shorts(15, 9) == [5] and 15*5 == 75 and 8 + 1 == 9
assert F(15, 3) == 5 and F(1, 3)*F(1, 3) == F(1, 9)
assert F(15, 9) < 2 < 5                                        # so the 5 is not the width of a piece
assert F(5)/F(15, 9) == 3 == F(15, 5)
# off-scale question figure: drawn 12 by 7.2, so reading w off the 12 lands nearest 96
off = 12*F(72, 10); assert min(CH, key=lambda c: abs(c - off)) == 96
print('OK: 72 (C), variant 75')
