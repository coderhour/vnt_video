"""amc_practice_amc8_mixed_template:c1-490. 1-5 once, even, 2 and 4 not adjacent: 36 (C, index 2). Variant 1,2,3,4,5,7: 192."""
from itertools import permutations as P
from collections import Counter
CH=[12,24,36,48,72]
touch=lambda p:abs(p.index(2)-p.index(4))==1
even=lambda p:p[-1]%2==0
A=list(P(range(1,6))); E=[p for p in A if even(p)]; good=[p for p in E if not touch(p)]
assert len(good)==36==CH[2]
assert (1,4,3,5,2) in good and even((1,3,5,4,2)) and touch((1,3,5,4,2))
# solution 1
assert {p[-1] for p in good}=={2,4}
for last,other in ((2,4),(4,2)):
    c=Counter(p.index(other)+1 for p in good if p[-1]==last); assert c=={1:6,2:6,3:6}
assert 2*3*6==36
# solution 2
assert len([p for p in E if p[-1]==2])==4*3*2*1==24 and len(E)==48
bad=[p for p in E if touch(p)]; assert {p.index(2)+p.index(4) for p in bad}=={7} and len(bad)==2*6==12 and 48-12==36
# traps
assert CH[0]==len(bad)
assert CH[1]==sum(min(p.index(2),p.index(4))!=0 for p in good)   # the other even digit never first
assert (4,1,3,5,2) in good
assert CH[3]==len(E)
ap=[p for p in A if not touch(p)]; assert len(A)==120 and sum(map(touch,A))==48 and len(ap)==CH[4]
odd=[p for p in ap if not even(p)]; assert len(odd)*2==len(ap) and (2,1,4,3,5) in odd
# variant
g=[p for p in P((1,2,3,4,5,7)) if even(p) and not touch(p)]
assert Counter(p.index(4)+1 for p in g if p[-1]==2)=={i:24 for i in (1,2,3,4)} and 2*4==8 and 8*24==192==len(g)
print('ok')
