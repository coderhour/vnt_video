"""Verify mock_test c2-932. Derives every spoken number, then checks the derived sentence pieces against the captions."""
import json,os,sys
from fractions import Fraction as F
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D+'/../../../../.claude/skills/math-explainer/scripts')
import tts
N=json.load(open(D+'/narration.json')); C=N.get('captions',{})
S={s['id']:[C.get(l) or tts.caption(l,True) for l in s['lines']] for s in N['scenes']}
def say(scene,line,*parts):
    for p in parts: assert str(p) in S[scene][line],(scene,line,p,S[scene][line])
def lst(x,w='or'): x=[str(i) for i in x]; return ', '.join(x[:-1])+f', {w} '+x[-1]

def weight(w,s1,s2): return w*F(s1,s2)**3
ch=[160,400,1000,2000,4000]; r=F(50,20); ans=weight(64,50,20)
assert ans==1000==ch[2]
say('question',4,lst(ch)); say('sol1-weight',6,ans)
for h in (100,37,400): assert F(h,20)/F(h,50)==F(5,2)==r
assert (F(100,50),F(100,20))==(2,5); say('sol1-length',2,'2 centimeters'); say('sol1-length',3,'5 centimeters')
assert r**3==F(125,8) and 64//8==8 and 8*125==1000; say('sol1-weight',4,'125 over 8')
tiny=weight(64,50,100); assert tiny==8 and F(100,50)==2 and F(100,20)==5 and 5**3*tiny==1000; say('sol2',2,f'weighs {tiny} grams')
assert [64*r,64*r**2,F(64*125,4),F(64*125,2)]==[ch[0],ch[1],ch[3],ch[4]]
v=weight(54,20,30); assert v==16 and F(20,30)==F(2,3) and 54/27==2; say('variant-answer',5,v)
assert F(100,100)==1; say('sol2',0,'1:100','1 centimeter'); say('sol2',1,'8 times'); say('sol2',3,'5 times',5**3); say('sol2',4,125,1000)
say('variant',1,'1:20',54); say('variant',2,'1:30'); say('variant-answer',1,'20 over 30','2 over 3'); say('variant-answer',3,'8 over 27')
print('ok')
