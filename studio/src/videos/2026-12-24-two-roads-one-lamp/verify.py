"""Verify 2026-12-24-two-roads-one-lamp (amc_practice_amc8_counting_template:c1-557)."""
from itertools import combinations
choices=[30,42,46,52,56]; ci=1
def run(a,b):
    O=(0,0); L=[(k,2*k) for k in range(1,a+1)]; M=[(k*3,0) for k in range(1,b+1)]; P=[O]+L+M
    flat=lambda t:(t[1][0]-t[0][0])*(t[2][1]-t[0][1])==(t[1][1]-t[0][1])*(t[2][0]-t[0][0])
    G=list(combinations(P,3)); fL=[t for t in G if set(t)<=set([O]+L)]; fM=[t for t in G if set(t)<=set([O]+M)]
    fl=[t for t in G if flat(t)]
    assert sorted(fl)==sorted(fL+fM) and not set(fL)&set(fM)
    real=[t for t in G if not flat(t)]
    wO=[t for t in real if O in t]; no=[t for t in real if O not in t]
    LL=[t for t in no if sum(p in L for p in t)==2]; MM=[t for t in no if sum(p in M for p in t)==2]
    assert len(LL)+len(MM)==len(no) and all(sum(p in L for p in t)==1==sum(p in M for p in t) for t in wO)
    return P,G,fL,fM,real,wO,LL,MM
P,G,fL,fM,real,wO,LL,MM=run(4,3)
assert len(P)==8 and 8*7*6==336 and 336//6==56==len(G) and len(fL)==10==5*4*3//6 and len(fM)==4 and 10+4==14
assert len(real)==42==choices[ci] and len(wO)==12==4*3 and len(LL)==18==4*3//2*3 and len(MM)==12==3*4 and 12+18+12==42
assert choices[4]==len(G) and choices[2]==len(G)-len(fL) and choices[3]==len(G)-len(fM) and choices[0]==len(LL)+len(MM)
P,G,fL,fM,real,*_=run(4,4)
assert len(P)==9 and 9*8*7==504 and 504//6==84==len(G) and len(fL)==len(fM)==10 and len(real)==64
print('OK 42 (B), variant 64')
