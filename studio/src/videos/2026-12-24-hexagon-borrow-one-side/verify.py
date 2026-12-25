"""Verify 2026-12-24-hexagon-borrow-one-side (amc_practice_amc8_counting_template:c1-546)."""
from itertools import combinations
choices=[6,8,12,18,20]; ci=2
def run(n):
    T=list(combinations(range(1,n+1),3)); adj=lambda a,b:(a-b)%n in (1,n-1)
    sh={t:sum(adj(a,b) for a,b in combinations(t,2)) for t in T}
    return T,adj,{k:[t for t in T if sh[t]==k] for k in range(4)}
T,adj,by=run(6)
assert len(by[1])==12==choices[ci] and 6*5*4==120 and 120//6==20==len(T)
assert len(by[2])==6 and by[0]==[(1,3,5),(2,4,6)] and by[3]==[] and 20-6-2==12
one=[t for t in by[1] if {1,2}<=set(t)]; assert sorted(set(sum(one,()))-{1,2})==[4,5]
assert adj(3,2) and adj(6,1)
for a in range(1,7):                       # every side: the neighbor past each end is out, two left
    b=a%6+1; assert sum({a,b}<=set(t) for t in by[1])==2 and sum({a,b}<=set(t) for t in by[2])==2
# traps
assert choices[0]==6*1 and choices[1]==len(by[2])+len(by[0]) and choices[4]==len(T)
assert choices[3]==6*3==6*len([c for c in (3,4,5,6) if not adj(c,2)])     # only one end checked
T,adj,by=run(9)
assert len(by[1])==45==9*5 and 9-2-2==5
for a in range(1,10):                      # the variant's rule, side by side
    b=a%9+1; ok=[c for c in range(1,10) if c not in (a,b) and not adj(c,a) and not adj(c,b)]
    assert len(ok)==5==sum({a,b}<=set(t) for t in by[1])
print('OK 12 (C), variant 45')
