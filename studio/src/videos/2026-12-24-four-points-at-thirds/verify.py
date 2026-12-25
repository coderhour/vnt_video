"""Verify 2026-12-24-four-points-at-thirds (amc_practice_amc8_geometry_template:c1-348). Answer 25 (index 2), variant 40."""
from fractions import Fraction as F
import random
CH=[15,20,25,30,35]; IDX=2
def area(P):
    return abs(sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P))))/F(2)
def pts(A,B,D,f):
    C=(B[0]+D[0]-A[0],B[1]+D[1]-A[1]); L=lambda p,q:(p[0]+f*(q[0]-p[0]),p[1]+f*(q[1]-p[1]))
    return [A,B,C,D],[L(A,B),L(B,C),L(C,D),L(D,A)]
def share(f,A=(F(0),F(0)),B=(F(1),F(0)),D=(F(0),F(1))):
    P,Q=pts(A,B,D,f); return area(Q)/area(P)
random.seed(1)
def check(n,total):
    """n by n grid of pieces, in piece units; returns shaded area, checking every count the narration states."""
    f=F(1,n)
    for _ in range(200):   # same share in every slanted parallelogram
        A,B,D=[tuple(F(random.randint(-9,9)) for _ in 'xy') for _ in 'abc']
        if area([A,B,D])==0: continue
        assert share(f,A,B,D)==share(f)
    P,(E,Fp,G,H)=pts((0,0),(n,0),(0,n),f)
    A,B,C,D=P
    corners=[area(t) for t in ([A,E,H],[B,Fp,E],[C,G,Fp],[D,H,G])]
    assert len(set(corners))==1 and corners[0]==F(n-1,2)            # half of a 1 by (n-1) box
    assert E==(1,0) and H==(0,n-1)                                  # one part, and the other n-1 parts
    boxes=[{(0,y) for y in range(n-1)},{(x,0) for x in range(1,n)},{(n-1,y) for y in range(1,n)},{(x,n-1) for x in range(n-1)}]
    assert sum(map(len,boxes))==len(set().union(*boxes))==4*(n-1)   # boxes don't overlap
    left={(x,y) for x in range(n) for y in range(n)}-set().union(*boxes)
    shaded=n*n-sum(corners); assert F(shaded)/(n*n)==share(f) and shaded==4*corners[0]+len(left)
    return F(total,n*n),corners[0],left,shaded,shaded*F(total,n*n)
piece,cor,left,sh,ans=check(3,45)
assert (piece,cor,left,sh,ans)==(5,1,{(1,1)},5,25) and CH[IDX]==ans==45*F(5,9)
c=cor*piece
assert 4*c==20 and 45-4*c==25
# traps as spoken
assert F(45,3)==CH[0]; assert 4*c==CH[1]; assert 45-3*c==CH[3]; assert 4*piece/2==10 and 45-4*piece/2==CH[4]
# variant: fourths, area 64
piece,cor,left,sh,v=check(4,64)
assert (piece,cor*2,cor*4,sh,v)==(4,3,6,10,40)
# off-scale pre-pause figure: points at 1/5 of each side; variant at 2/5
near=min(CH,key=lambda x:abs(x-45*share(F(1,5)))); assert near==30!=ans
assert abs(64*share(F(2,5))-40)>5
print('OK 25 (index 2), variant 40; drawn figure reads',float(45*share(F(1,5))))
