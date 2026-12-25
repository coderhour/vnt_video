"""Derives every spoken number, then checks the derived pieces against the captions."""
import json,os,sys
from fractions import Fraction as F
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D+'/../../../../.claude/skills/math-explainer/scripts')
import tts
N=json.load(open(D+'/narration.json')); C=N.get('captions',{})
S={s['id']:[C.get(l) or tts.caption(l,True) for l in s['lines']] for s in N['scenes']}
def say(scene,line,*parts):
    for p in parts: assert str(p) in S[scene][line],(scene,line,p,S[scene][line])

def end(kids,n,start=1):
    k=start
    for i in range(1,n+1): k=(k-1+i)%kids+1
    return k
assert end(12,100)==11==[1,5,10,11,12][3]; say('question',5,'1, 5, 10, 11, or 12'); say('turns',3,end(12,100))
t=sum(range(1,101)); assert t==5050==50*101 and 1+100==2+99==101 and 100//2==50; say('total',2,101); say('total',3,'50 pairs',101,t)
q,r=divmod(t,12); assert (q,r)==(420,10); say('turns',0,q,q*12); say('turns',1,r)
f=sum(range(1,13)); assert divmod(f,12)==(6,6); say('throw',1,f)
assert all(sum(range(a,a+12))%12==6 for a in range(1,90,12)) and end(12,24)==1 and 96==4*24 and end(12,96)==1
assert [p%12 for p in range(97,101)]==[1,2,3,4] and 1+2+3+4==10
say('throw',3,'12 passes','6 extra','24 passes move it 12'); assert 6+6==12
assert t%12!=0 and 1+100%12==5 and 100%12==4 and 2+r==12           # traps A, B, E
u=sum(range(1,51)); assert u==1275==25*51 and divmod(u,8)==(159,3) and end(8,50)==4
say('variant-answer',1,u); say('variant-answer',2,159,159*8); say('variant-answer',3,3); say('variant-answer',4,end(8,50))
print('ok')
