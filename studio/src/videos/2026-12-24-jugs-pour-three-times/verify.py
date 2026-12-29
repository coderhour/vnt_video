"""Derives every spoken number, then checks the derived pieces against the captions."""
import json,os,sys
from fractions import Fraction as F
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D+'/../../../../.claude/skills/math-explainer/scripts')
import tts
N=json.load(open(D+'/narration.json')); C=N.get('captions',{})
S={s['id']:[(C.get(l) or tts.caption(l,True)).replace('\u00a0',' ') for l in s['lines']] for s in N['scenes']}
def say(scene,line,*parts):
    for p in parts: assert str(p) in S[scene][line],(scene,line,p,S[scene][line])

def run(A,B,p):   # (juice, water) in each jug; returns the state after each pour
    A,B=[F(x) for x in A],[F(x) for x in B]; out=[]
    for i in range(3):
        s,d=(A,B) if i%2==0 else (B,A); k=F(p)/sum(s); m=[k*x for x in s]
        for j in(0,1): s[j]-=m[j]; d[j]+=m[j]
        out.append((tuple(A),tuple(B),tuple(m),k))
    return out
sh=lambda b:b[0]/sum(b)
q=run((0,6),(6,0),2); assert sh(q[2][1])==F(5,8)==[F(1,2),F(9,16),F(5,8),F(2,3),F(3,4)][2]; say('sol1-pour3',4,'5/8')
s=run((0,12),(12,0),4)      # in scoops of half a cup
assert [x[:3] for x in s]==[((0,8),(12,4),(0,4)),((3,9),(9,3),(3,1)),((2,6),(10,6),(1,3))] and [x[3] for x in s]==[F(1,3),F(1,4),F(1,3)]
say('sol1-pour1',3,'8 scoops of water','12 juice and 4 water','16'); say('sol1-pour2',2,'9 juice and 3 water','3 juice and 9 water'); say('sol1-pour3',2,'10 juice scoops, out of 16')
assert sh(q[1][0])==sh(q[2][0])==F(1,4) and q[2][0]==(1,3) and q[2][1]==(5,3) and sum(q[2][1])==8 and all(x[0][0]+x[1][0]==6 for x in q)
assert F(6,12)==F(1,2) and F(9,16)==s[1][1][0]/sum(s[2][1]) and F(2,3)*8>5 and sh(q[0][1])==F(3,4)     # traps
assert sum(q[1][0])==6 and sum(q[2][0])==4; say('sol2',3,'6 − 2 = 4 cups','1 cup')
v=run((0,8),(4,0),4); assert [x[:3] for x in v]==[((0,4),(4,4),(0,4)),((2,6),(2,2),(2,2)),((1,3),(3,5),(1,3))] and [x[3] for x in v][1:]==[F(1,2)]*2
assert sh(v[2][1])==F(3,8); say('variant-answer',5,'3/8')
# figure before the pause: the drawn fill level (share of the jug) is never nearest the answer; equal cups = equal levels, 8 cups = twice 4
import re
X=open(D+'/Composition.tsx').read(); fill=lambda n:[float(x) for x in re.search(n+r' = \[([\d., ]+)\]',X)[1].split(',')]
m,w=fill('FILL_MAIN'),fill('FILL_VAR'); ch=[1/2,9/16,5/8,2/3,3/4]
assert m[0]==m[1] and w[0]==2*w[1] and all(min(ch,key=lambda c:abs(c-l))!=5/8 for l in m+w)
print('ok')
