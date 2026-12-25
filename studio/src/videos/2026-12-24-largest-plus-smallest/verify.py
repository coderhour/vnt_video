"""amc_practice_amc8_number_theory_template:c1-739. Largest + smallest = 1332: 3 sets (B, index 1). Variant 1453: 2 sets."""
from itertools import combinations as C, combinations_with_replacement as CR
CH=[2,3,4,5,6]
def ends(s):
    c,b,a=sorted(s); return 100*a+10*b+c,100*c+10*b+a
def sets(T): return [tuple(sorted(s,reverse=True)) for s in C(range(1,10),3) if sum(ends(s))==T]
S=sets(1332); assert sorted(S)==[(7,6,5),(8,6,4),(9,6,3)] and len(S)==CH[1]
assert ends((1,2,5))==(521,125) and 521+125==646<1332
assert 963+369==1332
# column facts, all sets
outer=[max(s)+min(s) for s in C(range(1,10),3)]
assert min(outer)==4 and max(outer)==9+7<=18<22 and min(max(s) for s in C(range(1,10),3))==3
def middles(T):   # from ones digit, then hundreds, then tens
    r=set()
    for o in range(4,18):
        if o%10!=T%10: continue
        for m in range(2,9):
            if 101*o+20*m==T: r.add((o,m))
    return r
assert middles(1332)=={(12,6)} and 1332//100==12+1 and 2*6+1==13
prs=lambda o,m,hi=9:[(b,o-b) for b in range(hi,0,-1) if b>m>o-b>=1]
assert prs(12,6)==[(9,3),(8,4),(7,5)]
# solution 2
assert all(sum(ends(s))==101*(max(s)+min(s))+20*sorted(s)[1] for s in C(range(1,10),3))
assert max(sorted(s)[1] for s in C(range(1,10),3))==8 and 20*8==160
assert 101*11==1111 and 1332-1111>200>160
assert 101*13==1313 and 1332-1313==19 and 101*14>1332
assert 101*12==1212 and 1332-1212==120==20*6
# traps
assert CH[0]==len([s for s in S if s!=(7,6,5)])
rep=[s for s in CR(range(1,10),3) if sum(ends(s))==1332 and len(set(s))<3]; assert rep==[(6,6,6)] and CH[2]==len(S)+1
assert [(b,12-b) for b in range(11,6,-1)]==[(11,1),(10,2),(9,3),(8,4),(7,5)] and CH[3]==5
assert CH[4]==2*len(S)
# variant
V=sets(1453); assert sorted(V)==[(8,7,5),(9,7,4)]
assert middles(1453)=={(13,7)} and 1453//100==13+1 and 2*7+1==15
assert prs(13,7)==[(9,4),(8,5)] and 7+6==13
print('ok')
