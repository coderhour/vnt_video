"""Verify 2026-12-24-ann-beside-ben-or-cal (counting c1-215): brute force over all orders."""
from itertools import permutations
from collections import Counter
from math import factorial as f
CH=[36,72,84,96,120]; CI=2
def nx(o,x): return abs(o.index("A")-o.index(x))==1
def cnt(n):
    O=list(permutations("ABCDEF"[:n])); B={o for o in O if nx(o,"B")}; C={o for o in O if nx(o,"C")}
    return O,B,C
O,B,C=cnt(5); ans=len(B|C)
assert ans==84==CH[CI]
# solution 1
assert len(B)==len(C)==48==24*2 and f(4)==24
assert len(B&C)==12==2*f(3) and {tuple(x for x in o if x in "ABC") for o in B&C}=={("B","A","C"),("C","A","B")}
assert 48+48-12==84
# solution 2
F=[o for o in O if o not in B|C]; p=Counter(o.index("A") for o in F)
assert p=={0:12,4:12,1:4,2:4,3:4} and 2*f(3)==12 and 12*2==24 and 3*4==12 and len(F)==24+12==36 and len(O)-36==84
assert all({o[o.index("A")-1],o[o.index("A")+1]}=={"D","E"} for o in F if 0<o.index("A")<4)
# traps as spoken
assert len(F)==CH[0] and len(O)-len(B)==CH[1] and len(B)+len(C)==CH[3] and len(O)==CH[4]
assert tuple("DBACE") in B&C
# variant
O6,B6,C6=cnt(6); v=len(B6|C6)
assert v==432 and len(B6)==len(C6)==240==120*2 and len(B6&C6)==48==2*24 and 480-48==432
print("answer",ans,"C | variant",v)
