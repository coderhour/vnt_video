"""Verify 2026-12-24-cal-takes-an-end (counting c1-210): brute force over all orders."""
from itertools import permutations
from collections import Counter
from math import factorial as f
CH=[240,400,480,960,1440]; CI=2
def glued(n): return [o for o in permutations("ABC"+"WXYZ"[:n-3]) if abs(o.index("A")-o.index("B"))==1]
def ends(L): return [o for o in L if "C" in (o[0],o[-1])]
G=glued(7); E=ends(G)
assert len(E)==480==CH[CI]
# solution 1
c=Counter((o[0]=="C",o.index("A")<o.index("B")) for o in E)
assert len(c)==4 and set(c.values())=={120} and f(5)==120 and 2*120*2==480
# solution 2: Cal's place in the line of six things
def place(o):
    t=[x for x in o if x!="B"]; return t.index("C")+1
p=Counter(map(place,G))
assert len(G)==1440==720*2 and f(6)==720 and p=={i:240 for i in range(1,7)} and 1440//6==240
assert all((place(o) in (1,6))==(o in set_E) for set_E in [set(E)] for o in G)
# traps as spoken
assert sum(o[0]=="C" for o in E)==240==CH[0]
assert len(G)-len(E)==960==CH[3] and len(G)==CH[4]
assert 400%120 and 3*120==360<400<480==4*120 and CH[1]==400
# variant
v=len(ends(glued(6)))
assert v==96==2*24*2 and f(4)==24
print("answer",len(E),"C | variant",v)
