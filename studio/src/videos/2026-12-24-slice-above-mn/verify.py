"""Trapezoid AB=26, DC=10, area 108, midpoints M, N: area above MN. Exact, any slant."""
from fractions import Fraction as F
CH=[36,42,48,54,66]; CI=1
def area(*p): return abs(sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p))))/F(2)
mid=lambda p,q:((p[0]+q[0])/F(2),(p[1]+q[1])/F(2))
def solve(bot,top,S,shift):
    h=F(2*S,bot+top); A,B,C,D=(0,0),(bot,0),(shift+top,h),(shift,h)
    assert area(A,B,C,D)==S
    M,N=mid(A,D),mid(B,C); assert M[1]==N[1]==h/2
    return h,N[0]-M[0],area(M,N,C,D),area(A,B,N,M)
for sh in range(-20,40):                                   # answer does not depend on the slant
    assert solve(26,10,108,sh)==(6,18,42,66)
    assert solve(20,8,112,sh)==(8,14,44,68)
assert CH[CI]==42==F(10+18,2)*3 and F(10+26,2)==18 and 18*6==108
t,b=F(10+18,2),F(18+26,2); assert (t,b)==(14,22) and (t/2,b/2)==(7,11) and 7+11==18 and F(108,18)==6 and 7*6==42 and 11*6==66
traps={54:F(108,2),66:solve(26,10,108,3)[3],36:10+26,48:108-10*6}
assert all(k==v for k,v in traps.items()) and set(traps)|{42}==set(CH)
assert F(16*6,2)==48                                       # the two slanted ends together
assert F(8+20,2)==14 and F(112,14)==8 and F(14+20,2)==17 and 17*4==68
# off-scale figure (px): A(170,740) B(950,740) C(780,480) D(360,480)
A,B,C,D=(170,740),(950,740),(780,480),(360,480); M,N=mid(A,D),mid(B,C)
assert M==(265,610) and N==(865,610)
near=lambda x:min(CH,key=lambda c:abs(c-x)); up=area(M,N,C,D)
share=up/area(A,B,C,D)*108; ruler=up*F(26,780)**2; r10=up*F(10,420)**2
print('share reads',float(share),'26-ruler reads',float(ruler),'10-ruler reads',float(r10))
assert 42 not in (near(share),near(ruler),near(r10))
print('OK: 42, variant 68')
