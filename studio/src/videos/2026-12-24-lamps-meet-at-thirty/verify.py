"""Pairs 2<=a<b whose blinks first meet at 30: 12 (C). Variant 12: 6."""
from itertools import combinations, product
from math import lcm
CH=[6,9,12,13,18]; IDX=2
def meet(a,b):
    t=1
    while t%a or t%b: t+=1
    return t
def solve(T): return [(a,b) for a in range(2,T+1) for b in range(a+1,T+1) if T%a==0 and T%b==0 and meet(a,b)==T]
G=solve(30); assert len(G)==12==CH[IDX]
assert G==[(a,b) for a in range(2,60) for b in range(a+1,60) if meet(a,b)==30]   # no divisor shortcut
D=[d for d in range(2,31) if 30%d==0]; assert D==[2,3,5,6,10,15,30] and 2*3*5==30 and meet(2,5)==10
W=[a for a,b in G if b==30]; assert W==[2,3,5,6,10,15]
N={}
for a,b in G:
    if b!=30: N.setdefault(a,[]).append(b)
assert N=={2:[15],3:[10],5:[6],6:[10,15],10:[15]} and sum(map(len,N.values()))==6
# solution 2: each prime in a only, b only, both
S=[]
for c in product((0,1,2),repeat=3):
    a=b=1
    for p,k in zip((2,3,5),c):
        if k in(0,2): a*=p
        if k in(1,2): b*=p
    S.append((a,b))
assert len(S)==27 and all(lcm(*s)==30 for s in S) and len(set(S))==27
assert S.count((30,30))==1; H={tuple(sorted(s)) for s in S if s[0]!=s[1]}; assert 27-1==26==2*len(H) and len(H)==13 and (1,30) in H and H-{(1,30)}==set(G)
from sympy import factorint
assert set(factorint(30).values())=={1} and max(factorint(12).values())==2   # three options per prime needs no repeated prime
# traps
assert len(W)==CH[0]
M=[p for p in G if p[0]*p[1]==30]; assert M==[(2,15),(3,10),(5,6)] and len(W)+len(M)==CH[1]
assert 6*10==60 and meet(6,10)==30 and len(G)+1==CH[3] and meet(30,30)==30
P=list(combinations(D,2)); bad=[p for p in P if meet(*p)<30]; assert len(P)==21 and len(bad)==9 and len(P)-len(bad)==12<CH[4]
# variant
V=solve(12); assert [d for d in range(2,13) if 12%d==0]==[2,3,4,6,12]
assert [a for a,b in V if b==12]==[2,3,4,6] and [p for p in V if 12 not in p]==[(3,4),(4,6)] and len(V)==6
assert [d for d in (2,3,4,6) if d%4==0]==[4]
print('OK',len(G),len(V))
