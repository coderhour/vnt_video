"""Derives every spoken number, then checks the derived pieces against the captions."""
import json,os,sys
from fractions import Fraction as F
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D+'/../../../../.claude/skills/math-explainer/scripts')
import tts
N=json.load(open(D+'/narration.json')); C=N.get('captions',{})
S={s['id']:[C.get(l) or tts.caption(l,True) for l in s['lines']] for s in N['scenes']}
def say(scene,line,*parts):
    for p in parts: assert str(p) in S[scene][line],(scene,line,p,S[scene][line])

def paths(x,y,z):
    return [(b,c,d) for b in(x,-x) for c in(b+y,b-y) for d in(c+z,c-z)]
def spots(*g): return {p[2] for p in paths(*g) if len({0,*p})==4}
m=lambda n:str(n).replace('-','−')
P=paths(5,7,4); s=spots(5,7,4); assert len(s)==8==len(P)==[4,6,7,8,16][3]
# brute force straight from the distances
R=range(-20,21); assert s=={d for b in R if abs(b)==5 for c in R if abs(b-c)==7 for d in R if abs(c-d)==4 and len({0,b,c,d})==4}
say('question',4,'4, 6, 7, 8, or 16'); say('sol1-tree',1,'at 5, or at −5')
for i,b in((2,5),(3,-5)): say('sol1-tree',i,' or '.join(m(x) for x in sorted({c for q,c,_ in P if q==b},reverse=True)))
for i,c in enumerate((12,-2,2,-12)): say('sol1-list',i,f'From {m(c)}, D is at {m(c+4)} or {m(c-4)}')
assert {c for _,c,_ in P}=={12,-2,2,-12} and all(len({0,*p})==4 for p in P); say('sol1-list',7,len(s))
r=[p[2] for p in P if p[0]==5]; assert r==[16,8,2,-6] and len({abs(x) for x in r})==4 and 0 not in r; say('sol2',2,'16, 8, 2, or −6'); say('sol2',3,'16, 8, 2 and 6')
assert len(r)==4 and 2+2+2==6 and 2**4==16 and {-x for x in s}==s and 0 not in s
Q=paths(2,9,7); t=spots(2,9,7); assert len(t)==6 and t=={18,4,-14,-18,-4,14}
q=[p for p in Q if p[0]==2]; assert [p[1] for p in q[::2]]==[11,-7] and [p[2] for p in q]==[18,4,0,-14]
assert [p for p in Q if len({0,*p})<4]==[p for p in Q if p[2]==0]
say('variant-answer',1,'18 or 4','0 or −14'); say('variant-answer',5,len(t))
print('ok')
