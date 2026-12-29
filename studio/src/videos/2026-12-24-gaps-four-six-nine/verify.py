"""Verify 2026-12-24-gaps-four-six-nine (amc_practice_amc8_arithmetic_template:c1-776). Answer 38 (index 2), variant 36."""
from itertools import product
CH=[19,31,38,57,76]; IDX=2
def cases(a,b,c):
    out=[]
    for s,t,u in product((1,-1),repeat=3):
        B=s*a; C=B+t*b; D=C+u*c; assert len({0,B,C,D})==4; out.append((B,C,D))
    return out
def vals(a,b,c): return sorted({abs(d) for *_,d in cases(a,b,c)})
K=cases(4,6,9); V=vals(4,6,9)
# brute force over positions
assert V==sorted({abs(D) for B in range(-40,41) for C in range(-40,41) for D in range(-40,41) if abs(B)==4 and abs(C-B)==6 and abs(D-C)==9})
assert V==[1,7,11,19] and sum(V)==38==CH[IDX]
right=[k for k in K if k[0]==4]
assert {c for _,c,_ in right}=={10,-2} and [d for *_,d in right]==[19,1,7,-11]
assert sorted(d for *_,d in K)==sorted([d for *_,d in right]+[-d for *_,d in right])   # mirror pictures
assert 19+1==20 and 7+11==18 and {abs(c) for _,c,_ in K}=={10,2}
assert (10+9)+(10-9)==2*10 and (9+2)+(9-2)==2*9==18 and 20+18==38
assert len({10+9,10-9,9+2,9-2})==4 and len({11+7,11-7,7+5,7-5})==4   # no repeats, so the sum trick is safe
# traps as spoken
assert 4+6+9==CH[0]; assert sum(V)-7==CH[1]==1+11+19; assert sum(V)+19==CH[3]; assert sum(abs(d) for *_,d in K)==CH[4]
# variant 3, 8, 7
W=vals(3,8,7); assert W==[2,4,12,18] and sum(W)==36 and {abs(c) for _,c,_ in cases(3,8,7)}=={11,5}
assert (11+7,11-7,7+5,7-5)==(18,4,12,2) and 18+4==22 and 12+2==14
# figure before the pause: equal sticks (420 px) and a blank 600 px line; no labelled stick used as a ruler lands nearest the answer
STICK,BLANK=420,600
for g,ans,ch in (((4,6,9),38,CH),((3,8,7),36,None)):
    for n in g:
        for px in (BLANK,2*STICK,3*STICK):
            m=px/STICK*n
            assert (min(ch,key=lambda c:abs(c-m))!=ans) if ch else abs(m-ans)>5
print('OK 38 (index 2), variant 36',V,W)
