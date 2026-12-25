"""Verify arithmetic c2-197. Derives every spoken number, then checks the derived sentence pieces against the captions."""
import json,os,sys
from fractions import Fraction as F
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D+'/../../../../.claude/skills/math-explainer/scripts')
import tts
N=json.load(open(D+'/narration.json')); C=N.get('captions',{})
S={s['id']:[C.get(l) or tts.caption(l,True) for l in s['lines']] for s in N['scenes']}
def say(scene,line,*parts):
    for p in parts: assert str(p) in S[scene][line],(scene,line,p,S[scene][line])
def lst(x,w='or'): x=[str(i) for i in x]; return ', '.join(x[:-1])+f', {w} '+x[-1]

def fill(cap,pipe,holes):
    lv=[0]+[h for h,_ in holes]+[cap]; parts=[]
    for i in range(len(lv)-1): parts.append(F(lv[i+1]-lv[i],pipe-sum(r for _,r in holes[:i])))
    return parts
def sim(cap,pipe,holes,k=100):
    """tiny steps as an independent check: 1/k-minute steps, integer units"""
    w=0;n=0
    while w<cap*k: w+=pipe-sum(r for h,r in holes if w>=h*k); n+=1
    return F(n,k)
ch=[10,18,20,36,50]; H=[(20,5),(40,3)]; p=fill(100,10,H); ans=sum(p)
assert p==[2,4,30] and ans==36==ch[3]==sim(100,10,H)
say('question',5,lst(ch)); say('sol1-high',3,'2, plus 4, plus 30'); say('sol1-high',4,ans)
say('sol1-low',1,'2 minutes'); say('sol1-low',3,'20 more','4 more minutes'); say('sol1-high',2,'60 more','30 more minutes')
saved=[p[0]*5,(p[0]+p[1])*3]; assert saved==[10,18]; say('sol2',3,10); say('sol2',4,'2 plus 4','6 minutes',18); assert p[0]+p[1]==6
assert sum(saved)==28 and 100-28==72 and F(72,10-5-3)==36 and 10*ans==100+8*ans-28
say('sol2',5,28); say('sol2',6,72)
assert F(100,10)==ch[0]
assert sum(fill(100,10,H[:1]))==ch[1] and p[0]+F(80,5)==18
assert F(100,10-5)==ch[2]; assert F(100,10-8)==ch[4]
K=[(24,4),(48,5)]; v=fill(90,12,K); assert v==[2,3,14] and sum(v)==19==sim(90,12,K)
say('variant-answer',4,'2, plus 3, plus 14'); say('variant-answer',5,19); say('variant-answer',3,90-48); assert 12-4-5==3
say('asked',1,100); say('variant-answer',3,48,90,42,14); say('variant-answer',1,24//8); say('sol1-high',0,8); say('sol1-high',1,10-8)
print('ok')
