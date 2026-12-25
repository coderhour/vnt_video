"""Rectangles with area 210, sides > 1, coprime: 7 (C). Variant 180: 3."""
from math import gcd
from itertools import product
CH=[4,6,7,8,16]; IDX=2
def solve(N): return [(a,b) for a in range(2,N+1) for b in range(a,N+1) if a*b==N and gcd(a,b)==1]
G=solve(210); assert len(G)==7==CH[IDX]
P=[(a,210//a) for a in range(1,211) if 210%a==0 and a<=210//a]
assert P==[(1,210),(2,105),(3,70),(5,42),(6,35),(7,30),(10,21),(14,15)] and len(P)==8
assert 210%4 and 210%8 and min(d for d in range(15,211) if 210%d==0)==15
assert all(gcd(*p)==1 for p in P) and [p for p in P if p not in G]==[(1,210)]
assert 2*3*5*7==210
def split(blocks):
    S=[]
    for c in product((0,1),repeat=len(blocks)):
        a=b=1
        for p,k in zip(blocks,c):
            if k: b*=p
            else: a*=p
        S.append((a,b))
    return S
S=split([2,3,5,7]); assert len(S)==16==2**4 and {tuple(sorted(s)) for s in S}==set(P)
# traps
assert len(P)==CH[3] and len(S)==CH[4]
one=[p for p in G if p[0] in (2,3,5,7)]; assert len(one)==CH[0]
assert [p for p in G if p not in one]==[(6,35),(10,21),(14,15)]
assert 6*35==210 and (6,35) in G and len(G)-1==CH[1]
# figure drawn 600 x 400: not the shape of any split
assert all(abs(600/400-b/a)/(b/a)>.25 for a,b in P)
# variant
V=solve(180); assert 2*2*3*3*5==180==4*9*5 and V==[(4,45),(5,36),(9,20)]
T=split([4,9,5]); assert len(T)==8 and {tuple(sorted(t)) for t in T}-{(1,180)}==set(V) and 8//2-1==3
print('OK',len(G),len(V))
