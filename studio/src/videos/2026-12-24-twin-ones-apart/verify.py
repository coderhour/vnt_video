"""amc_practice_amc8_mixed_template:c1-478. Orders of 1,1,2,2,3 with the 1s apart: 18 (B, index 1). Variant 4,4,5,5,5,6: 40."""
from itertools import permutations as P, combinations as C
from collections import Counter
CH=[12,18,24,30,36]
A=set(P((1,1,2,2,3)))
def pos(p,d): return tuple(i+1 for i,x in enumerate(p) if x==d)
apart=lambda p,d:pos(p,d)[1]-pos(p,d)[0]>1
good={p for p in A if apart(p,1)}; assert len(good)==18==CH[1]
assert (1,2,1,3,2) in good and (2,1,1,3,2) in A-good
assert any(not apart(p,2) for p in good)   # the 2s may touch
# solution 1
pl={pos(p,1) for p in good}
assert {a:sorted(b for x,b in pl if x==a) for a,_ in pl}=={1:[3,4,5],2:[4,5],3:[5]} and len(pl)==6
assert all(sum(pos(p,1)==q for p in good)==3 for q in pl) and 6*3==18
# solution 2
assert len(list(C(range(4),2)))==4*3//2==6 and len(A)==5*6==30
glued=set(P(('11',2,2,3))); assert len(glued)==4*3==12==len(A-good) and 30-12==18
# traps
assert CH[0]==len(A-good); assert CH[2]==len(set(P(('11','2a','2b',3)))); assert CH[3]==len(A)
two={p for p in P((1,1,'a','b',3)) if apart(p,1)}; assert CH[4]==len(two)==2*len(good)
# variant
v={p for p in set(P((4,4,5,5,5,6))) if apart(p,4)}; pv={pos(p,4) for p in v}
assert [sum(a==k for a,_ in pv) for k in (1,2,3,4)]==[4,3,2,1] and sorted(b for a,b in pv if a==1)==[3,4,5,6] and len(pv)==10
assert all(sum(pos(p,4)==q for p in v)==4 for q in pv) and 10*4==40==len(v)
print('ok')
