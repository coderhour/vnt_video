"""Verify 2026-12-24-amy-front-ben-back (counting c1-206): brute force over 6! orders."""
from itertools import permutations
from collections import Counter
from math import factorial as f
CH=[144,192,216,240,360]; CI=1
O=list(permutations("ABWXYZ")); pos=lambda o:(o.index("A")+1,o.index("B")+1)
Q=Counter(map(pos,O)); assert set(Q.values())=={24} and f(4)==24 and len(O)==720
def pairs(A,B): return [(a,b) for a in A for b in B if a!=b]
alln=pairs((1,2,3),(4,5,6)); bad=[p for p in alln if abs(p[0]-p[1])==1]; good=[p for p in alln if p not in bad]
ans=sum(Q[p] for p in good)
assert len(alln)==9 and bad==[(3,4)] and len(good)==8 and ans==192==CH[CI]
# solution 2
assert {a:[b for x,b in good if x==a] for a in (1,2,3)}=={1:[4,5,6],2:[4,5,6],3:[5,6]} and 3+3+2==8
# traps as spoken
assert 3*2*24==CH[0] and 9*24==CH[2]
t=[p for p in Q if abs(p[0]-p[1])==1]; assert len(t)==5*2==10 and sum(Q[p] for p in t)==CH[3]
b=[p for p in Q if p[0]<p[1]]; assert sum(Q[p] for p in b)==CH[4]==720//2 and (1,2) in b
sw=lambda o: tuple({'A':'B','B':'A'}.get(x,x) for x in o)
bef={o for o in O if o.index('A')<o.index('B')}; assert {sw(o) for o in bef}==set(O)-bef and len(bef)==360
# variant
va=pairs((1,2,3,4),(5,6)); vb=[p for p in va if abs(p[0]-p[1])==1]; v=sum(Q[p] for p in va if p not in vb)
assert len(va)==8 and vb==[(4,5)] and v==168==7*24
print("answer",ans,"B | variant",v)
