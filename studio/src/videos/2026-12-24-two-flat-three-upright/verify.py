"""amc8 geometry c1-270: 5 identical rectangles (2 flat on top, 3 upright below), area 480 -> perimeter."""
from fractions import Fraction as F
from math import isqrt
CH=[80,84,88,96,104]; I=2
def blocks(flat,up):
    # smallest whole S,L with flat*L == up*S
    return next((S,L) for S in range(1,50) for L in range(S+1,60) if flat*L==up*S)
def solve(flat,up,area):
    """all half-unit sides that tile the figure and give the area"""
    out=[]
    for s2 in range(1,2*area):
        S=F(s2,2); L=S*up/flat
        if (flat*L)*(S+L)==area: out.append((S,L,flat*L,S+L,2*(flat*L+S+L)))
    return out
sol=solve(2,3,480); assert sol==[(8,12,24,20,88)] and CH[I]==88
S,L=blocks(2,3); assert (S,L)==(2,3)
W,H=2*L,S+L; assert W==6==3*S and H==5 and W*H==30
assert F(480,W*H)==16==4*4 and 6*4==24 and 5*4==20 and 2*(24+20)==88
# solution 2: factor pairs of one piece
one=F(480,5); assert one==96
pairs=[(a,96//a) for a in range(1,10) if 96%a==0]
assert [p for p in pairs if 2*p[1]==3*p[0]]==[(8,12)] and 2*12==24==3*8
longs,shorts=2+1+1,3+1+1; assert (longs,shorts)==(4,5) and 4*12==48 and 5*8==40 and 48+40==88
# traps
assert 2*(6*4+4*4)==80==CH[0]                       # four blocks tall instead of five
assert 84//2==42 and max(w*(42-w) for w in range(1,42))==21*21==441<480   # whole sides
assert 42*42-4*480<0                                # ... and no real sides either
assert one==96==CH[3]
assert 40*12==480 and 2*(40+12)==104==CH[4] and F(40,2)==20>12
# variant: 4 flat, 5 upright, area 720
assert solve(4,5,720)==[(8,10,40,18,116)]
s,l=blocks(4,5); assert (s,l)==(4,5) and 4*l==20==5*s and s+l==9 and 20*9==180 and F(720,180)==4==2*2
assert (20*2,9*2)==(40,18) and 2*(40+18)==116
# figure: true proportions (only true ones keep the pieces identical); it carries NO length label, so there is no ruler.
px=44; assert (3*2*px,5*px)==(264,220)              # bank SVG: 264 by 220, one block = 44
assert F(264,220)==F(24,20)
print('OK 88 / 116')
