"""Verify 2026-12-24-product-sum-both-24 (amc_practice_amc8_number_theory_template:c1-693)."""
from math import prod
CH=[12,14,15,16,18]; CI=2
def sets(P,lo=2):
    """non-decreasing digit lists (2..9) with product P"""
    if P==1: return [[]]
    return [[d]+r for d in range(lo,10) if P%d==0 for r in sets(P//d,d)]
def length(s,S): return len(s)+S-sum(s)      # fill with ones
def smallest(P,S):
    return min(int('1'*(S-sum(s))+''.join(map(str,s))) for s in sets(P) if sum(s)<=S)
# independent search: digit counts by dynamic programming over (product,sum), no use of sets()
def fewest(P,S):
    cur={(1,0)}; n=0
    while (P,S) not in cur:
        n+=1; cur={(p*d,s+d) for p,s in cur for d in range(1,10) if P%(p*d)==0 and s+d<=S}
    return n
assert fewest(24,24)==15==CH[CI]
m=smallest(24,24); assert str(m)=='1'*13+'38' and len(str(m))==15
assert prod(map(int,str(m)))==24==sum(map(int,str(m)))
A=sets(24); assert sorted(A)==sorted([[3,8],[4,6],[2,2,6],[2,3,4],[2,2,2,3]])
L={tuple(s):length(s,24) for s in A}
assert (L[3,8],L[4,6],L[2,3,4])==(15,16,18) and 24-sum((4,6))==14 and 24-sum((2,3,4))==15
longer=[s for s in A if len(s)>2]
assert {sum(s) for s in longer}=={10,9} and min(24-sum(s) for s in longer)==14 and min(L[tuple(s)] for s in longer)==17
# asked
assert 2*2*6==24 and 2+2+6==10
# solution 2: digits lost by squeezing
lost={tuple(s):sum(d-1 for d in s) for s in A}
assert lost[3,8]==2+7 and lost[4,6]==3+5==8 and max(lost[tuple(s)] for s in longer)==7 and 24-9==15
# traps: 14 = ones beside 4,6; best sum for 14 and 12 digits falls short
assert 24-10==14
best=lambda n:max(sum(s)+n-len(s) for s in A)
assert best(14)==23==3+8+12 and best(12)==21==3+8+10
# variant
assert fewest(36,36)==25
B=sets(36); M={tuple(s):length(s,36) for s in B}
assert [s for s in B if len(s)==2]==[[4,9],[6,6]] and M[4,9]==25 and M[6,6]==26 and M[2,2,9]==26 and sum((2,2,9))==13
assert 36-13==23 and 36-12==24
assert all(sum(s)<13 and M[tuple(s)]>25 for s in B if len(s)>2 and s!=[2,2,9])
# sol1-list: splitting one digit of the two-digit sets gives exactly the three-digit sets; again gives the four-digit set, all primes
split=lambda s:{tuple(sorted(s[:i]+s[i+1:]+[a,d//a])) for i,d in enumerate(s) for a in range(2,d) if d%a==0}
two=[s for s in A if len(s)==2]; assert two==[[3,8],[4,6]]
three=set().union(*map(split,two)); assert three=={(2,2,6),(2,3,4)}
four=set().union(*(split(list(s)) for s in three)); assert four=={(2,2,2,3)} and split([2,2,2,3])==set()
print("ALL OK",m,smallest(36,36))
