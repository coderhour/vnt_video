"""Coprime pairs a<b with ab=420: 8 (D). Variant 600: 4."""
from math import gcd
from itertools import combinations
CH=[3,4,6,8,12]; IDX=3
def pairs(N): return [(a,N//a) for a in range(1,N) if N%a==0 and a<N//a]
P=pairs(420); G=[p for p in P if gcd(*p)==1]; X=[p for p in P if gcd(*p)>1]
assert len(G)==8==CH[IDX]
spoken=[(1,420),(2,210),(3,140),(4,105),(5,84),(6,70),(7,60),(10,42),(12,35),(14,30),(15,28),(20,21)]
assert P==spoken and len(P)==12 and min(d for d in range(21,421) if 420%d==0)==21
assert 2*2*3*5*7==420 and [a for a,b in X]==[2,6,10,14] and X==[p for p in P if p[0]%2==p[1]%2==0] and 12-4==8
assert all(420%q==0 and 420%(q*q) for q in (3,5,7)) and 420%4==0 # only a 2 can be shared
# packets
K=[4,3,5,7]
def prod(s):
    r=1
    for x in s: r*=x
    return r
S=[c for r in range(5) for c in combinations(K,r)]; assert len(S)==2**4==16
W=[(prod(c),420//prod(c)) for c in S]; assert (20,21) in W and (21,20) in W and {tuple(sorted(w)) for w in W}==set(G)
# traps
assert len(P)==CH[4] and len(X)==CH[1]
T=[c for c in S if len(c)==2]; assert len(T)==CH[2]
H={tuple(sorted((prod(c),420//prod(c)))) for c in T}; assert len(H)==CH[0] and H=={(20,21),(12,35),(15,28)}
assert all(sum(prod(c) in h for c in T)==2 for h in H)
rest=set(G)-H; assert len(rest)==5 and {(3,140),(4,105)}<=rest
# variant
Q=[p for p in pairs(600) if gcd(*p)==1]
assert 8*3*25==600 and Q==[(1,600),(3,200),(8,75),(24,25)] and len(Q)==2**3//2==4
assert (1,420) in G and all(gcd(*p)==2 for p in X) # 1·420 counts; every struck pair shares exactly a 2
print('OK',len(G),len(Q))
