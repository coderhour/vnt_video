"""Verify 2026-12-24-nine-clips-three-lines (amc_practice_amc8_counting_template:c1-560)."""
from itertools import combinations
from collections import Counter
choices=[24,74,79,80,84]; ci=2
# the drawn px positions (brief.md)
Q=[[360,720],[160,340,820],[180,460,600,800]]
V=[[420,560,720],[140,280,860],[280,440,580,720]]
Y=[220,440,660]
cr=lambda t:abs((t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[1][1]-t[0][1])*(t[2][0]-t[0][0]))
def run(L):
    P=[(x,y) for r,y in zip(L,Y) for x in r]; G=list(combinations(P,3)); fl=[t for t in G if cr(t)==0]
    assert all(len({p[1] for p in t})==1 for t in fl)                  # the promise holds in the drawing
    for t in G:                                                        # and near-flat ones are visibly not flat
        if cr(t): assert cr(t)/max(((a[0]-b[0])**2+(a[1]-b[1])**2)**.5 for a,b in combinations(t,2))>45
    return P,G,fl,[t for t in G if cr(t)]
P,G,fl,real=run(Q)
assert [len(r) for r in Q]==[2,3,4] and len(P)==9 and 9*8*7==504 and len(G)==84==504//6
per=[sum(1 for t in fl if t[0][1]==y) for y in Y]
assert per==[0,1,4] and len(fl)==5 and len(real)==79==choices[ci]
c=Counter()
for t in real:
    m=Counter(p[1] for p in t); y,k=m.most_common(1)[0]; c['each' if k==1 else Y.index(y)]+=1
assert c=={'each':24,0:7,1:18,2:30} and 2*3*4==24 and 1*7==7 and 3*6==18 and 4*3//2*5==30 and sum(c.values())==79
assert choices[4]==len(G) and choices[3]==len(G)-per[2] and choices[0]==c['each'] and choices[1]==len(G)-2*len(fl)
P,G,fl,real=run(V)
assert [len(r) for r in V]==[3,3,4] and len(P)==10 and 10*9*8//6==120==len(G)
assert [sum(1 for t in fl if t[0][1]==y) for y in Y]==[1,1,4] and len(fl)==6 and len(real)==114
print('OK 79 (C), variant 114')
