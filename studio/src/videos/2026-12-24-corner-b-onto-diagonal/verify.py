"""Verify 2026-12-24-corner-b-onto-diagonal (amc_practice_amc8_geometry_template:c1-961). Answer 3 (index 0), variant 10/3."""
from fractions import Fraction as F
from math import isqrt
CH=[3,4,5,6,8]; IDX=0
def reflect(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1]; t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/F(dx*dx+dy*dy)
    return (2*(a[0]+t*dx)-p[0],2*(a[1]+t*dy)-p[1])
d2=lambda p,q:(p[0]-q[0])**2+(p[1]-q[1])**2
def side(w,h,y):   # >0 / <0: which side of diagonal AC the folded corner is on
    q=reflect((F(w),F(0)),(F(0),F(0)),(F(w),y)); return q[1]*w-q[0]*h,q
def solve(w,h):    # search: the only E on BC whose fold puts B on AC (side() rises with y)
    s=[side(w,h,F(k*h,200))[0] for k in range(201)]; assert all(a<b for a,b in zip(s,s[1:]))
    lo,hi=F(0),F(h)
    for _ in range(40):
        m=(lo+hi)/2
        if side(w,h,m)[0]>0: hi=m
        else: lo=m
    x=((lo+hi)/2).limit_denominator(1000); z,q=side(w,h,x); assert z==0; return x,q
x,Bp=solve(6,8); A,B,C,E=(0,0),(6,0),(6,8),(6,x)
assert x==3==CH[IDX]
ac=isqrt(36+64); assert ac==10 and d2(A,C)==100 and d2(A,Bp)==36 and d2(Bp,E)==x*x and d2(Bp,C)==16==(10-6)**2
assert d2(Bp,E)+d2(Bp,C)==d2(E,C)==(8-x)**2                       # right angle at B'
assert all((8-F(y))**2==64-16*y+y*y for y in range(9)) and 64-16==48==16*x
assert F(6*8,2)==24==3*x+5*x and F(6,2)==3 and F(10,2)==5
# traps
ec=8-x
assert 10-6==CH[1] and 8-4==4 and ec>4 and ec>x; assert F(10,2)==CH[2]==ec; assert CH[3]==6; assert CH[4]==8 and side(6,8,F(8))[0]!=0
assert side(6,8,F(8))[1]==(F(-168,100),F(576,100))               # fold along AC: B lands off the diagonal
# variant 5 by 12
v,q=solve(5,12); assert v==F(10,3)==F(30,9) and 25+144==169==13**2 and F(5*12,2)==30==F(5+13,2)*v and F(18,2)==9
assert v**2+(13-5)**2==(12-v)**2
# off-scale: an exact fold drawing reads nearest 3 for one ruler whatever its shape, so the pre-pause sheet is FLAT, drawn 6:8 with E at 11/20 of BC
from math import sqrt
for r in [k/50 for k in range(10,250)]:
    be=1/(1+sqrt(1+r*r)); assert min(8*be,6*r*be)<3.5              # one of the two rulers always lands on 3
rd=8*F(11,20); assert min(CH,key=lambda c:abs(c-rd))==4!=x and abs(12*F(11,20)-v)>3
print('OK 3 (index 0), variant 10/3; drawn E reads',float(rd))
