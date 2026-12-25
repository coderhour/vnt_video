"""Verify 2026-12-24-diagonal-12-by-9 (amc_practice_amc8_geometry_template:c1-866)."""
from fractions import Fraction as F
from math import gcd
CH=[12,18,19,20,21]; CI=1
def cells(w,h):
    """unit squares whose OPEN inside meets the segment (0,0)-(w,h)"""
    return [(i,j) for i in range(w) for j in range(h) if F(h*i,w)<j+1 and j<F(h*(i+1),w)]
def pts(w,h): return [(x,h*x//w) for x in range(1,w) if h*x%w==0]
W,H=12,9
assert len(cells(W,H))==18==CH[CI]
# second check: count the pieces the grid lines cut the diagonal into
cuts=lambda w,h:len({F(i,w) for i in range(1,w)}|{F(j,h) for j in range(1,h)})+1
assert cuts(W,H)==18
assert (W-1,H-1)==(11,8) and 1+11+8==20 and pts(W,H)==[(4,3),(8,6)] and 20-2==18
assert gcd(W,H)==3 and (W//3,H//3)==(4,3)
assert len(cells(4,3))==1+3+2==6 and pts(4,3)==[] and 3*6==18
for w in range(1,26):
    for h in range(1,13): assert len(cells(w,h))==w+h-gcd(w,h)==cuts(w,h)
# traps
assert W+H==21 and 1+11+8==20 and 21-len(pts(W,H))==19 and W==12
col=[sum(i==c for i,_ in cells(W,H)) for c in range(W)]
assert set(col)=={1,2} and sum(col)==18 and W+H-(1+11+8)==1 and 21-3==18
# variant
assert gcd(25,10)==5 and len(cells(5,2))==1+4+1==6 and len(cells(25,10))==30==5*6==35-5
# sol2 shortcut: g blocks of (a+b-1) = w+h-g; brief cells
assert 4+3-1==6 and 3*(4+3-1)==12+9-3==18
assert cells(4,3)==[(0,0),(1,0),(1,1),(2,1),(2,2),(3,2)] and cells(5,2)==[(0,0),(1,0),(2,0),(2,1),(3,1),(4,1)]
print("ALL OK",cells(4,3),cells(5,2),col)
