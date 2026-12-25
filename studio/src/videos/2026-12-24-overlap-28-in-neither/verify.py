"""Verify 2026-12-24-overlap-28-in-neither (amc_practice_amc8_mixed_template:c1-722). Answer 28 (index 1), variant 19."""
from fractions import Fraction as F
import random
CH=[14,28,32,60,92]; IDX=1
def area(P): return abs(sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P))))/F(2)
def cross(p,q,r,s):
    d1=(q[0]-p[0],q[1]-p[1]); d2=(s[0]-r[0],s[1]-r[1]); den=d1[0]*d2[1]-d1[1]*d2[0]
    t=((r[0]-p[0])*d2[1]-(r[1]-p[1])*d2[0])/F(den); return (p[0]+t*d1[0],p[1]+t*d1[1])
def fig(w,h,p,q):
    A,B,C,D=(F(0),F(0)),(F(w),F(0)),(F(w),F(h)),(F(0),F(h)); P,Q=(F(p),F(h)),(F(q),F(0))
    X=cross(A,P,D,Q); Y=cross(B,P,C,Q)
    R=area([A,B,C,D]); t1=area([P,A,B]); t2=area([Q,C,D]); ov=area([P,X,Q,Y]); wl,wr=area([D,A,X]),area([C,B,Y])
    assert t1==t2==R/2 and area([D,A,Q])==area([P,A,Q]) and area([C,B,Q])==area([P,B,Q])
    assert wl==area([P,X,Q]) and wr==area([P,Y,Q]) and wl+wr==ov==R-(t1+t2-ov)
    return R,t1,ov,wl+wr
random.seed(2)
for _ in range(2000):
    w,h=random.randint(2,40),random.randint(2,40); fig(w,h,F(random.randint(1,99)*w,100),F(random.randint(1,99)*w,100))
# independent grid count (no formulas): cells in both vs in neither
n=600; p,q=.25*n,.5*n; both=nei=0
for j in range(n):
    y=j+.5
    a,b=p*y/n, n-(n-p)*y/n              # P A B at height y
    c,d=q*(n-y)/n, n-(n-q)*(n-y)/n      # Q C D at height y
    for i in range(n):
        x=i+.5; u=a<x<b; v=c<x<d; both+=u and v; nei+=not(u or v)
assert abs(both-nei)<n
# bank figure's P (1/4 along) and Q (1/2 along): overlap 28 means the rectangle is 120
R,t,ov,wh=fig(12,10,3,6); assert (R,t,ov,wh)==(120,60,28,28) and CH[IDX]==wh
# traps as spoken, for that 120 rectangle
assert F(28,2)==CH[0] and t==CH[3] and t-ov==32==CH[2] and t+32==92==CH[4]==R-wh and 120-92==28
# variant: 90, covered 71 -> 19, and such a picture exists
lo,hi=F(1,100),F(1,2)
f=lambda x: fig(9,10,9*x,F(9,2))[2]
assert f(lo)<19<f(hi)                   # overlap changes smoothly with P, so 19 happens
for _ in range(40):
    m=(lo+hi)/2; lo,hi=(m,hi) if f(m)<19 else (lo,m)
assert 90-71==19 and abs(90-(45+45-f(lo))-19)<F(1,10**6)
print('OK 28 (index 1), variant 19; variant P at x share',float(lo),'with Q in the middle')
