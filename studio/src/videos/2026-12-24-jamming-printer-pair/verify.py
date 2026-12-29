"""Verify arithmetic c2-194. Derives every spoken number, then checks the derived sentence pieces against the captions."""
import json,os,sys
from fractions import Fraction as F
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D+'/../../../../.claude/skills/math-explainer/scripts')
import tts
N=json.load(open(D+'/narration.json')); C=N.get('captions',{})
S={s['id']:[(C.get(l) or tts.caption(l,True)).replace('\u00a0',' ') for l in s['lines']] for s in N['scenes']}
def say(scene,line,*parts):
    for p in parts: assert str(p) in S[scene][line],(scene,line,p,S[scene][line])
def lst(x,w='or'): x=[str(i) for i in x]; return ', '.join(x[:-1])+f', {w} '+x[-1]

def run(a,batch,b,job,jam=True):
    """total pages after each minute until done; A prints batch//a minutes, then stops one"""
    on=batch//a; assert batch%a==0
    t=[0]; stops=[]
    while t[-1]<job:
        m=len(t); stop=jam and m%(on+1)==0
        if stop: stops.append(m)
        t.append(t[-1]+b+(0 if stop else a))
    return t,stops
ch=[16,17,18,19,20]; t,st=run(30,90,20,850); ans=len(t)-1
assert ans==20==ch[4] and t[-1]==850 and t[19]==830   # ends exactly at the end of minute 20
say('question',5,lst(ch))
say('sol1-cycle',1,'3 minutes'); say('sol1-cycle',3,4*20); say('sol1-cycle',4,t[4]); assert t[4]==170
say('sol1-count',0,t[16],16); assert 850-t[16]==170; say('sol1-count',1,850-t[16])
say('sol1-count',3,', '.join(map(str,t[17:20])),'minute 19')
assert 20 in st; say('sol1-count',5,850-t[19]); say('sol1-count',7,ans)
nj,_=run(30,90,20,850,False); assert len(nj)-1==17 and nj[-1]==850; say('sol2',1,17)
lost=[m for m in st if m<=17]; say('sol2',2,lst(lost,'and'),f'{len(lost)} minutes')
short=850-t[17]; assert short==30*len(lost)==120; say('sol2',3,short); assert t[18]-t[17]==t[19]-t[18]==50
say('sol2',4,850-t[19])
# traps: 4 rounds; never jams; 17 + one jam; stop at 19
assert [16,17,17+1,19]==ch[:4]; say('traps',0,t[16]); say('traps-cd',1,t[19]); assert t[17]==730 and [850-30*i for i in range(5)][-1]==730  # sol2 page bar
v,vs=run(40,80,10,490); assert len(v)-1==13 and v[-1]==490; say('variant-answer',5,13)
assert v[3]==110 and v[12]==440 and 490-v[12]==50 and 13 not in vs
say('variant-answer',1,v[3]); say('variant-answer',2,v[12],12)
assert 90//30==3 and t[4]==90+4*20 and t[16]==4*t[4]==680 and [t[m]-t[m-1] for m in (17,18,19,20)]==[50,50,50,20]
say('sol1-cycle',2,'4 minutes',90); say('sol1-count',2,'3 minutes',50); say('sol2',1,30+20)
assert v[3]==80+3*10 and 80//40+1==3; say('variant-answer',0,'3 minutes'); say('variant-answer',1,80,30); say('variant-answer',3,50,40,10); say('variant',2,490)
print('ok')
