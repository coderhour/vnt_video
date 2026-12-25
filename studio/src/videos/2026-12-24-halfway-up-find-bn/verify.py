"""Equilateral ABC side 8, M mid BC, N mid AM: BN. Squared lengths, exact in Q (x^2 and y^2 kept apart: y = r*sqrt(3))."""
from fractions import Fraction as F
from math import sqrt,dist
CH2={12:'2r3',20:'2r5',24:'2r6',27:'3r3',28:'2r7'}         # choices squared
ch=[4*3,4*5,4*6,9*3,4*7]; assert ch==list(CH2) ; CI=4
A,B,C=(0,sqrt(48)),(-4,0),(4,0); M=(0,0); N=(0,A[1]/2)
assert all(abs(dist(p,q)-8)<1e-12 for p,q in((A,B),(B,C),(A,C)))
AM2=8**2-4**2; assert (AM2,8**2,4**2)==(48,64,16) and 48==16*3
NM2=F(AM2,4); assert NM2==12==2*2*3
BN2=4**2+NM2; assert BN2==ch[CI]==28==4*7 and abs(dist(B,N)**2-28)<1e-9
K=((A[0]+B[0])/2,(A[1]+B[1])/2); P=(K[0],0)                # solution 2
assert abs(K[1]-N[1])<1e-12 and abs(dist(K,B)-4)<1e-12 and dist(B,P)==2
KP2=4**2-2**2; assert KP2==12 and 16+KP2==28
assert ch[0]==NM2                                          # 2r3 = NM
assert 4**2+(F(4)/2)**2==20==ch[1] and AM2>4**2            # 2r5: AM taken as 4, NM = 2
assert ch[2]==24<28 and ch[3]==27<28                       # 2r6, 3r3 too short
# variant 10,10,12
v=10**2-6**2; assert v==64==8**2 and 6**2+(8//2)**2==36+16==52==4*13
# off-scale figure before the pause: only AC is labelled "8"; read BN with that ruler
a,b,c=(560,180),(280,740),(840,740); m=(560,740); n=(560,460)
r=dist(b,n)/dist(a,c)*8; near=min(ch,key=lambda s:abs(sqrt(s)-r)); print('ruler on AC reads',round(r,2))
assert near==27!=28
# true-shape figure after the pause
a,b,m=(560,186),(240,740),(560,740); assert abs(dist(a,b)-640)<1 and dist(b,m)*2==640
assert dist((0,8),(6,0))==10 and dist((-6,0),(0,4))**2-52<1e-9 and 52-dist((-6,0),(0,4))**2<1e-9   # variant by coordinates
print('OK: 2 root 7, variant 2 root 13')
