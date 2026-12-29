"""Verify 2026-12-24-nine-pegs-on-triangle (amc_practice_amc8_counting_template:c1-543)."""
from itertools import combinations
from fractions import Fraction as F
from collections import Counter
choices=[60,72,78,81,84]; ci=1
C=[(F(0),F(0)),(F(6),F(0)),(F(2),F(7))]
def dots(k):
    P=list(C); S=[]
    for i in range(3):
        a,b=C[i],C[(i+1)%3]
        m=[(a[0]+(b[0]-a[0])*F(j,k+1),a[1]+(b[1]-a[1])*F(j,k+1)) for j in range(1,k+1)]
        P+=m; S.append([a]+m+[b])
    return P,S
flat=lambda t:(t[1][0]-t[0][0])*(t[2][1]-t[0][1])==(t[1][1]-t[0][1])*(t[2][0]-t[0][0])
def count(k):
    P,S=dots(k); G=list(combinations(P,3)); fl=[t for t in G if flat(t)]
    on=[[t for t in fl if set(t)<=set(s)] for s in S]
    assert sum(map(len,on))==len(fl)          # every flat group on exactly one side
    return P,S,G,fl,on
P,S,G,fl,on=count(2)
assert len(P)==9 and 9*8*7==504 and 504//6==84==len(G) and all(len(s)==4 for s in S)
assert [len(o) for o in on]==[4,4,4] and len(fl)==12
real=[t for t in G if not flat(t)]
assert len(real)==72==choices[ci]
for a in range(3): assert len(set(S[a])&set(S[(a+1)%3]))==1
# solution 2: by number of big corners
by=Counter(sum(p in C for p in t) for t in real); al=Counter(sum(p in C for p in t) for t in G)
assert (by[0],by[1],by[2],by[3])==(20,39,12,1) and al[0]==20==6*5*4//6 and al[1]==3*15 and 15-2==13 and 3*13==39
for c in C: assert sum(1 for t in fl if c in t and sum(p in C for p in t)==1)==2
for c,d in combinations(C,2): assert sum(1 for t in real if c in t and d in t and sum(p in C for p in t)==2)==4
assert len(list(combinations(C,2)))==3 and 3*4==12 and 20+39+12+1==72
for s in S:                                # flat groups on a side: first three, last three, two that skip a dot
    ix=[tuple(sorted(s.index(p) for p in t)) for t in fl if set(t)<=set(s)]
    assert sorted(ix)==[(0,1,2),(0,1,3),(0,2,3),(1,2,3)]
# traps
assert choices[4]==len(G) and choices[3]==len(G)-3
nb=sum(1 for s in S for i in range(len(s)-2))   # three neighbors in a row on a side
assert nb==6 and choices[2]==len(G)-nb and choices[0]==len(G)-2*len(fl)
# variant: 3 more per side
P,S,G,fl,on=count(3)
assert len(P)==12 and 12*11*10//6==220==len(G) and [len(o) for o in on]==[10]*3 and 5*4*3//6==10 and len(fl)==30
assert len(G)-len(fl)==190
print('OK 72 (B), variant 190')
# drawn pegs: corners read from Composition.tsx (figure and thumb); flat trios only along the three sides, 9 and 12 dots
import re
from pathlib import Path
src=(Path(__file__).parent/'Composition.tsx').read_text()
for pat in (r'const CORN: Pt\[\] = \[(.*)\];',r'const Q = mk\(2, \[(.*)\]\);'):
    C=[tuple(map(F,q)) for q in re.findall(r'\[(\d+), (\d+)\]',re.search(pat,src).group(1))]   # dots() reads C
    assert len(C)==3
    for k,all3,flats in ((2,84,12),(3,220,30)):
        P,S,G,fl,on=count(k)               # count() asserts every flat trio is on exactly one side
        assert len(set(P))==3+3*k and len(G)==all3 and len(fl)==flats
print('OK drawn pegs')
