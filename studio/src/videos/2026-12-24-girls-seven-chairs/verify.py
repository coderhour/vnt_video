"""Verify 2026-12-24-girls-seven-chairs (mock c2-309): brute force over 7! seatings."""
from itertools import permutations, combinations
from collections import Counter
from math import factorial as f
CH=[144,240,1440,2880,5040]; CI=2
def good(b,g):
    P="BCDE"[:b] if b<5 else "BCDEF"; Q="xyz"[:g]
    return [o for o in permutations(P+Q) if not any(o[i] in Q and o[i+1] in Q for i in range(b+g-1))]
S=good(4,3); ok=set(S)
assert len(S)==1440==CH[CI]
# solution 1: gap construction gives each seating exactly once
built=[]
for l in permutations("BCDE"):
    for g in permutations(range(5),3):
        at=dict(zip(g,"xyz")); built.append(tuple(c for i in range(5) for c in (at.get(i),l[i] if i<4 else None) if c))
assert len(built)==len(set(built))==24*60 and set(built)==ok and 5*4*3==60 and f(4)==24
# solution 2: the spoken list of chair sets
sets=Counter(tuple(i+1 for i,c in enumerate(o) if c in "xyz") for o in S)
spoken=[(1,3,5),(1,3,6),(1,3,7),(1,4,6),(1,4,7),(1,5,7),(2,4,6),(2,4,7),(2,5,7),(3,5,7)]
assert sorted(sets)==spoken and set(sets.values())=={6*24} and 10*6*24==1440
assert Counter(s[0] for s in sets)=={1:6,2:3,3:1}
# traps as spoken
assert set(sets.values())=={CH[0]} and len(sets)*24==CH[1] and 2*len(S)==CH[3] and f(7)==CH[4]
assert all(o[::-1] in ok and o[::-1]!=o for o in ok)
# variant
v=len(good(5,2))
assert v==3600==120*30 and f(5)==120 and 6*5==30
print("answer",len(S),"C | variant",v)
