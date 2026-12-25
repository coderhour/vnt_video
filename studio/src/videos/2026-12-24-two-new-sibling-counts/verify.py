"""Verify amc_practice_amc8_mixed_template:c1-259 (two new students, mean 2, only mode 1)."""
from collections import Counter
from itertools import combinations_with_replacement as cwr
G={0:2,1:5,2:4,3:4,4:3}; CH=[0,2,3,4,6]; IDX=1
L=[v for v,k in G.items() for _ in range(k)]
def modes(l):
    c=Counter(l); m=max(c.values()); return sorted(v for v in c if c[v]==m)
def solve(l,mean,mode):
    P=[p for p in cwr(range(5),2) if sum(l)+sum(p)==mean*(len(l)+2)]
    return P,[p for p in P if modes(l+list(p))==[mode]]
P,S=solve(L,2,1)
assert len(L)==18 and P==[(0,3),(1,2)] and S==[(1,2)] and 1*2==2==CH[IDX]
assert 20*2==40 and [v*G[v] for v in (1,2,3,4)]==[5,8,12,12] and sum(L)==37 and 40-37==3
c=Counter(L+[0,3]); assert c[3]==c[1]==5 and modes(L+[0,3])==[1,3]
c=Counter(L+[1,2]); assert c[1]==6 and max(c[v] for v in c if v!=1)==5
# solution 2: balance around 2
dev={v:(v-2)*k for v,k in G.items()}; assert dev=={0:-4,1:-5,2:0,3:4,4:6}
assert dev[0]+dev[1]==-9 and dev[3]+dev[4]==10 and sum(dev.values())==1
assert [p for p in cwr(range(5),2) if sum(p)-4==-1]==P
# traps
pr=lambda k:[p for p in cwr(range(5),2) if p[0]*p[1]==k]
assert sum(S[0])==CH[2]==3 and 0*3==CH[0]
assert pr(4)==[(1,4),(2,2)] and [sum(p) for p in pr(4)]==[5,4] and pr(6)==[(2,3)] and sum(pr(6)[0])==5>3
# variant
F=[0,1,1,2,2,2,3,3]; P2,S2=solve(F,2,2)
assert len(F)==8 and 10*2==20 and sum(F)==14 and P2==[(2,4),(3,3)] and S2==[(2,4)] and 2*4==8
c=Counter(F+[3,3]); assert c[3]==4 and c[2]==3
c=Counter(F+[2,4]); assert c[2]==4 and max(c[v] for v in c if v!=2)==2
print('OK',2,8)
