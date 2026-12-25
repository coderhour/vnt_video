"""Verify 2026-12-24-ava-ben-cal-apart (counting c1-197): brute force over 7! orders."""
from itertools import permutations, combinations
from math import factorial as f
CH=[720,1200,1440,2400,2880]; CI=2
K="ABCWXYZ"
O=list(permutations(K))
def touch(o,a,b): return abs(o.index(a)-o.index(b))==1
T={o:[p for p in combinations("ABC",2) if touch(o,*p)] for o in O}
ok={o for o in O if not T[o]}
assert len(ok)==1440==CH[CI] and len(O)==5040
# solution 1: build every row from (line of four, three different gaps); each valid row exactly once
built=[]
for l in permutations("WXYZ"):
    for g in permutations(range(5),3):
        at=dict(zip(g,"ABC")); r=[]
        for i in range(5):
            if i in at: r.append(at[i])
            if i<4: r.append(l[i])
        built.append(tuple(r))
assert len(built)==len(set(built))==24*60==1440 and set(built)==ok and 5*4*3==60 and f(4)==24
# solution 2
glued=[sum(p in T[o] for o in O) for p in combinations("ABC",2)]
assert glued==[1440]*3 and 2*f(6)==1440 and f(6)==720 and sum(glued)==4320 and 5040-4320==720
two=[o for o in O if len(T[o])==2]
assert not any(len(t)==3 for t in T.values())
assert len(two)==720==6*f(5) and all(max(map(o.index,"ABC"))-min(map(o.index,"ABC"))==2 for o in two)
assert 720+720==1440
# traps as spoken
assert 5040-sum(glued)==CH[0]
mid=lambda o: sorted("ABC",key=o.index)[1]
ab=[o for o in two if mid(o) in "AB"]
assert len(ab)==480==4*120 and len({tuple(sorted("ABC",key=o.index)) for o in ab})==4 and 720+len(ab)==CH[1]
assert 6*5*4*3*2*1*7==5040 and 5*4*3*2*1==120
late=[5-max(0,i-1) for i in range(3)]  # crossing off starts one kid too late
assert late==[5,5,4] and late[0]*late[1]*late[2]==100 and 100*24==CH[3] and 2*1440==CH[4]
assert all(o[::-1] in ok and o[::-1]!=o for o in ok)
# variant: four kept apart
v=sum(not any(touch(o,*p) for p in combinations("ABCW",2)) for o in O)
assert v==144==6*24 and all(o[::2]==tuple(x for x in o if x in "ABCW") for o in O if not any(touch(o,*p) for p in combinations("ABCW",2)))
print("answer",len(ok),"C | variant",v)
