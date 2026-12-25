"""Triangle ABC area 72, medians AN and CM meet at G: area MBNG. Exact fractions on many triangles."""
from fractions import Fraction as F
import random
CH=[12,18,24,30,36]; CI=2
def area(*p): return abs(sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p))))/F(2)
def mid(p,q): return ((p[0]+q[0])/F(2),(p[1]+q[1])/F(2))
def cross(p,q,r,s):
    d1=(q[0]-p[0],q[1]-p[1]); d2=(s[0]-r[0],s[1]-r[1]); D=d1[0]*d2[1]-d1[1]*d2[0]
    t=F((r[0]-p[0])*d2[1]-(r[1]-p[1])*d2[0])/D; return (p[0]+t*d1[0],p[1]+t*d1[1]),t
random.seed(1); n=0
while n<300:
    A,B,C=[(F(random.randint(0,50)),F(random.randint(0,50))) for _ in range(3)]
    S=area(A,B,C)
    if S==0: continue
    n+=1; M,N=mid(A,B),mid(B,C); G,t=cross(A,N,C,M); _,u=cross(C,M,A,N)
    a=lambda W,*p: area(*p)*W/S
    assert a(72,M,B,N,G)==CH[CI]==24
    assert t==u==F(2,3)                                   # G is 2/3 of the way from each corner
    orange=a(72,B,M,G); purple=a(72,B,N,G)
    assert orange==a(72,A,M,G)==purple==a(72,C,N,G)==12
    assert a(72,A,B,N)==36==purple+2*orange and a(72,C,B,M)==36==2*purple+orange
    assert a(72,M,B,N)==18==F(72,4) and a(72,M,B,N)+a(72,M,N,G)==24     # trap 18 misses MNG
    assert a(84,A,B,N)==42 and a(84,B,M,G)==14 and a(84,A,G,C)==28==84-4*14
    assert sum(a(84,*p) for p in((B,M,G),(A,M,G),(B,N,G),(C,N,G)))==4*14==56==a(84,A,B,C,G)   # the four pieces fill everything outside AGC
    assert a(72,M,B,N,G)/72==F(1,3)                       # affine-invariant: off-scale is impossible
traps={12:F(72,6),36:F(72,2),18:F(72,4)}
assert all(k==v for k,v in traps.items())
assert F(30,2)==15 and 3*15==45!=36                       # why 30 fails
assert set(traps)|{30,24}==set(CH)
# figure px in brief.md
A,B,C=(500,130),(200,800),(1100,800); M,N=mid(A,B),mid(B,C); G,_=cross(A,N,C,M)
assert M==(350,465) and N==(650,800) and [round(float(x),1) for x in G]==[600,576.7]
print('OK: 24, variant 28')
