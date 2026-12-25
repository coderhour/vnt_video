"""Verify 2026-12-24-tilted-triangle-in-twelve (amc_practice_amc8_geometry_template:c1-535). Answer 12 root 3 (index 1), variant 7 root 3."""
from fractions import Fraction as F
from math import isclose,dist,sqrt
CH=[4,12,16,24,36]; IDX=1        # each times root 3
# coordinates (x, y*root3): areas come out as rational multiples of root 3
def area(p,q,r): return abs((q[0]-p[0])*(r[1]-p[1])-(r[0]-p[0])*(q[1]-p[1]))/F(2)
d2=lambda p,q:(p[0]-q[0])**2+3*(p[1]-q[1])**2
L=lambda p,q,f:(p[0]+f*(q[0]-p[0]),p[1]+f*(q[1]-p[1]))
def fig(s,a):
    A,B,C=(F(s,2),F(s,2)),(F(0),F(0)),(F(s),F(0)); f=F(a)/s
    return A,B,C,L(A,B,f),L(B,C,f),L(C,A,f)
A,B,C,D,E,Fp=fig(12,4)
assert d2(A,B)==d2(B,C)==d2(C,A)==144 and d2(A,D)==d2(B,E)==d2(C,Fp)==16 and d2(A,Fp)==64
ans=area(D,E,Fp); assert ans==12==CH[IDX]
big=area(A,B,C); assert big==36
# tiles
tile=area(A,D,M:=L(A,Fp,F(1,2))); assert d2(A,D)==d2(A,M)==d2(D,M)==16 and area(D,M,Fp)==tile and big/tile==9==1+3+5
corners=[area(A,D,Fp),area(B,E,D),area(C,Fp,E)]; assert corners==[2*tile]*3 and sum(corners)==24 and ans/big==F(1,3)==F(3,9)
assert 12**2-6**2==144-36==108==36*3 and F(1,2)*12*6==36
# right angle at D, equilateral DEF
assert d2(A,D)+d2(D,Fp)==d2(A,Fp) and d2(D,Fp)==8**2-4**2==48==d2(D,E)==d2(E,Fp) and F(48,144)==F(1,3)
# F D is the median of the side-8 triangle on A F
N=L(A,B,F(8,12)); assert d2(A,N)==d2(N,Fp)==d2(A,Fp)==64 and d2(A,D)==d2(D,N)
# traps
assert big==CH[4] and sum(corners)==CH[3] and F(8*8,4)==CH[2] and d2(D,Fp)==3*CH[0]**2==48
# variant: side 8, short parts 2
A,B,C,D,E,Fp=fig(8,2); t=F(2*2,4)
assert area(D,E,Fp)==7 and area(A,B,C)==16*t and 1+3+5+7==16 and t==1 and 2**2-1**2==3
cuts=[L(A,Fp,F(k,3)) for k in range(4)]
assert all(area(D,cuts[k],cuts[k+1])==t for k in range(3)) and d2(D,cuts[1])==d2(A,D)==d2(A,cuts[1])==4 and 3*3*t+7==16
# off-scale pre-pause figure: points drawn at 1/5 (main) and 2/5 (variant) of each side
def share(f): return 1-3*f*(1-f)
r12=36*share(F(1,5)); r4=F(20*20,4)*share(F(1,5))           # ruler = side 12, ruler = the label 4
assert all(min(CH,key=lambda c:abs(c-r))!=12 for r in (r12,r4)); assert abs(16*share(F(2,5))-7)>2
print('OK 12 root 3 (index 1), variant 7 root 3; drawn figure reads',float(r12),float(r4))
