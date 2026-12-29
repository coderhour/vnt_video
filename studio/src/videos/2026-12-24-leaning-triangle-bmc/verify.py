"""Trapezoid AB=12 top, DC=20 bottom, height 10, M mid AD: area BMC. Exact, any slant."""
from fractions import Fraction as F
import random
CH=[40,60,80,100,160]; CI=2
def area(*p): return abs(sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p))))/F(2)
def trap(top,bot,h,sh):
    D,C,A,B=(F(0),F(0)),(F(bot),F(0)),(F(sh),F(h)),(F(sh+top),F(h))
    return A,B,C,D,((A[0]+D[0])/2,(A[1]+D[1])/2)
for sh in range(-15,30):
    A,B,C,D,M=trap(12,20,10,sh)
    assert area(A,B,C,D)==160==F(12+20,2)*10
    assert M[1]==5 and area(A,B,M)==30==F(12*5,2) and area(D,C,M)==50==F(20*5,2)
    assert area(B,M,C)==CH[CI]==80==130-50 and 160-30==130
    E=(2*M[0]-B[0],2*M[1]-B[1])                            # B after the half turn about M; A lands on D
    assert (2*M[0]-A[0],2*M[1]-A[1])==D and E[1]==0 and E[0]<=D[0] and D[0]-E[0]==12
    assert area(E,M,B)==0 and ((E[0]+B[0])/2,(E[1]+B[1])/2)==M   # E-M-B straight, M in the middle
    assert area(E,B,C)==160 and area(E,M,C)==80==area(B,M,C)
    assert area(B,D,C)==100==F(20*10,2) and area(A,B,C)==60==F(12*10,2) and F(160,4)==40
random.seed(2)
for _ in range(300):                                       # always half, so off-scale is impossible
    a,b,h,s=[random.randint(1,40) for _ in range(4)]; A,B,C,D,M=trap(a,b,h,s)
    assert 2*area(B,M,C)==area(A,B,C,D)
assert {160,100,60,40,80}==set(CH)
fit=[h for h in range(1,200) if area(*(lambda t:(t[1],t[4],t[2]))(trap(7,11,h,2)))==63]
assert fit==[14] and 2*63==126==9*14 and F(7+11,2)==9
# figure px
A,B,C,D=(320,260),(788,260),(980,650),(200,650); assert (B[0]-A[0],C[0]-D[0],D[1]-A[1])==(12*39,20*39,10*39)
assert ((A[0]+D[0])/2,(A[1]+D[1])/2)==(260,455)
r=0.75*((B[0]-M[0])**2+(B[1]-M[1])**2)**.5; assert 70+0.75*M[1]+r<845       # sol2: the half turn stays above the caption
assert 12+20==32 and 32//2==16
print('OK: 80, variant 14')
